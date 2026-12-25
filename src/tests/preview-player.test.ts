// ============================================================
// preview-player — the pop-free envelope contract
// ============================================================
// jsdom has no real audio graph, so what these tests lock down is the
// ORDER and SHAPE of operations that make playback pop-free:
//   * gain starts at silence and swells (exponential) after play() runs
//   * pause decays exponentially first, pausing the element only after
//     the tail is inaudible
//   * a play() during the fade-out cancels the queued pause
//   * seeking while playing dips linearly before the position jump
//     (linear is fine there — the material is continuous, which masks it;
//     at silence boundaries linear reads as a squeezed pop, hence the
//     exponential shapes for start/stop) and swells in after it
//   * a source replaced, or left, while it is heard goes quiet first
// Break any of these and a discontinuity reaches the speakers.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PRESS_LEAD_SECS } from '@/lib/audio-press-lead'
import { closeEnvelope, createPreviewPlayer, dipEnvelope, ENVELOPE_DEFAULTS, openEnvelope, } from '@/lib/preview-player'
import { showNotification } from '@/stores/notifications-store'
import { PlayedGain } from '@/tests/helpers/played-gain'
import { seeded } from '@/tests/helpers/seeded'

vi.mock('@/stores/notifications-store', () => ({ showNotification: vi.fn() }))

type GainOp = { op: string; value?: number; at?: number; tau?: number }

class FakeGainParam {
  value = 0
  ops: GainOp[] = []
  setValueAtTime(value: number, at: number) {
    this.value = value
    this.ops.push({ op: 'set', value, at })
  }
  linearRampToValueAtTime(value: number, at: number) {
    this.value = value
    this.ops.push({ op: 'linear', value, at })
  }
  exponentialRampToValueAtTime(value: number, at: number) {
    this.value = value
    this.ops.push({ op: 'exp', value, at })
  }
  setTargetAtTime(value: number, at: number, tau: number) {
    this.value = value
    this.ops.push({ op: 'target', value, at, tau })
  }
  cancelScheduledValues(at: number) {
    this.ops.push({ op: 'cancel', at })
  }
}

class FakeAudioContext {
  private readonly born = performance.now()
  /** Follows the (fake) timers, as an output that plays does. */
  get currentTime(): number {
    return (performance.now() - this.born) / 1000
  }
  state = 'running'
  destination = {}
  gainParam = new FakeGainParam()
  source = { connect: vi.fn(), disconnect: vi.fn() }
  envelope = {
    gain: this.gainParam,
    connect: vi.fn(),
    disconnect: vi.fn(),
  }
  createMediaElementSource = vi.fn(() => this.source)
  createGain = vi.fn(() => this.envelope)
  resume() {
    return Promise.resolve()
  }
  close = vi.fn(() => Promise.resolve())
}

class FakeAudio extends EventTarget {
  static instances: FakeAudio[] = []
  src = ''
  preload = ''
  currentTime = 0
  duration = 200
  paused = true
  seeking = false
  /** Empty string is what a real element reports with no attribute set. */
  crossOrigin = ''
  disableRemotePlayback = false
  readonly attributes = new Map<string, string>()
  setAttribute(name: string, value: string): void {
    this.attributes.set(name, value)
  }
  removeAttribute = vi.fn((name: string) => {
    if (name === 'crossorigin') this.crossOrigin = ''
    this.attributes.delete(name)
  })
  onended: (() => void) | null = null
  play = vi.fn((): Promise<void> => {
    this.paused = false
    return Promise.resolve()
  })
  pause = vi.fn(() => {
    this.paused = true
  })
  load = vi.fn()
  constructor() {
    super()
    FakeAudio.instances.push(this)
  }
}

let fakeCtx: FakeAudioContext

const lastElement = () => FakeAudio.instances.at(-1)!
const gainOps = () => fakeCtx.gainParam.ops
/** Wall time by which a default release has fully settled. */
const RELEASE_SETTLED_MS = ENVELOPE_DEFAULTS.releaseMs + 100
/** Wall time by which a source that is heard has gone quiet for the next one. */
const QUIET_MS = PRESS_LEAD_SECS * 1000 + ENVELOPE_DEFAULTS.seekFadeMs + 15

/** Plays, and lets the swell finish: a fade out waits for that. */
const playIn = async (
  player: ReturnType<typeof createPreviewPlayer>,
  url: string,
): Promise<void> => {
  await player.play(url)
  await vi.advanceTimersByTimeAsync(ENVELOPE_DEFAULTS.attackMs)
}

/** A switch from a source that is heard: the promise, once it has gone quiet. */
const switchTo = async (
  player: ReturnType<typeof createPreviewPlayer>,
  url: string,
): Promise<{ played: Promise<boolean> }> => {
  const played = player.play(url)
  await vi.advanceTimersByTimeAsync(QUIET_MS)
  return { played }
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.mocked(showNotification).mockClear()
  FakeAudio.instances = []
  fakeCtx = new FakeAudioContext()
  vi.stubGlobal('Audio', FakeAudio)
  // A constructor-function stub (not a class) — the rule dislikes
  // constructor-only classes, and all we need is `new AudioContext()`
  // handing back the shared recorder.
  vi.stubGlobal('AudioContext', function AudioContextStub() {
    return fakeCtx
  })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('createPreviewPlayer', () => {
  it('keeps its element off AirPlay, which would leave the envelope silent', async () => {
    const player = createPreviewPlayer()

    expect(await player.play('blob:take')).toBe(true)

    expect(lastElement().disableRemotePlayback).toBe(true)
    expect(lastElement().attributes.get('x-webkit-airplay')).toBe('deny')
    player.dispose()
  })

  it('positions the first Play before opening its output envelope', async () => {
    const player = createPreviewPlayer()
    const started = player.play('blob:offset', { startSeconds: 1.237 })
    expect(gainOps().some((op) => op.op === 'exp')).toBe(false)
    expect(await started).toBe(true)
    expect(lastElement().currentTime).toBe(1.237)
    expect(gainOps().at(-1)?.op).toBe('exp')
    player.dispose()
  })

  it('keeps startup silent until seeking is ready, with last scrub winning', async () => {
    const player = createPreviewPlayer()
    const started = player.play('blob:offset', { startSeconds: 12 })
    const element = lastElement()
    element.seeking = true
    await Promise.resolve()
    expect(element.currentTime).toBe(12)
    expect(gainOps().some((op) => op.op === 'exp')).toBe(false)
    player.seekToFraction(0.4)
    await Promise.resolve()
    expect(player.currentTime).toBe(80)
    element.seeking = false
    element.dispatchEvent(new Event('seeked'))
    expect(await started).toBe(true)
    expect(element.currentTime).toBe(80)
    expect(gainOps().at(-1)?.op).toBe('exp')
    player.dispose()
  })

  it.each(['pause', 'stop', 'dispose'] as const)(
    'cancels a startup decoder seek when %s wins',
    async (action) => {
      const player = createPreviewPlayer()
      const started = player.play('blob:offset', { startSeconds: 12 })
      const element = lastElement()
      element.seeking = true
      await Promise.resolve()
      player[action]()
      expect(await started).toBe(false)
      element.seeking = false
      element.dispatchEvent(new Event('seeked'))
      await vi.advanceTimersByTimeAsync(RELEASE_SETTLED_MS)
      expect(gainOps().some((op) => op.op === 'exp')).toBe(false)
      expect(player.playing).toBe(false)
      player.dispose()
    },
  )

  it.each(['pause', 'stop'] as const)(
    '%s cancels a live seek dip without reopening output',
    async (action) => {
      const player = createPreviewPlayer()
      await playIn(player, 'blob:seek')
      lastElement().currentTime = 10
      player.seekToFraction(0.5)
      player[action]()
      const operations = gainOps().length
      await vi.advanceTimersByTimeAsync(25)
      expect(gainOps()).toHaveLength(operations)
      expect(lastElement().currentTime).toBe(10)
      await vi.advanceTimersByTimeAsync(RELEASE_SETTLED_MS)
      expect(player.playing).toBe(false)
      expect(lastElement().currentTime).toBe(action === 'stop' ? 0 : 100)
      player.dispose()
    },
  )

  it('defers paused scrubs until the audible release has finished', async () => {
    const player = createPreviewPlayer()
    await playIn(player, 'blob:seek')
    lastElement().currentTime = 10
    player.pause()
    player.seekToFraction(0.1)
    player.seekToFraction(0.4)
    expect(player.currentTime).toBe(80)
    expect(lastElement().currentTime).toBe(10)
    await vi.advanceTimersByTimeAsync(RELEASE_SETTLED_MS)
    expect(lastElement().currentTime).toBe(80)
    expect(lastElement().paused).toBe(true)
    player.dispose()
  })

  it('rewinds a rapid Stop then Play once the release has run out, not with an audible jump', async () => {
    const player = createPreviewPlayer()
    await playIn(player, 'blob:seek')
    lastElement().currentTime = 10
    player.stop()
    const restarted = player.play('blob:seek')
    await Promise.resolve()
    expect(lastElement().currentTime).toBe(10)
    expect(player.currentTime).toBe(0)
    await vi.advanceTimersByTimeAsync(RELEASE_SETTLED_MS)
    expect(await restarted).toBe(true)
    expect(lastElement().currentTime).toBe(0)
    await vi.advanceTimersByTimeAsync(RELEASE_SETTLED_MS)
    expect(lastElement().paused).toBe(false)
    player.dispose()
  })

  it('keeps the latest scrub when it follows Stop before release completes', async () => {
    const player = createPreviewPlayer()
    await playIn(player, 'blob:seek')
    lastElement().currentTime = 10
    player.stop()
    player.seekToFraction(0.3)
    expect(player.currentTime).toBe(60)
    expect(lastElement().currentTime).toBe(10)
    await vi.advanceTimersByTimeAsync(RELEASE_SETTLED_MS)
    expect(player.currentTime).toBe(60)
    expect(lastElement().paused).toBe(true)
    player.dispose()
  })

  it('does not restore an old live seek when a second scrub or Pause wins', async () => {
    const player = createPreviewPlayer()
    await playIn(player, 'blob:seek')
    const element = lastElement()
    element.seeking = true
    player.seekToFraction(0.2)
    await vi.advanceTimersByTimeAsync(QUIET_MS)
    expect(element.currentTime).toBe(40)
    player.seekToFraction(0.6)
    const operations = gainOps().length
    // This may be the first seek's completion. A fresh dip must still finish
    // before moving to the new target or allowing it to become audible.
    element.dispatchEvent(new Event('seeked'))
    await Promise.resolve()
    expect(gainOps()).toHaveLength(operations)
    expect(element.currentTime).toBe(40)
    await vi.advanceTimersByTimeAsync(QUIET_MS)
    expect(element.currentTime).toBe(120)
    player.pause()
    const pausedOperations = gainOps().length
    element.seeking = false
    element.dispatchEvent(new Event('seeked'))
    await Promise.resolve()
    expect(gainOps()).toHaveLength(pausedOperations)
    expect(player.playing).toBe(false)
    player.dispose()
  })

  it('cancels startup seek readiness when the URL is replaced', async () => {
    const player = createPreviewPlayer()
    const old = player.play('blob:old', { startSeconds: 12 })
    const element = lastElement()
    element.seeking = true
    await Promise.resolve()
    const latest = player.play('blob:new')
    expect(await latest).toBe(true)
    const operations = gainOps().length
    element.seeking = false
    element.dispatchEvent(new Event('seeked'))
    expect(await old).toBe(false)
    expect(gainOps()).toHaveLength(operations)
    expect(element.src).toBe('blob:new')
    expect(player.playing).toBe(true)
    player.dispose()
  })

  it('bounds seek readiness and reports failure instead of playing the wrong offset', async () => {
    const player = createPreviewPlayer()
    const started = player.play('blob:offset', { startSeconds: 12 })
    lastElement().seeking = true
    await vi.advanceTimersByTimeAsync(5_001)
    expect(await started).toBe(false)
    expect(player.playing).toBe(false)
    expect(gainOps().some((op) => op.op === 'exp')).toBe(false)
    expect(showNotification).toHaveBeenCalledOnce()
    player.dispose()
  })

  it('ignores invalid fractions and allows an exact end position', async () => {
    const player = createPreviewPlayer()
    await playIn(player, 'blob:offset')
    player.pause()
    await vi.advanceTimersByTimeAsync(RELEASE_SETTLED_MS)
    lastElement().currentTime = 10
    player.seekToFraction(NaN)
    player.seekToFraction(Infinity)
    expect(lastElement().currentTime).toBe(10)
    player.seekToFraction(4)
    expect(lastElement().currentTime).toBe(200)
    player.seekToFraction(-1)
    expect(lastElement().currentTime).toBe(0)
    player.dispose()
  })

  it.each(['pause', 'stop', 'dispose'] as const)(
    'does not open the envelope when a pending play settles after %s',
    async (action) => {
      const player = createPreviewPlayer()
      await playIn(player, 'blob:initial')
      player.pause()
      vi.advanceTimersByTime(RELEASE_SETTLED_MS)
      const element = lastElement()
      let complete!: () => void
      element.play.mockImplementationOnce(
        () =>
          new Promise<void>((resolve) => {
            complete = resolve
          }),
      )
      const playing = player.play('blob:pending')
      player[action]()
      const envelopeOperations = gainOps().length
      complete()
      expect(await playing).toBe(false)
      expect(gainOps()).toHaveLength(envelopeOperations)
      expect(player.playing).toBe(false)
      vi.advanceTimersByTime(RELEASE_SETTLED_MS)
      expect(element.paused).toBe(true)
      if (action === 'dispose') {
        expect(await player.play('blob:after-dispose')).toBe(false)
        expect(fakeCtx.createMediaElementSource).toHaveBeenCalledTimes(1)
      } else player.dispose()
    },
  )

  it.each(['resolve', 'reject'] as const)(
    'a stale play %s cannot affect a newer successful playback',
    async (completion) => {
      const player = createPreviewPlayer()
      await playIn(player, 'blob:initial')
      const element = lastElement()
      let resolveOld!: () => void
      let rejectOld!: (error: Error) => void
      element.play.mockImplementationOnce(
        () =>
          new Promise<void>((resolve, reject) => {
            resolveOld = resolve
            rejectOld = reject
          }),
      )
      const { played: oldPlay } = await switchTo(player, 'blob:old')
      expect(await player.play('blob:new')).toBe(true)
      const operations = gainOps().length
      if (completion === 'resolve') resolveOld()
      else rejectOld(new Error('Old source failed'))
      expect(await oldPlay).toBe(false)
      expect(gainOps()).toHaveLength(operations)
      expect(player.playing).toBe(true)
      expect(element.src).toBe('blob:new')
      expect(element.pause).not.toHaveBeenCalled()
      expect(showNotification).not.toHaveBeenCalled()
      player.dispose()
    },
  )

  it('creates optional processing lazily and routes it before the final envelope', async () => {
    const processing = {
      input: {} as AudioNode,
      output: { connect: vi.fn() },
      dispose: vi.fn(),
    }
    const createProcessing = vi.fn(() => ({
      ...processing,
      output: processing.output as unknown as AudioNode,
    }))
    const destination = {} as AudioNode
    const player = createPreviewPlayer({
      audioGraph: {
        context: fakeCtx as unknown as AudioContext,
        destination,
      },
      createProcessing,
    })
    expect(FakeAudio.instances).toHaveLength(0)
    expect(createProcessing).not.toHaveBeenCalled()
    expect(fakeCtx.createMediaElementSource).not.toHaveBeenCalled()

    expect(await player.play('blob:recording')).toBe(true)
    expect(createProcessing).toHaveBeenCalledWith(fakeCtx)
    expect(fakeCtx.source.connect).toHaveBeenCalledExactlyOnceWith(
      processing.input,
    )
    expect(processing.output.connect).toHaveBeenCalledExactlyOnceWith(
      fakeCtx.envelope,
    )
    expect(fakeCtx.envelope.connect).toHaveBeenCalledExactlyOnceWith(
      destination,
    )
    expect(gainOps().at(-1)).toMatchObject({ op: 'exp', value: 1 })
    await vi.advanceTimersByTimeAsync(ENVELOPE_DEFAULTS.attackMs)

    player.pause()
    expect(processing.dispose).not.toHaveBeenCalled()
    expect(lastElement().pause).not.toHaveBeenCalled()
    vi.advanceTimersByTime(RELEASE_SETTLED_MS)
    expect(lastElement().pause).toHaveBeenCalledTimes(1)
    expect(processing.dispose).not.toHaveBeenCalled()
    await playIn(player, 'blob:recording')
    expect(createProcessing).toHaveBeenCalledTimes(1)

    player.dispose()
    vi.advanceTimersByTime(RELEASE_SETTLED_MS)
    expect(fakeCtx.source.disconnect).toHaveBeenCalledTimes(1)
    expect(processing.dispose).toHaveBeenCalledTimes(1)
    expect(fakeCtx.envelope.disconnect).toHaveBeenCalledTimes(1)
    expect(fakeCtx.close).not.toHaveBeenCalled()
    player.dispose()
    expect(processing.dispose).toHaveBeenCalledTimes(1)
  })

  it('uses a supplied context and destination without optional processing or ownership', async () => {
    const destination = {} as AudioNode
    const player = createPreviewPlayer({
      audioGraph: { context: fakeCtx as unknown as AudioContext, destination },
    })
    vi.stubGlobal('AudioContext', function ForbiddenAudioContext() {
      throw new Error('Must borrow the supplied context')
    })
    expect(await player.play('blob:recording')).toBe(true)
    expect(fakeCtx.source.connect).toHaveBeenCalledExactlyOnceWith(
      fakeCtx.envelope,
    )
    expect(fakeCtx.envelope.connect).toHaveBeenCalledExactlyOnceWith(
      destination,
    )
    player.dispose()
    expect(fakeCtx.close).not.toHaveBeenCalled()
  })

  it('disposes optional processing and closes its own context', async () => {
    const processing = {
      input: {} as AudioNode,
      output: { connect: vi.fn() } as unknown as AudioNode,
      dispose: vi.fn(),
    }
    const player = createPreviewPlayer({ createProcessing: () => processing })
    await playIn(player, 'blob:recording')
    expect(fakeCtx.envelope.connect).toHaveBeenCalledExactlyOnceWith(
      fakeCtx.destination,
    )
    player.dispose()
    // Heard until now: the graph stays for the fade.
    expect(gainOps().at(-1)).toMatchObject({ op: 'target', value: 0 })
    expect(fakeCtx.close).not.toHaveBeenCalled()
    vi.advanceTimersByTime(RELEASE_SETTLED_MS)
    expect(processing.dispose).toHaveBeenCalledTimes(1)
    expect(fakeCtx.source.disconnect).toHaveBeenCalledTimes(1)
    expect(fakeCtx.envelope.disconnect).toHaveBeenCalledTimes(1)
    expect(fakeCtx.close).toHaveBeenCalledTimes(1)
  })

  it('fails explicit processing safely and allows retry without ever playing dry', async () => {
    const processing = {
      input: {} as AudioNode,
      output: { connect: vi.fn() } as unknown as AudioNode,
      dispose: vi.fn(),
    }
    const createProcessing = vi.fn(() => processing)
    createProcessing.mockImplementationOnce(() => {
      throw new Error('Amp unavailable')
    })
    const player = createPreviewPlayer({
      audioGraph: {
        context: fakeCtx as unknown as AudioContext,
        destination: {} as AudioNode,
      },
      createProcessing,
      errorMessage: 'This take could not be processed. Try again.',
    })
    expect(await player.play('blob:recording')).toBe(false)
    const failedElement = lastElement()
    expect(failedElement.play).not.toHaveBeenCalled()
    expect(fakeCtx.source.connect).not.toHaveBeenCalled()
    expect(fakeCtx.source.disconnect).toHaveBeenCalledTimes(1)
    expect(fakeCtx.envelope.disconnect).toHaveBeenCalledTimes(1)
    expect(fakeCtx.close).not.toHaveBeenCalled()
    expect(player.playing).toBe(false)
    expect(showNotification).toHaveBeenCalledWith(
      'This take could not be processed. Try again.',
      'error',
    )

    expect(await player.play('blob:recording')).toBe(true)
    expect(lastElement()).not.toBe(failedElement)
    expect(createProcessing).toHaveBeenCalledTimes(2)
    expect(fakeCtx.source.connect).toHaveBeenCalledExactlyOnceWith(
      processing.input,
    )
    player.dispose()
  })

  it('releases a prepared processor when connecting the explicit graph fails', async () => {
    const processing = {
      input: {} as AudioNode,
      output: {
        connect: vi.fn(() => {
          throw new Error('Invalid output route')
        }),
      },
      dispose: vi.fn(),
    }
    const player = createPreviewPlayer({
      createProcessing: () => ({
        ...processing,
        output: processing.output as unknown as AudioNode,
      }),
    })
    expect(await player.play('blob:recording')).toBe(false)
    expect(lastElement().play).not.toHaveBeenCalled()
    expect(processing.dispose).toHaveBeenCalledTimes(1)
    expect(fakeCtx.source.disconnect).toHaveBeenCalledTimes(1)
    expect(fakeCtx.envelope.disconnect).toHaveBeenCalledTimes(1)
    expect(fakeCtx.close).toHaveBeenCalledTimes(1)
    player.dispose()
    expect(processing.dispose).toHaveBeenCalledTimes(1)
  })

  it('swells in exponentially, only after playback starts', async () => {
    const player = createPreviewPlayer()
    await playIn(player, 'blob:stem')

    const element = lastElement()
    expect(element.play).toHaveBeenCalledTimes(1)
    // The final op is the exponential rise to full level; the swap pinned
    // the gain to 0 before playback ran.
    expect(gainOps().at(-1)).toMatchObject({ op: 'exp', value: 1 })
    expect(player.playing).toBe(true)
  })

  it('pauses the element only after the exponential release settles', async () => {
    const player = createPreviewPlayer()
    await playIn(player, 'blob:stem')
    const element = lastElement()

    player.pause()
    // Envelope closes immediately, with the decay shape…
    expect(gainOps().at(-1)).toMatchObject({ op: 'target', value: 0 })
    // …but the transport keeps running until the tail is inaudible.
    expect(element.pause).not.toHaveBeenCalled()
    expect(player.playing).toBe(false)

    vi.advanceTimersByTime(RELEASE_SETTLED_MS)
    expect(element.pause).toHaveBeenCalledTimes(1)
    // The floor is hard-zeroed for the next attack.
    expect(fakeCtx.gainParam.value).toBe(0)
  })

  it('cancels a pending pause when play() wins the race', async () => {
    const player = createPreviewPlayer()
    await playIn(player, 'blob:stem')
    const element = lastElement()

    player.pause()
    await player.play('blob:stem') // during the fade-out window
    vi.advanceTimersByTime(RELEASE_SETTLED_MS * 2)

    expect(element.pause).not.toHaveBeenCalled()
    expect(player.playing).toBe(true)
    // Back up from wherever the release was.
    expect(gainOps().at(-1)).toMatchObject({ op: 'target', value: 1 })
  })

  it('dips linearly around a seek while playing', async () => {
    const player = createPreviewPlayer()
    await playIn(player, 'blob:stem')
    const element = lastElement()

    player.seekToFraction(0.5)
    expect(gainOps().at(-1)).toMatchObject({ op: 'linear', value: 0 })
    expect(element.currentTime).toBe(0) // not moved yet — still dipping

    await vi.advanceTimersByTimeAsync(QUIET_MS)
    expect(element.currentTime).toBeCloseTo(100)
    expect(gainOps().at(-1)).toMatchObject({ op: 'exp', value: 1 })
  })

  it('says it is moving until the place asked for is heard', async () => {
    const player = createPreviewPlayer()
    const started = player.play('blob:stem')
    expect(player.moving).toBe(true)
    await started
    await vi.advanceTimersByTimeAsync(ENVELOPE_DEFAULTS.attackMs)
    expect(player.moving).toBe(false)

    player.seekToFraction(0.5)
    await vi.advanceTimersByTimeAsync(20)
    expect([player.currentTime, player.moving]).toEqual([100, true])
    await vi.advanceTimersByTimeAsync(QUIET_MS)
    expect([lastElement().currentTime, player.moving]).toEqual([100, false])

    player.pause()
    player.seekToFraction(0.25)
    expect(player.moving).toBe(false)
  })

  it('seeks directly while paused — no signal, no pop, no dip', async () => {
    const player = createPreviewPlayer()
    await playIn(player, 'blob:stem')
    player.pause()
    vi.advanceTimersByTime(RELEASE_SETTLED_MS)

    const before = gainOps().length
    player.seekToFraction(0.25)
    expect(lastElement().currentTime).toBeCloseTo(50)
    expect(gainOps().length).toBe(before)
  })

  it('honors custom envelope timings', async () => {
    const player = createPreviewPlayer({ releaseMs: 500 })
    await playIn(player, 'blob:stem')
    const element = lastElement()

    player.pause()
    vi.advanceTimersByTime(RELEASE_SETTLED_MS)
    // Default settle time is not enough for a 500 ms release.
    expect(element.pause).not.toHaveBeenCalled()
    vi.advanceTimersByTime(500)
    expect(element.pause).toHaveBeenCalledTimes(1)
  })

  it('degrades to direct control when the audio graph is unavailable', async () => {
    vi.stubGlobal('AudioContext', function BrokenAudioContext() {
      throw new Error('no audio')
    })
    const player = createPreviewPlayer()
    await playIn(player, 'blob:stem')
    const element = lastElement()
    expect(element.play).toHaveBeenCalled()

    player.pause()
    // No envelope to wait for — pause is immediate.
    expect(element.pause).toHaveBeenCalledTimes(1)
  })

  it('reports ended and resets the logical state', async () => {
    const onEnded = vi.fn()
    const player = createPreviewPlayer({ onEnded })
    await playIn(player, 'blob:stem')

    lastElement().onended?.()
    expect(onEnded).toHaveBeenCalledTimes(1)
    expect(player.playing).toBe(false)
  })

  it('a failed source resolves false with a notification, never a rejection', async () => {
    // The owner-reported crash: a CSP-blocked R2 stem URL rejected play()
    // and the fire-and-forget caller turned it into an app-level
    // "Application Error". The player must absorb it.
    const player = createPreviewPlayer()
    const element = new (globalThis.Audio as unknown as typeof FakeAudio)()
    void element
    const first = FakeAudio.instances.at(-1)

    // Make the NEXT created element (the player's own) reject play().
    const rejecting = () =>
      Promise.reject(new DOMException('no source', 'NotSupportedError'))

    const outcomePromise = player.play('https://r2.example/expired.wav')
    const playersElement = FakeAudio.instances.at(-1)!
    expect(playersElement).not.toBe(first)
    playersElement.play.mockImplementationOnce(rejecting)

    // First call already ran with the default resolve mock, so drive a
    // fresh attempt through the rejecting implementation instead.
    await outcomePromise
    await vi.advanceTimersByTimeAsync(ENVELOPE_DEFAULTS.attackMs)
    playersElement.paused = true
    const { played } = await switchTo(
      player,
      'https://r2.example/expired-2.wav',
    )

    expect(await played).toBe(false)
    expect(player.playing).toBe(false)
    expect(showNotification).toHaveBeenCalledTimes(1)
    expect(vi.mocked(showNotification).mock.calls[0][0]).toContain(
      "Couldn't play",
    )
  })

  it('uses product-specific playback error copy when provided', async () => {
    const player = createPreviewPlayer({
      errorMessage:
        "Couldn't play this exercise example. Check your connection and try again.",
    })
    await playIn(player, 'blob:warm-up')
    const element = lastElement()
    element.play.mockImplementationOnce(() =>
      Promise.reject(new DOMException('no source', 'NotSupportedError')),
    )

    const { played } = await switchTo(player, 'blob:example')
    expect(await played).toBe(false)
    expect(showNotification).toHaveBeenCalledWith(
      "Couldn't play this exercise example. Check your connection and try again.",
      'error',
    )
  })

  it('a retry after a failed source re-assigns the src', async () => {
    const player = createPreviewPlayer()
    await playIn(player, 'blob:one')
    const element = lastElement()
    element.play.mockImplementationOnce(() =>
      Promise.reject(new DOMException('no source', 'NotSupportedError')),
    )
    const { played } = await switchTo(player, 'blob:two')
    expect(await played).toBe(false)

    // The failed URL was forgotten: replaying it must set src again and
    // succeed with the default (resolving) play mock.
    element.src = ''
    expect(await player.play('blob:two')).toBe(true)
    expect(element.src).toBe('blob:two')
  })

  // ------------------------------------------------------------
  // A stem that lives on another origin
  // ------------------------------------------------------------
  //
  // Every preview is routed through a MediaElementAudioSourceNode, and a
  // cross-origin element loaded without CORS is tainted — which feeds
  // that node silence. The seeded example songs' stems ARE the remote
  // URLs, so their previews were the ones that played nothing.

  it('asks for a cross-origin stem with CORS', async () => {
    const player = createPreviewPlayer()
    await player.play('https://cdn.example/demo/vocal.m4a')

    expect(lastElement().crossOrigin).toBe('anonymous')
  })

  it('leaves a local stem alone', async () => {
    const player = createPreviewPlayer()
    await playIn(player, 'blob:http://localhost/abc')

    // A visitor's own separation is an object URL. Asking for CORS there
    // buys nothing, and asking a host that sends no
    // Access-Control-Allow-Origin turns silence into a failed load.
    expect(lastElement().crossOrigin).toBe('')
  })

  it('leaves a same-origin stem alone', async () => {
    const player = createPreviewPlayer()
    await player.play(`${window.location.origin}/stems/vocal.wav`)

    expect(lastElement().crossOrigin).toBe('')
  })

  it('drops the attribute when the next source is local', async () => {
    const player = createPreviewPlayer()
    await playIn(player, 'https://cdn.example/demo/vocal.m4a')
    expect(lastElement().crossOrigin).toBe('anonymous')

    await (
      await switchTo(player, 'blob:http://localhost/abc')
    ).played
    expect(lastElement().crossOrigin).toBe('')
  })
})

// ============================================================
// What is heard when the sound jumps
// ============================================================
//
// The order of calls can be right and the click still there. These play the
// gain (helpers/played-gain.ts) and look at how loud it is at the moment the
// element's sound jumps: to another place, another source, or off.

const FIREFOX =
  'Mozilla/5.0 (X11; Linux x86_64; rv:150.0) Gecko/20100101 Firefox/150.0'
/** 512 frames: an output buffer. The audio clock moves by one at a time. */
const BLOCK_SECS = 512 / 48_000
/** -50 dB of full scale: a jump at this level is below the fades themselves. */
const QUIET = 0.003

class SteppingAudioContext extends FakeAudioContext {
  readonly played: PlayedGain
  constructor(
    private readonly phase: number,
    lateBy: number,
  ) {
    super()
    this.played = new PlayedGain(() => this.currentTime, lateBy)
    Object.assign(this.envelope, { gain: this.played })
  }
  /** How long it has stood still, and since when it does. */
  private stood = 0
  private standsSince: number | null = null
  override get currentTime(): number {
    const played = (this.standsSince ?? super.currentTime) - this.stood
    return Math.floor(played / BLOCK_SECS + this.phase) * BLOCK_SECS
  }
  /** The output takes no blocks: it is still starting, or the device is busy. */
  stand(): void {
    this.standsSince ??= super.currentTime
  }
  run(): void {
    this.stood += super.currentTime - (this.standsSince ?? super.currentTime)
    this.standsSince = null
  }
}

/** An element that notes when its sound jumped. */
class HeardAudio extends FakeAudio {
  static jumps: { what: string; at: number }[] = []
  static output: SteppingAudioContext
  /** What it takes to start, and to get to another place. */
  static workMs = 0
  constructor() {
    super()
    let place = 0
    let source = ''
    const jump = (what: string): void => {
      if (!this.paused)
        HeardAudio.jumps.push({ what, at: HeardAudio.output.currentTime })
    }
    Object.defineProperty(this, 'currentTime', {
      get: () => place,
      set: (to: number) => {
        jump('place')
        place = to
        if (HeardAudio.workMs === 0) return
        this.seeking = true
        clearTimeout(this.arrival)
        this.arrival = setTimeout(() => {
          this.seeking = false
          this.dispatchEvent(new Event('seeked'))
        }, HeardAudio.workMs)
      },
    })
    Object.defineProperty(this, 'src', {
      get: () => source,
      set: (to: string) => {
        jump('source')
        source = to
        place = 0
      },
    })
    this.pause.mockImplementation(() => {
      jump('off')
      this.paused = true
    })
    this.play.mockImplementation(async () => {
      if (this.paused)
        HeardAudio.jumps.push({ what: 'on', at: HeardAudio.output.currentTime })
      this.paused = false
      if (HeardAudio.workMs > 0)
        await new Promise((resolve) => setTimeout(resolve, HeardAudio.workMs))
    })
  }
  private arrival: ReturnType<typeof setTimeout> | undefined
}

/** What a play says in the end, with the time it takes to get there. */
async function settled(play: Promise<boolean>): Promise<boolean> {
  await vi.advanceTimersByTimeAsync(900)
  return await play
}

/** A preview nobody has played yet. */
function silentPreview(phase: number, lateBy = 0) {
  HeardAudio.output = new SteppingAudioContext(phase, lateBy)
  HeardAudio.jumps = []
  vi.stubGlobal('Audio', HeardAudio)
  vi.stubGlobal('AudioContext', function AudioContextStub() {
    return HeardAudio.output
  })
  return { player: createPreviewPlayer(), played: HeardAudio.output.played }
}

/** A preview heard at full level, on a clock at `phase` of its next block. */
async function heardPreview(phase: number, lateBy = 0) {
  const { player, played } = silentPreview(phase, lateBy)
  void player.play('blob:vocal')
  await vi.advanceTimersByTimeAsync(400)
  expect(played.heard(HeardAudio.output.currentTime)).toBe(1)
  for (const { at } of HeardAudio.jumps)
    expect(played.heard(at)).toBeLessThan(QUIET)
  HeardAudio.jumps = []
  return { player, played, element: lastElement() }
}

afterEach(() => {
  HeardAudio.workMs = 0
})

describe.each([0, 0.3, 0.6, 0.95])(
  'with the audio clock %f of a block on',
  (phase) => {
    it.each<[string, (player: ReturnType<typeof createPreviewPlayer>) => void]>(
      [
        ['a seek', (player) => player.seekToFraction(0.5)],
        ['the other part', (player) => void player.play('blob:instrumental')],
        ['a pause', (player) => player.pause()],
        ['leaving the page', (player) => player.dispose()],
      ],
    )('%s jumps only once it is quiet', async (_name, press) => {
      const { player, played } = await heardPreview(phase)
      const at = HeardAudio.output.currentTime

      press(player)
      await vi.advanceTimersByTimeAsync(400)

      // Neither the fades themselves nor the sound under them.
      expect(played.largestStep(at, 1)).toBeLessThan(QUIET)
      expect(HeardAudio.jumps.length).toBeGreaterThan(0)
      for (const jump of HeardAudio.jumps)
        expect(played.heard(jump.at), jump.what).toBeLessThan(0.01)
      player.dispose()
    })
  },
)

it('a part that ends while it makes way does not stop the next one', async () => {
  const { player, played, element } = await heardPreview(0)

  const next = player.play('blob:instrumental')
  await vi.advanceTimersByTimeAsync(5)
  element.paused = true
  element.onended?.()
  await vi.advanceTimersByTimeAsync(400)

  expect(await next).toBe(true)
  expect(element.src).toBe('blob:instrumental')
  expect(player.playing).toBe(true)
  expect(played.heard(HeardAudio.output.currentTime)).toBe(1)
  player.dispose()
})

it('comes in from silence where a cancel takes the written level away', async () => {
  // Firefox does: the graph is made and played in one press, at clock 0.
  const output = new SteppingAudioContext(0, 0)
  HeardAudio.output = output
  vi.stubGlobal('Audio', HeardAudio)
  vi.stubGlobal('AudioContext', function AudioContextStub() {
    return output
  })
  const player = createPreviewPlayer()

  expect(await player.play('blob:vocal')).toBe(true)

  expect(output.currentTime).toBe(0)
  expect(output.played.level(0.001)).toBeLessThan(QUIET)
  expect(output.played.level(0.2)).toBe(1)
  player.dispose()
})

describe('in Firefox', () => {
  beforeEach(() => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(FIREFOX)
  })
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('a moved preview stays quiet until its sound comes', async () => {
    const { player, played, element } = await heardPreview(0)
    const now = () => HeardAudio.output.currentTime

    player.seekToFraction(0.5)
    await vi.advanceTimersByTimeAsync(180)
    // `seeked` was long ago, and the element's own clock has not moved yet.
    expect(element.currentTime).toBe(100)
    expect(played.heard(now())).toBeLessThan(QUIET)

    element.currentTime = 100.01
    await vi.advanceTimersByTimeAsync(150)
    expect(played.heard(now())).toBe(1)
    expect(player.currentTime).toBeCloseTo(100.01)
    player.dispose()
  })

  it('a started preview stays quiet until its sound comes', async () => {
    const { player, played, element } = await heardPreview(0)
    const now = () => HeardAudio.output.currentTime

    void player.play('blob:instrumental')
    await vi.advanceTimersByTimeAsync(180)
    // `play` was answered long ago, and the element's clock has not moved yet.
    expect(element.src).toBe('blob:instrumental')
    expect(played.heard(now())).toBeLessThan(QUIET)

    element.currentTime += 0.01
    await vi.advanceTimersByTimeAsync(150)
    expect(played.heard(now())).toBe(1)
    player.dispose()
  })
})

// ── Two presses, one soon after the other ──

type Player = ReturnType<typeof createPreviewPlayer>

/** What a preview should come to: worked out from the presses alone. */
interface Outcome {
  playing: boolean
  source: string
  place: number
}

const PRESSES: Record<
  string,
  { press: (player: Player) => void; then: (was: Outcome) => Outcome }
> = {
  'a pause': {
    press: (player) => player.pause(),
    then: (was) => ({ ...was, playing: false }),
  },
  'a stop': {
    press: (player) => player.stop(),
    then: (was) => ({ ...was, playing: false, place: 0 }),
  },
  'a play': {
    press: (player) => void player.play('blob:vocal'),
    then: (was) => ({
      playing: true,
      source: 'blob:vocal',
      place: was.source === 'blob:vocal' ? was.place : 0,
    }),
  },
  'the other part': {
    press: (player) => void player.play('blob:instrumental'),
    then: (was) => ({
      playing: true,
      source: 'blob:instrumental',
      place: was.source === 'blob:instrumental' ? was.place : 0,
    }),
  },
  'a seek': {
    press: (player) => player.seekToFraction(0.5),
    then: (was) => ({ ...was, place: 100 }),
  },
}

const pairs = Object.keys(PRESSES).flatMap((first) =>
  Object.keys(PRESSES).map((second) => [first, second] as const),
)
const APART_MS = [8, 30, 48, 62, 90, 130, 170, 230, 320]
/** A hundredth is under the slope of the swell itself, 1e-5 s either side. */
const JUMP = 0.01

/** The loudest jump since then: one of the gain's own, or one of the element's,
 *  which is as loud as the gain lets it through. */
const loudestJump = (played: PlayedGain, since: number): number =>
  Math.max(
    played.largestJump(since),
    ...HeardAudio.jumps.map((jump) => played.heard(jump.at)),
  )

function expectOutcome(player: Player, outcome: Outcome, what: string): void {
  const element = lastElement()
  expect(
    {
      playing: player.playing && !element.paused,
      source: element.src,
      place: player.currentTime,
    },
    what,
  ).toEqual(outcome)
  const { output } = HeardAudio
  expect(output.played.heard(output.currentTime), what).toBeCloseTo(
    outcome.playing ? 1 : 0,
    2,
  )
}

describe.each([
  ['at once', 0],
  ['a buffer of 512 frames later', BLOCK_SECS],
  ['after 35 ms of work', 0.035],
])('heard %s', (_when, lateBy) => {
  it.each(pairs)('%s and then %s make no jump', async (first, second) => {
    for (const apart of APART_MS) {
      const { player, played } = await heardPreview(0.3, lateBy)
      const at = HeardAudio.output.currentTime
      let outcome: Outcome = { playing: true, source: 'blob:vocal', place: 0 }
      for (const name of [first, second]) {
        PRESSES[name].press(player)
        outcome = PRESSES[name].then(outcome)
        await vi.advanceTimersByTimeAsync(name === first ? apart : 0)
      }
      await vi.advanceTimersByTimeAsync(900)

      expect(loudestJump(played, at), `${apart} ms apart`).toBeLessThan(JUMP)
      expectOutcome(player, outcome, `${apart} ms apart`)
      player.dispose()
      await vi.advanceTimersByTimeAsync(400)
    }
  })

  it.each(Object.keys(PRESSES))(
    '%s and then leaving make no jump',
    async (name) => {
      for (const apart of APART_MS) {
        const { player, played, element } = await heardPreview(0.3, lateBy)
        const at = HeardAudio.output.currentTime
        PRESSES[name].press(player)
        await vi.advanceTimersByTimeAsync(apart)

        player.dispose()
        await vi.advanceTimersByTimeAsync(900)

        expect(loudestJump(played, at), `${apart} ms apart`).toBeLessThan(JUMP)
        expect(element.paused, `${apart} ms apart`).toBe(true)
      }
    },
  )

  it.each([
    ['makes no jump', false],
    ['ends as asked, on a clock that stands still at times', true],
  ])('a row of quick presses %s', async (_name, stands) => {
    const random = seeded(25)
    const one = <T>(of: readonly T[]): T => of[Math.floor(random() * of.length)]
    for (let row = 0; row < 120; row++) {
      HeardAudio.workMs = one([0, 5, 30])
      const { player, played } = await heardPreview(random(), lateBy)
      const { output } = HeardAudio
      const at = output.currentTime
      let outcome: Outcome = { playing: true, source: 'blob:vocal', place: 0 }
      const steps: string[] = []
      for (let left = 2 + Math.floor(random() * 5); left > 0; left--) {
        const name = one(Object.keys(PRESSES))
        const wait = Math.round(5 + random() * random() * 250)
        PRESSES[name].press(player)
        outcome = PRESSES[name].then(outcome)
        steps.push(`${name}, ${wait} ms`)
        if (stands && random() < 0.4) output.stand()
        await vi.advanceTimersByTimeAsync(wait)
        if (random() < 0.5) output.run()
      }
      output.run()
      await vi.advanceTimersByTimeAsync(1200)

      const what = `row ${row}: ${steps.join('; ')}`
      if (!stands) expect(loudestJump(played, at), what).toBeLessThan(JUMP)
      expectOutcome(player, outcome, what)
      expect(player.moving, what).toBe(false)
      player.dispose()
      await vi.advanceTimersByTimeAsync(400)
    }
  })
})

it.each([
  ['60 ms after a pause and a play', ['a pause', 'a play'], 60],
  ['400 ms after a pause and a play', ['a pause', 'a play'], 400],
  ['60 ms after a seek', ['a seek'], 60],
  // Longer than a dip is waited for on a clock that stands still.
  ['400 ms after a seek', ['a seek'], 400],
])(
  'an output that starts only %s plays the part',
  async (_name, presses: string[], lateMs: number) => {
    const { player, played } = silentPreview(0.3)
    HeardAudio.output.stand()
    void player.play('blob:vocal')
    for (const name of presses) {
      await vi.advanceTimersByTimeAsync(100)
      PRESSES[name].press(player)
    }
    await vi.advanceTimersByTimeAsync(lateMs)
    HeardAudio.output.run()
    await vi.advanceTimersByTimeAsync(900)

    expect(player.playing).toBe(true)
    expect(played.heard(HeardAudio.output.currentTime)).toBeCloseTo(1, 2)
    player.dispose()
  },
)

it('a pause lets its fade be heard on an output that falls behind', async () => {
  const { player, played, element } = await heardPreview(0.3)
  const { output } = HeardAudio
  const at = output.currentTime
  player.pause()
  await vi.advanceTimersByTimeAsync(100)
  output.stand()
  await vi.advanceTimersByTimeAsync(80)
  output.run()
  await vi.advanceTimersByTimeAsync(400)

  expect(element.paused).toBe(true)
  expect(loudestJump(played, at), '80 ms behind').toBeLessThan(JUMP)
  player.dispose()
})

it('a held Enter is over soon after its last press', async () => {
  const { player, played, element } = await heardPreview(0.3)
  // The focused button is pressed again some 30 times a second.
  for (let press = 0; press < 100; press++) {
    if (press % 2 === 0) player.pause()
    else void player.play('blob:vocal')
    await vi.advanceTimersByTimeAsync(33)
  }

  player.pause()
  await vi.advanceTimersByTimeAsync(300)

  expect(played.heard(HeardAudio.output.currentTime)).toBeLessThan(JUMP)
  expect(element.paused).toBe(true)
  player.dispose()
})

it('a play comes back up at once from the middle of a fade', async () => {
  const { player, played } = await heardPreview(0.3)
  player.pause()
  await vi.advanceTimersByTimeAsync(100)

  void player.play('blob:vocal')
  await vi.advanceTimersByTimeAsync(110)

  expect(played.heard(HeardAudio.output.currentTime)).toBeGreaterThan(0.9)
  player.dispose()
})

it('a second seek waits for the swell after a dip that was late', async () => {
  const { player, played } = await heardPreview(0.3)
  const { output } = HeardAudio
  const at = output.currentTime
  output.stand()
  player.seekToFraction(0.5)
  // Longer than a dip is waited for, so the way back up is planned behind it.
  await vi.advanceTimersByTimeAsync(400)
  output.run()
  await vi.advanceTimersByTimeAsync(20)

  player.seekToFraction(0.25)
  await vi.advanceTimersByTimeAsync(900)

  expect(played.largestJump(at)).toBeLessThan(JUMP)
  expect(player.currentTime).toBe(50)
  player.dispose()
})

it('a pause and leaving are over on an output that stands for good', async () => {
  const { player, element } = await heardPreview(0.3)
  const { output } = HeardAudio
  output.stand()

  player.pause()
  await vi.advanceTimersByTimeAsync(2000)
  expect(element.paused).toBe(true)

  void player.play('blob:vocal')
  await vi.advanceTimersByTimeAsync(400)
  player.dispose()
  await vi.advanceTimersByTimeAsync(2000)
  expect(output.close).toHaveBeenCalledOnce()
  expect(vi.getTimerCount()).toBe(0)
})

it.each<[string, (player: Player) => void]>([
  ['a pause', (player) => player.pause()],
  ['a stop', (player) => player.stop()],
  ['leaving once more', (player) => player.dispose()],
])('%s after leaving neither cuts nor keeps the output', async (_, press) => {
  const { player, played } = await heardPreview(0.3)
  const { output } = HeardAudio
  const at = output.currentTime
  player.dispose()
  await vi.advanceTimersByTimeAsync(50)

  press(player)
  await vi.advanceTimersByTimeAsync(900)

  expect(loudestJump(played, at)).toBeLessThan(JUMP)
  expect(output.close).toHaveBeenCalledOnce()
})

it('a stop does not load a part that failed again', async () => {
  const { player, element } = await heardPreview(0.3)
  element.play.mockRejectedValueOnce(new Error('expired'))
  expect(await settled(player.play('blob:instrumental'))).toBe(false)
  element.src = 'blob:none'

  player.stop()
  await vi.advanceTimersByTimeAsync(900)

  expect(element.src).toBe('blob:none')
  player.dispose()
})

describe('a part that ran out', () => {
  /** As a browser ends a source: paused at its last sample. */
  const ranOut = async (lateBy: number) => {
    const preview = await heardPreview(0.3, lateBy)
    preview.element.paused = true
    preview.element.onended?.()
    return { ...preview, at: HeardAudio.output.currentTime }
  }

  it('leaves its envelope open for an amp that still rings', async () => {
    const { player, played, at } = await ranOut(0)
    await vi.advanceTimersByTimeAsync(1500)

    expect(player.playing).toBe(false)
    for (const later of [0.01, 0.1, 1.4])
      expect(played.heard(at + later)).toBe(1)
    player.dispose()
  })

  it.each([
    ['after a stop', 0, ['a stop'], 100],
    ['after a pause and a scrub', 100, ['a pause', 'a seek'], 100],
    ['under a scrub', 200, ['a seek'], 20],
  ])('%s is left at %f s', async (_name, place, presses, afterMs) => {
    const { player, element } = await heardPreview(0.3)
    for (const name of presses) PRESSES[name].press(player)
    await vi.advanceTimersByTimeAsync(afterMs)

    element.currentTime = element.duration
    element.paused = true
    element.onended?.()
    await vi.advanceTimersByTimeAsync(900)

    expect(player.currentTime).toBe(place)
    player.dispose()
  })

  it.each([
    ['played again', ['a play']],
    ['followed by the other part', ['the other part']],
    ['paused, then played before that has faded', ['a pause', 'a play']],
  ])('%s comes in from silence', async (_name, presses: string[]) => {
    for (const lateBy of [0, BLOCK_SECS, 0.035])
      for (const wait of [5, 60, 1500]) {
        const { player, played, at } = await ranOut(lateBy)
        for (const name of presses) {
          await vi.advanceTimersByTimeAsync(wait)
          PRESSES[name].press(player)
        }
        await vi.advanceTimersByTimeAsync(900)

        const what = `${wait} ms after the end, heard ${lateBy} s late`
        expect(HeardAudio.jumps, what).not.toEqual([])
        expect(loudestJump(played, at), what).toBeLessThan(JUMP)
        expect(player.playing, what).toBe(true)
        expect(played.heard(HeardAudio.output.currentTime), what).toBe(1)
        player.dispose()
        await vi.advanceTimersByTimeAsync(400)
      }
  })
})

it.each([
  ['closeEnvelope', closeEnvelope],
  ['dipEnvelope', dipEnvelope],
])('%s goes on from the level that is heard', (_name, fade) => {
  // In Firefox a cancel takes a running ramp with it: read after that, the
  // level is where the ramp set out from.
  let now = 1
  const played = new PlayedGain(() => now)
  const gain = { gain: played } as unknown as GainNode
  const context = {
    get currentTime() {
      return now
    },
  } as BaseAudioContext
  played.value = 0
  openEnvelope(gain, context, 0.09)
  now = 1.08

  fade(gain, context, 0.1, 0)

  expect(played.level(1.0799)).toBeGreaterThan(0.3)
  expect(played.largestJump(1.05)).toBeLessThan(JUMP)
  expect(played.level(1.3)).toBeLessThan(0.01)
})
