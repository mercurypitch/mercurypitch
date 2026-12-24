// @vitest-environment jsdom
// ============================================================
// Shared audio context tests — one clock, leased by name
// ============================================================
//
// jsdom rather than this package's default node environment: the module
// follows the page, and `document.visibilityState` is half of what it does.

import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { acquireSharedAudioContext, cancelSharedAudioContextSuspension, holdSharedAudioContextInBackground, keepSharedAudioContextParkedOnReturn, RELEASE_GRACE_MS, resetSharedAudioContext, resumeSharedAudioContext, sharedAudioContextHeldInBackground, sharedAudioContextOwners, suspendSharedAudioContext, } from './shared-audio-context'

class FakeAudioContext {
  state = 'suspended'
  currentTime = 12
  resumeCount = 0
  suspendCount = 0
  closeCount = 0
  private readonly listeners = new Set<() => void>()

  async resume(): Promise<void> {
    if (this.state === 'closed') throw new Error('InvalidStateError')
    this.resumeCount += 1
    this.state = 'running'
    this.emit()
  }

  async suspend(): Promise<void> {
    this.suspendCount += 1
    this.state = 'suspended'
    this.emit()
  }

  async close(): Promise<void> {
    this.closeCount += 1
    this.state = 'closed'
    this.emit()
  }

  addEventListener(type: string, listener: () => void): void {
    if (type === 'statechange') this.listeners.add(listener)
  }

  removeEventListener(_type: string, listener: () => void): void {
    this.listeners.delete(listener)
  }

  /** What iOS does for a phone call, Siri, or another app taking the route. */
  interrupt(): void {
    this.state = 'interrupted'
    this.emit()
  }

  private emit(): void {
    for (const listener of [...this.listeners]) listener()
  }
}

function useFakeContexts(): { built: FakeAudioContext[] } {
  const built: FakeAudioContext[] = []
  resetSharedAudioContext({
    createContext: () => {
      const fake = new FakeAudioContext()
      built.push(fake)
      return fake as unknown as AudioContext
    },
  })
  return { built }
}

function setPageHidden(hidden: boolean): void {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(
    hidden ? 'hidden' : 'visible',
  )
  document.dispatchEvent(new Event('visibilitychange'))
}

/** The suspend/resume calls the module makes are fire-and-forget. */
const settle = (): Promise<void> => Promise.resolve().then(() => undefined)

afterEach(() => {
  resetSharedAudioContext()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('the shared audio context', () => {
  it('does not build a context just because the app returns', () => {
    const { built } = useFakeContexts()
    acquireSharedAudioContext('idle-output')
    resumeSharedAudioContext()
    expect(built).toHaveLength(0)
  })

  it.each(['no owner', 'hidden page', 'native inactive'] as const)(
    'keeps foreground recovery parked with %s',
    async (reason) => {
      const { built } = useFakeContexts()
      const lease = acquireSharedAudioContext('game')
      lease.ensure()
      if (reason === 'no owner') lease.release()
      else if (reason === 'hidden page') setPageHidden(true)
      else suspendSharedAudioContext()
      resumeSharedAudioContext()
      await settle()
      expect(built[0].resumeCount).toBe(0)
      expect(built[0].state).toBe('suspended')
    },
  )

  it('keeps cancellation separate from resume and retries a refused recovery on a gesture', async () => {
    const { built } = useFakeContexts()
    const lease = acquireSharedAudioContext('game')
    await lease.unlock()
    suspendSharedAudioContext()
    cancelSharedAudioContextSuspension()
    expect(built[0].state).toBe('suspended')
    vi.spyOn(built[0], 'resume').mockRejectedValueOnce(
      new Error('Gesture required'),
    )
    resumeSharedAudioContext()
    await settle()
    expect(built[0].state).toBe('suspended')
    await expect(lease.unlock()).resolves.toBe(true)
    expect(built[0].state).toBe('running')
  })

  it('builds nothing until an owner asks for the clock', () => {
    const { built } = useFakeContexts()

    const lease = acquireSharedAudioContext('asset-output')

    expect(built).toHaveLength(0)
    expect(lease.peek()).toBeNull()
    expect(sharedAudioContextOwners()).toEqual(['asset-output'])
  })

  it('hands every lane the same context', async () => {
    const { built } = useFakeContexts()
    const output = acquireSharedAudioContext('asset-output')
    const onboarding = acquireSharedAudioContext('onboarding-cinematic')
    const tuner = acquireSharedAudioContext('tap-tuner')
    const sing = acquireSharedAudioContext('sing-driver:glass')
    const tap = acquireSharedAudioContext('tap-driver')

    await output.unlock()
    const contexts = [onboarding, tuner, sing, tap].map((lease) =>
      lease.ensure(),
    )

    expect(built).toHaveLength(1)
    expect(new Set([output.peek(), ...contexts]).size).toBe(1)
    // The clock a tap is stamped with is the clock a note is scheduled on.
    expect(tap.peek()?.currentTime).toBe(output.peek()?.currentTime)
  })

  it('resumes on unlock, so a gesture lifts the whole app at once', async () => {
    const { built } = useFakeContexts()

    await expect(acquireSharedAudioContext('tap-tuner').unlock()).resolves.toBe(
      true,
    )

    expect(built[0].state).toBe('running')
    expect(built[0].resumeCount).toBe(1)
  })

  it('reports no clock when the platform has no Web Audio', async () => {
    resetSharedAudioContext({ createContext: () => undefined })
    const lease = acquireSharedAudioContext('sing-driver:glass')

    expect(lease.ensure()).toBeNull()
    await expect(lease.unlock()).resolves.toBe(false)
  })

  it('survives a context factory that throws, without retrying it', () => {
    let calls = 0
    resetSharedAudioContext({
      createContext: () => {
        calls += 1
        throw new Error('no audio hardware')
      },
    })

    expect(acquireSharedAudioContext('asset-output').ensure()).toBeNull()
    expect(acquireSharedAudioContext('tap-driver').ensure()).toBeNull()
    expect(calls).toBe(1)
  })

  it('pauses with the page and comes back on the way in', async () => {
    const { built } = useFakeContexts()
    const lease = acquireSharedAudioContext('tap-driver')
    await lease.unlock()

    setPageHidden(true)
    await settle()
    expect(built[0].state).toBe('suspended')
    expect(built[0].suspendCount).toBe(1)

    setPageHidden(false)
    await settle()
    expect(built[0].state).toBe('running')
    expect(built[0].resumeCount).toBe(2)
  })

  it('stays parked as the page comes back where the app asks for that, until the next unlock', async () => {
    const { built } = useFakeContexts()
    keepSharedAudioContextParkedOnReturn(true)
    const lease = acquireSharedAudioContext('ear-lab')
    await lease.unlock()

    setPageHidden(true)
    await settle()
    setPageHidden(false)
    await settle()
    expect(built[0].state).toBe('suspended')

    await lease.unlock()
    expect(built[0].state).toBe('running')
  })

  it('is built again, for every lease, once the one there was has been closed', async () => {
    const { built } = useFakeContexts()
    const lease = acquireSharedAudioContext('ear-lab')
    const other = acquireSharedAudioContext('karaoke-room')
    await lease.unlock()
    await built[0].close()

    expect(lease.peek()).toBeNull()
    await expect(lease.unlock()).resolves.toBe(true)

    expect(built).toHaveLength(2)
    expect(built[1].state).toBe('running')
    expect(other.ensure()).toBe(lease.peek())
  })

  it('has a clock built after a closed one follow the page as the first did', async () => {
    const { built } = useFakeContexts()
    const lease = acquireSharedAudioContext('ear-lab')
    await lease.unlock()
    setPageHidden(true)
    await settle()
    await built[0].close()
    setPageHidden(false)
    await lease.unlock()

    setPageHidden(true)
    await settle()
    expect(built[1].state).toBe('suspended')
    setPageHidden(false)
    await settle()
    expect(built[1].state).toBe('running')
  })

  it('lets an opted-in output release before parking, without extending duplicate requests', async () => {
    vi.useFakeTimers()
    const { built } = useFakeContexts()
    const prepare = vi.fn(() => 240)
    await acquireSharedAudioContext('asset-output', {
      prepareToSuspend: prepare,
    }).unlock()

    setPageHidden(true)
    expect(prepare).toHaveBeenCalledOnce()
    expect(built[0].state).toBe('running')
    await vi.advanceTimersByTimeAsync(100)
    setPageHidden(true)
    await vi.advanceTimersByTimeAsync(139)
    expect(built[0].suspendCount).toBe(0)
    await vi.advanceTimersByTimeAsync(1)
    expect(built[0].suspendCount).toBe(1)
  })

  it('cancels a pending release suspension when the page returns', async () => {
    vi.useFakeTimers()
    const { built } = useFakeContexts()
    const lease = acquireSharedAudioContext('asset-output', {
      prepareToSuspend: () => 240,
    })
    await lease.unlock()
    setPageHidden(true)
    await vi.advanceTimersByTimeAsync(100)
    setPageHidden(false)
    await lease.unlock()
    await vi.advanceTimersByTimeAsync(200)
    expect(built[0].state).toBe('running')
    expect(built[0].suspendCount).toBe(0)
  })

  it('does not resume an explicitly backgrounded app when its document still looks visible', async () => {
    const { built } = useFakeContexts()
    await acquireSharedAudioContext('asset-output').unlock()
    suspendSharedAudioContext()
    built[0].interrupt()
    await settle()
    expect(built[0].state).toBe('interrupted')
    expect(built[0].resumeCount).toBe(1)
  })

  it('leaves the hardware parked when nobody holds a lease', async () => {
    const { built } = useFakeContexts()
    const lease = acquireSharedAudioContext('tap-driver')
    await lease.unlock()
    setPageHidden(true)
    await settle()
    lease.release()

    setPageHidden(false)
    await settle()

    expect(built[0].state).toBe('suspended')
    expect(built[0].resumeCount).toBe(1)
  })

  it.each(['native background', 'last owner released'] as const)(
    'parks a late resume after %s',
    async (transition) => {
      const { built } = useFakeContexts()
      const lease = acquireSharedAudioContext('asset-output')
      lease.ensure()
      let finishResume!: () => void
      vi.spyOn(built[0], 'resume').mockImplementationOnce(
        () =>
          new Promise<void>((resolve) => {
            finishResume = () => {
              built[0].state = 'running'
              resolve()
            }
          }),
      )
      const unlocking = lease.unlock()
      if (transition === 'native background') suspendSharedAudioContext()
      else lease.release()
      finishResume()
      await expect(unlocking).resolves.toBe(false)
      expect(built[0].state).toBe('suspended')
    },
  )

  it('does not let an old resume completion park a newer foreground gesture', async () => {
    const { built } = useFakeContexts()
    const lease = acquireSharedAudioContext('asset-output')
    lease.ensure()
    let finishResume!: () => void
    vi.spyOn(built[0], 'resume').mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          finishResume = () => {
            built[0].state = 'running'
            resolve()
          }
        }),
    )
    const firstUnlock = lease.unlock()
    suspendSharedAudioContext()
    await lease.unlock()
    finishResume()
    await firstUnlock
    expect(built[0].state).toBe('running')
    expect(built[0].suspendCount).toBe(0)
  })

  it('leaves an interruption to the system, and the next press of play takes the sound back', async () => {
    const { built } = useFakeContexts()
    const lease = acquireSharedAudioContext('sing-driver:glass')
    await lease.unlock()

    // Another app took the sound: a resume now would take it straight back.
    built[0].interrupt()
    await settle()
    expect(built[0].state).toBe('interrupted')
    expect(built[0].resumeCount).toBe(1)

    await lease.unlock()
    expect(built[0].state).toBe('running')
  })

  it('does not take an interrupted context back when the page comes back', async () => {
    const { built } = useFakeContexts()
    await acquireSharedAudioContext('sing-driver:glass').unlock()
    setPageHidden(true)
    await settle()
    expect(built[0].state).toBe('suspended')

    built[0].interrupt()
    setPageHidden(false)
    await settle()

    expect(built[0].state).toBe('interrupted')
    expect(built[0].resumeCount).toBe(1)
  })

  it('does not take an interrupted context back on the way in from the background', async () => {
    const { built } = useFakeContexts()
    await acquireSharedAudioContext('asset-output').unlock()
    built[0].interrupt()

    resumeSharedAudioContext()
    await settle()

    expect(built[0].state).toBe('interrupted')
    expect(built[0].resumeCount).toBe(1)
  })

  it('leaves an interruption alone while the page is hidden', async () => {
    const { built } = useFakeContexts()
    await acquireSharedAudioContext('sing-driver:glass').unlock()
    setPageHidden(true)
    await settle()

    built[0].interrupt()
    await settle()

    expect(built[0].state).toBe('interrupted')
  })

  it('parks the clock when the last lease goes, and never closes it', async () => {
    vi.useFakeTimers()
    const { built } = useFakeContexts()
    const output = acquireSharedAudioContext('asset-output')
    const tuner = acquireSharedAudioContext('tap-tuner')
    await output.unlock()

    tuner.release()
    await vi.advanceTimersByTimeAsync(RELEASE_GRACE_MS)
    expect(built[0].state).toBe('running')

    output.release()
    await vi.advanceTimersByTimeAsync(RELEASE_GRACE_MS)
    expect(built[0].state).toBe('suspended')
    expect(built[0].closeCount).toBe(0)
    expect(sharedAudioContextOwners()).toEqual([])
  })

  it('lets a fade on the way out play to its end before the clock parks', async () => {
    // A song left while it plays fades for 50 ms and stops after: a clock
    // suspended at once cuts it mid-note, which clicks.
    vi.useFakeTimers()
    const { built } = useFakeContexts()
    const room = acquireSharedAudioContext('karaoke-room')
    await room.unlock()

    room.release()
    await vi.advanceTimersByTimeAsync(RELEASE_GRACE_MS - 1)
    expect(built[0].state).toBe('running')

    await vi.advanceTimersByTimeAsync(1)
    expect(built[0].state).toBe('suspended')
  })

  it('leaves the clock to a lease taken while the last one let go', async () => {
    vi.useFakeTimers()
    const { built } = useFakeContexts()
    const room = acquireSharedAudioContext('karaoke-room')
    await room.unlock()

    room.release()
    const next = acquireSharedAudioContext('home-preview')
    next.ensure()
    await vi.advanceTimersByTimeAsync(RELEASE_GRACE_MS)

    expect(built[0].state).toBe('running')
    expect(built[0].suspendCount).toBe(0)
  })

  it('keeps the app leaving parked though the last lease lets go and another comes', async () => {
    // The release's own grace is shorter than the fade the app asked for;
    // a lease taken inside it must not undo the park the app's leaving asked for.
    vi.useFakeTimers()
    const { built } = useFakeContexts()
    const room = acquireSharedAudioContext('karaoke-room', {
      prepareToSuspend: () => 240,
    })
    await room.unlock()
    suspendSharedAudioContext()

    room.release()
    acquireSharedAudioContext('home-preview').ensure()
    await vi.advanceTimersByTimeAsync(RELEASE_GRACE_MS)

    expect(built[0].suspendCount).toBe(1)
  })

  it('keeps the app leaving parked when it comes during the last release', async () => {
    vi.useFakeTimers()
    const { built } = useFakeContexts()
    const room = acquireSharedAudioContext('karaoke-room')
    await room.unlock()

    room.release()
    const next = acquireSharedAudioContext('home-preview', {
      prepareToSuspend: () => 240,
    })
    next.ensure()
    suspendSharedAudioContext()
    await vi.advanceTimersByTimeAsync(RELEASE_GRACE_MS)

    expect(built[0].suspendCount).toBe(1)
  })

  it('gives a re-acquiring lane the same context back', async () => {
    const { built } = useFakeContexts()
    const first = acquireSharedAudioContext('sing-driver:glass')
    await first.unlock()
    const context = first.peek()
    first.release()
    await settle()

    const second = acquireSharedAudioContext('sing-driver:range-finder')
    await second.unlock()

    expect(built).toHaveLength(1)
    expect(second.peek()).toBe(context)
    expect(built[0].state).toBe('running')
  })

  it('parks the clock for a backgrounded app, and leaves it parked', async () => {
    // The OS taking the whole app away, which the page's own visibility
    // event does not reliably report from inside a WebView. Coming back is
    // the next gesture's job, so a later visibilitychange must not wake it.
    const { built } = useFakeContexts()
    const lease = acquireSharedAudioContext('sing-driver:glass')
    await lease.unlock()

    suspendSharedAudioContext()
    await settle()
    expect(built[0].state).toBe('suspended')

    setPageHidden(false)
    await settle()
    expect(built[0].state).toBe('suspended')

    await lease.unlock()
    expect(built[0].state).toBe('running')
  })

  it('has nothing to park when no clock was ever built', () => {
    useFakeContexts()
    acquireSharedAudioContext('tap-driver')

    expect(() => suspendSharedAudioContext()).not.toThrow()
  })

  it('tells every lease the app is going even when no clock was ever built, and builds none', () => {
    // A room's first-visit demo waits a moment before it asks for the
    // clock: unwarned, it would build and start one behind the app.
    const { built } = useFakeContexts()
    const prepare = vi.fn(() => 250)
    acquireSharedAudioContext('room', { prepareToSuspend: prepare })

    suspendSharedAudioContext()

    expect(prepare).toHaveBeenCalledOnce()
    expect(built).toHaveLength(0)
  })

  it('tells no lease while a hold keeps the clock for the app leaving', () => {
    useFakeContexts()
    const prepare = vi.fn(() => 0)
    acquireSharedAudioContext('room', { prepareToSuspend: prepare })
    const letGo = holdSharedAudioContextInBackground('mic-permission')

    suspendSharedAudioContext()
    letGo()

    expect(prepare).not.toHaveBeenCalled()
  })

  it('ignores a double release', async () => {
    vi.useFakeTimers()
    const { built } = useFakeContexts()
    const lease = acquireSharedAudioContext('tap-driver')
    await lease.unlock()

    lease.release()
    lease.release()
    await vi.advanceTimersByTimeAsync(RELEASE_GRACE_MS)

    expect(built[0].suspendCount).toBe(1)
    expect(sharedAudioContextOwners()).toEqual([])
  })
})

describe('a background hold', () => {
  it('is said while one is taken, and not after', () => {
    useFakeContexts()
    expect(sharedAudioContextHeldInBackground()).toBe(false)
    const release = holdSharedAudioContextInBackground('karaoke-room')
    expect(sharedAudioContextHeldInBackground()).toBe(true)
    release()
    expect(sharedAudioContextHeldInBackground()).toBe(false)
  })

  it('keeps a song playing behind a hidden page and a backgrounded app', async () => {
    const { built } = useFakeContexts()
    await acquireSharedAudioContext('karaoke-room').unlock()
    holdSharedAudioContextInBackground('karaoke-room')

    setPageHidden(true)
    suspendSharedAudioContext()
    await settle()

    expect(built[0].state).toBe('running')
    expect(built[0].suspendCount).toBe(0)
  })

  it('parks the clock when let go while the page is still hidden, and brings it back with the page', async () => {
    const { built } = useFakeContexts()
    await acquireSharedAudioContext('karaoke-room').unlock()
    const release = holdSharedAudioContextInBackground('karaoke-room')
    setPageHidden(true)
    await settle()

    release()
    await settle()
    expect(built[0].state).toBe('suspended')

    setPageHidden(false)
    await settle()
    expect(built[0].state).toBe('running')
  })

  it('does not park a song someone came back to when the hold goes', async () => {
    // The app went to the background during the song and came back; the
    // singer then turns background play off with the song still playing.
    const { built } = useFakeContexts()
    await acquireSharedAudioContext('karaoke-room').unlock()
    const release = holdSharedAudioContextInBackground('karaoke-room')
    setPageHidden(true)
    suspendSharedAudioContext()
    setPageHidden(false)
    await settle()

    release()
    await settle()

    expect(built[0].state).toBe('running')
    expect(built[0].suspendCount).toBe(0)
  })

  it('leaves a visible page running when let go', async () => {
    const { built } = useFakeContexts()
    await acquireSharedAudioContext('karaoke-room').unlock()
    const release = holdSharedAudioContextInBackground('karaoke-room')

    release()
    release()
    await settle()

    expect(built[0].state).toBe('running')
    expect(built[0].suspendCount).toBe(0)
  })

  it('lets a play from the lock screen resume a clock parked behind a hidden page', async () => {
    // Android's media notification: paused behind another app, the hold
    // went; play takes it again before it unlocks.
    const { built } = useFakeContexts()
    const lease = acquireSharedAudioContext('karaoke-room')
    await lease.unlock()
    setPageHidden(true)
    await settle()
    expect(built[0].state).toBe('suspended')

    holdSharedAudioContextInBackground('karaoke-room')

    await expect(lease.unlock()).resolves.toBe(true)
    expect(built[0].state).toBe('running')
  })

  it('stays parked until every hold has let go', async () => {
    const { built } = useFakeContexts()
    await acquireSharedAudioContext('karaoke-room').unlock()
    const first = holdSharedAudioContextInBackground('karaoke-room')
    const second = holdSharedAudioContextInBackground('guide-vocal')
    setPageHidden(true)

    first()
    await settle()
    expect(built[0].state).toBe('running')

    second()
    await settle()
    expect(built[0].state).toBe('suspended')
  })

  it('leaves an interrupted context behind a hidden page while held', async () => {
    const { built } = useFakeContexts()
    await acquireSharedAudioContext('karaoke-room').unlock()
    holdSharedAudioContextInBackground('karaoke-room')
    setPageHidden(true)
    await settle()

    // The song behind another app, and that app starts its own: it keeps it.
    built[0].interrupt()
    await settle()

    expect(built[0].state).toBe('interrupted')
    expect(built[0].resumeCount).toBe(1)
  })
})

// ============================================================
// The invariant itself: five call sites became one owner, and the only
// way that stays true is if nothing else can build a context. A sixth
// would have hit the cap older Chrome put on a tab
// (apps/beside-cue/docs/games/glass-3d.md §7), and every extra one is
// another clock the judging cannot trust.
//
// This half guards the PACKAGE. Each consuming app keeps the matching
// assertion about its own tree — Beside Cue's is in
// `apps/beside-cue/src/audio/audio-context-owner.test.ts`.
// ============================================================

const SOURCE_ROOT = resolve(process.cwd(), 'src')
const CONTEXT_OWNER = 'shared-audio-context.ts'

function productionSources(): string[] {
  return readdirSync(SOURCE_ROOT, { recursive: true, encoding: 'utf8' })
    .filter((name) => /\.tsx?$/u.test(name) && !/\.test\.tsx?$/u.test(name))
    .map((name) => name.split('/').join(sep))
}

describe('AudioContext construction', () => {
  it('happens in exactly one module', () => {
    const builders = productionSources().filter((name) =>
      /new\s+(?:webkit)?AudioContext\s*\(/u.test(
        readFileSync(join(SOURCE_ROOT, name), 'utf8'),
      ),
    )

    expect(builders).toEqual([CONTEXT_OWNER])
  })

  it('scans a source tree it can actually see', () => {
    const sources = productionSources()

    expect(sources.length).toBeGreaterThan(3)
    expect(sources).toContain(CONTEXT_OWNER)
    expect(relative(SOURCE_ROOT, join(SOURCE_ROOT, CONTEXT_OWNER))).toBe(
      CONTEXT_OWNER,
    )
  })
})
