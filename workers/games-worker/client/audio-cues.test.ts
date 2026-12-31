import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AudioCues } from '../../party-shared/client/audio-cues'
import { createAudioCues } from '../../party-shared/client/audio-cues'
import { audioContextOf, FakeTv, } from '../../party-shared/src/testing/fake-audio'

type PageDouble = EventTarget & { visibilityState: string }

let tv: FakeTv
let page: PageDouble
let win: EventTarget
let cues: AudioCues
let onChange: ReturnType<typeof vi.fn<() => void>>

/** Long enough for a dead context to be found, replaced and heard again. */
const SOON_MS = 1000
/** Long enough to have tried everything that needs no press. */
const LATER_MS = 5000

beforeEach(() => {
  vi.useFakeTimers()
  tv = new FakeTv()
  page = Object.assign(new EventTarget(), { visibilityState: 'visible' })
  win = Object.assign(new EventTarget(), {
    AudioContext: audioContextOf(tv),
    setTimeout: (fn: () => void, ms: number) => setTimeout(fn, ms),
    clearTimeout: (id: number) => clearTimeout(id),
  })
  vi.stubGlobal('document', page)
  vi.stubGlobal('window', win)
  onChange = vi.fn<() => void>()
  cues = createAudioCues({ onChange })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

async function wait(ms: number): Promise<void> {
  await vi.advanceTimersByTimeAsync(ms)
}

/** A game whose sound works. */
async function play(): Promise<void> {
  cues.unlock()
  await wait(SOON_MS)
  cues.tick()
  await wait(SOON_MS)
  expect(tv.heard).toBe(1)
  expect(tv.contexts).toHaveLength(1)
  tv.heard = 0
}

function hide(): void {
  page.visibilityState = 'hidden'
  page.dispatchEvent(new Event('visibilitychange'))
}

/** The events that one browser or another sends for a page that is back. */
const RETURNS = {
  visibilitychange: () => page.dispatchEvent(new Event('visibilitychange')),
  pageshow: () =>
    win.dispatchEvent(
      Object.assign(new Event('pageshow'), { persisted: true }),
    ),
  focus: () => win.dispatchEvent(new Event('focus')),
}
type Return = keyof typeof RETURNS
const RETURN_NAMES = Object.keys(RETURNS) as Return[]

function comeBack(name: Return = 'visibilitychange'): void {
  page.visibilityState = 'visible'
  RETURNS[name]()
}

describe('a TV that keeps its sound', () => {
  it('plays every cue on one context and leaves no timer behind', async () => {
    await play()
    for (let i = 0; i < 5; i += 1) {
      cues.tick()
      await wait(SOON_MS)
    }
    expect(tv.heard).toBe(5)
    expect(tv.contexts).toHaveLength(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('gives a slow audio device its time to open', async () => {
    tv.openingMs = 900
    cues.tick()
    await wait(LATER_MS)
    expect(tv.contexts).toHaveLength(1)
    expect(tv.heard).toBe(1)
    expect(cues.needsPress()).toBe(false)
  })
})

describe('a TV that comes back from another app', () => {
  it.each(['suspended', 'interrupted'] as const)(
    'goes on with a context that comes back %s',
    async (state) => {
      await play()
      hide()
      tv.context.turn(state)
      comeBack()
      await wait(SOON_MS)
      cues.tick()
      expect(tv.heard).toBe(1)
      expect(tv.contexts).toHaveLength(1)
    },
  )

  it.each(RETURN_NAMES)(
    'replaces a context whose clock stands still, on %s',
    async (name) => {
      await play()
      hide()
      const old = tv.context
      tv.takeSpeakers()
      tv.isDeviceFree = true
      comeBack(name)
      expect(old.state).toBe('running')
      await wait(SOON_MS)
      expect(old.state).toBe('closed')
      expect(tv.contexts).toHaveLength(2)
      cues.tick()
      expect(tv.heard).toBe(1)
    },
  )

  it('is not fooled by a clock that moves without the speakers', async () => {
    await play()
    tv.context.fallSilent()
    hide()
    tv.takeSpeakers()
    tv.isDeviceFree = true
    comeBack()
    await wait(SOON_MS)
    cues.tick()
    expect(tv.heard).toBe(1)
    expect(tv.contexts).toHaveLength(2)
  })

  it('replaces a context that never answers when asked to resume', async () => {
    await play()
    hide()
    tv.context.turn('suspended')
    tv.context.isHeld = true
    comeBack()
    await wait(LATER_MS)
    cues.tick()
    expect(tv.heard).toBe(1)
    expect(tv.contexts).toHaveLength(2)
    expect(cues.needsPress()).toBe(false)
  })

  it('replaces a closed context at once', async () => {
    await play()
    hide()
    tv.context.turn('closed')
    comeBack()
    cues.tick()
    expect(tv.heard).toBe(1)
    expect(tv.contexts).toHaveLength(2)
  })

  it('leaves the speakers to the app that covers the page', async () => {
    await play()
    hide()
    tv.context.turn('interrupted')
    await wait(SOON_MS)
    cues.tick()
    cues.cheer('fire')
    await wait(LATER_MS)
    expect(tv.context.resumes).toBe(1)
    expect(tv.contexts).toHaveLength(1)
    expect(cues.needsPress()).toBe(false)
  })

  it('starts the first press from a new context, however well the old one looks', async () => {
    await play()
    hide()
    comeBack()
    await wait(SOON_MS)
    expect(tv.contexts).toHaveLength(1)
    // A press brings several events; one new context is enough for them all.
    cues.unlock()
    cues.unlock()
    cues.tick()
    await wait(SOON_MS)
    cues.unlock()
    await wait(SOON_MS)
    expect(tv.contexts).toHaveLength(2)
    expect(tv.heard).toBe(1)
  })

  it('schedules cheers by the clock of the new context', async () => {
    await play()
    await wait(60_000)
    cues.cheer('fire')
    tv.context.turn('closed')
    cues.cheer('fire')
    expect(tv.contexts).toHaveLength(2)
    expect(Math.max(...tv.context.sounds)).toBeLessThan(2)
  })
})

describe('sound that fails without a return', () => {
  it('loses one cue to a dead audio device, and plays the next', async () => {
    await play()
    tv.takeSpeakers()
    tv.isDeviceFree = true
    cues.tick()
    await wait(SOON_MS)
    expect(tv.heard).toBe(0)
    cues.tick()
    expect(tv.heard).toBe(1)
  })

  it('finds a dead audio device with a press as well', async () => {
    await play()
    tv.takeSpeakers()
    tv.isDeviceFree = true
    cues.unlock()
    await wait(SOON_MS)
    cues.tick()
    expect(tv.heard).toBe(1)
  })

  it('keeps the game going when a cue throws', async () => {
    await play()
    tv.context.createOscillator = () => {
      throw new Error('AudioContext is closed')
    }
    expect(() => {
      cues.tick()
      cues.cheer('fire')
      cues.cheer('nonsense')
    }).not.toThrow()
  })

  it('stays silent without Web Audio, and asks nobody to press', async () => {
    vi.stubGlobal('window', Object.assign(win, { AudioContext: undefined }))
    cues.unlock()
    cues.tick()
    await wait(LATER_MS)
    expect(cues.needsPress()).toBe(false)
    expect(cues.isLocked()).toBe(false)
  })
})

describe('sound that needs a press', () => {
  it('says so after a return, and has it back with the press', async () => {
    tv.isAutoplayOn = false
    tv.press(() => cues.unlock())
    await wait(SOON_MS)
    hide()
    tv.takeSpeakers()
    tv.isDeviceFree = true
    comeBack()
    await wait(LATER_MS)
    expect(cues.needsPress()).toBe(true)
    expect(cues.isLocked()).toBe(true)
    expect(onChange).toHaveBeenCalledTimes(1)

    tv.press(() => cues.unlock())
    expect(cues.needsPress()).toBe(false)
    expect(onChange).toHaveBeenCalledTimes(2)
    cues.tick()
    await wait(LATER_MS)
    expect(tv.heard).toBe(1)
    expect(cues.needsPress()).toBe(false)
  })

  it('says so when a game starts on a page nobody has pressed', async () => {
    tv.isAutoplayOn = false
    cues.startChime()
    await wait(LATER_MS)
    expect(cues.needsPress()).toBe(true)
    // Nothing more to try without a press.
    expect(tv.contexts).toHaveLength(1)
    expect(vi.getTimerCount()).toBe(0)

    // What couldn't be heard doesn't all come out with the press.
    cues.startChime()
    cues.buzzer()
    tv.press(() => cues.unlock())
    expect(tv.context.sounds).toHaveLength(0)
    cues.tick()
    expect(tv.heard).toBe(1)
  })

  it('stops trying while another app holds on, and finds the sound later', async () => {
    await play()
    hide()
    tv.takeSpeakers()
    comeBack()
    await wait(LATER_MS)
    expect(cues.needsPress()).toBe(true)
    const tried = tv.contexts.length
    expect(tried).toBeLessThanOrEqual(3)
    expect(vi.getTimerCount()).toBe(0)

    tv.isDeviceFree = true
    await wait(LATER_MS)
    cues.tick()
    await wait(SOON_MS)
    expect(tv.heard).toBe(1)
    expect(cues.needsPress()).toBe(false)
    expect(tv.contexts).toHaveLength(tried + 1)
  })
})

describe('sound turned off and on', () => {
  it('starts from a new context, whatever was wrong with the old one', async () => {
    await play()
    cues.setMuted(true)
    cues.setMuted(false)
    cues.tick()
    expect(tv.contexts).toHaveLength(2)
    expect(tv.heard).toBe(1)
  })

  it('asks for nothing and tries nothing while it is off', async () => {
    await play()
    cues.setMuted(true)
    hide()
    tv.takeSpeakers()
    comeBack()
    cues.tick()
    cues.unlock()
    await wait(LATER_MS)
    expect(tv.contexts).toHaveLength(1)
    expect(tv.heard).toBe(0)
    expect(cues.needsPress()).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('no longer asks for a press once it is off', async () => {
    tv.isAutoplayOn = false
    cues.tick()
    await wait(LATER_MS)
    expect(cues.needsPress()).toBe(true)
    cues.setMuted(true)
    expect(cues.needsPress()).toBe(false)
    expect(onChange).toHaveBeenCalledTimes(2)
  })
})
