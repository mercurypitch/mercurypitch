import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { KEY } from '../../party-shared/client/tv-device'
import { audioContextOf, FakeTv, } from '../../party-shared/src/testing/fake-audio'
import { copyForLocale } from '../src/i18n'
import type { PublicRoomState } from '../src/protocol'
import type { TvSound } from './tv-sound'

class FakeElement extends EventTarget {
  hidden = false
  className = ''
  textContent = ''
  innerHTML = ''
  paused = true
  readonly attributes: Record<string, string | undefined> = {}
  getAttribute(name: string): string | null {
    return this.attributes[name] ?? null
  }
  setAttribute(name: string, value: string): void {
    this.attributes[name] = value
  }
  removeAttribute(name: string): void {
    this.attributes[name] = undefined
  }
  play(): Promise<void> {
    this.paused = false
    return Promise.resolve()
  }
  pause(): void {
    this.paused = true
  }
  load(): void {}
  closest(): FakeElement {
    return this
  }
}

const COPY = copyForLocale('hr')
/** Long enough to have tried everything that needs no press. */
const LATER_MS = 5000

let tv: FakeTv
let elements: Record<string, FakeElement>
let page: EventTarget & { visibilityState: string }
let holdScreen: ReturnType<typeof vi.fn<() => Promise<void>>>
let room: PublicRoomState | null
let sound: TvSound

const button = (): FakeElement => elements['btn-mute'] as FakeElement
const label = (): FakeElement => elements['btn-mute-label'] as FakeElement
const clip = (): FakeElement => elements['keepawake'] as FakeElement

function press(keyCode: number, repeat = false): boolean {
  let isForSound = false
  tv.press(() => {
    isForSound = sound.takeKey({ keyCode, repeat } as KeyboardEvent)
  })
  return isForSound
}

/** A click where the pointer rests: on the main button, or beside it. True
 * when the main button's click went to the sound. */
function click(action: 'ok' | null): boolean {
  const target = new FakeElement()
  if (action !== null) target.setAttribute('data-action', action)
  tv.press(() => {
    for (const name of ['pointerdown', 'mousedown']) {
      const event = new Event(name)
      Object.defineProperty(event, 'target', { value: target })
      page.dispatchEvent(event)
    }
  })
  const isForSound = action === 'ok' && sound.takeClick()
  window.dispatchEvent(new Event('click'))
  return isForSound
}

function show(state: 'hidden' | 'visible'): void {
  page.visibilityState = state
  page.dispatchEvent(new Event('visibilitychange'))
}

beforeEach(async () => {
  vi.useFakeTimers()
  vi.resetModules()
  tv = new FakeTv()
  tv.isAutoplayOn = false
  elements = {
    'btn-mute': new FakeElement(),
    'btn-mute-icon': new FakeElement(),
    'btn-mute-label': new FakeElement(),
    keepawake: new FakeElement(),
    controls: new FakeElement(),
  }
  page = Object.assign(new EventTarget(), {
    visibilityState: 'visible',
    getElementById: (id: string) => elements[id] ?? null,
    createElement: () => new FakeElement(),
  })
  holdScreen = vi.fn(() => Promise.resolve())
  vi.stubGlobal('document', page)
  vi.stubGlobal('Element', FakeElement)
  vi.stubGlobal('navigator', { wakeLock: { request: holdScreen } })
  vi.stubGlobal(
    'window',
    Object.assign(new EventTarget(), {
      AudioContext: audioContextOf(tv),
      setTimeout: (fn: () => void, ms: number) => setTimeout(fn, ms),
      clearTimeout: (id: number) => clearTimeout(id),
    }),
  )
  room = {
    phase: 'playing',
    gameId: 'debate',
    quiz: null,
    debate: { phase: 'voting' },
  } as unknown as PublicRoomState
  const { createTvSound } = await import('./tv-sound')
  sound = createTvSound({
    getRoom: () => room,
    getCopy: () => COPY,
    onQuestionRead: vi.fn(),
  })
  sound.listen()
  sound.renderButton()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

/** A vote is on, and its cue found the sound locked. */
async function askForPress(): Promise<void> {
  sound.playPhase(room as PublicRoomState)
  await vi.advanceTimersByTimeAsync(LATER_MS)
  expect(label().textContent).toBe(COPY.pressForSound)
}

describe('the sound button of the TV', () => {
  it('says that the sound needs OK, and says no more once it has it', async () => {
    expect(label().hidden).toBe(true)
    await askForPress()
    expect(label().hidden).toBe(false)
    expect(button().className).toContain('is-asking')
    expect(button().getAttribute('aria-label')).toBe(COPY.pressForSound)
    expect(elements['controls']?.className).toBe('controls is-asking')

    // That OK is for the sound. The next one closes the vote.
    expect(press(KEY.ok)).toBe(true)
    expect(label().hidden).toBe(true)
    expect(button().className).not.toContain('is-asking')
    expect(elements['controls']?.className).toBe('controls')
    expect(press(KEY.ok)).toBe(false)
    sound.playTick(4)
    expect(tv.heard).toBe(1)
  })

  it('keeps the whole of a long OK for the sound', async () => {
    await askForPress()
    expect(press(KEY.ok)).toBe(true)
    expect(press(KEY.ok, true)).toBe(true)
    expect(press(KEY.ok, true)).toBe(true)
    expect(press(KEY.ok)).toBe(false)
    expect(press(KEY.ok, true)).toBe(false)
  })

  it('goes on with the game when an OK didn’t bring the sound back', async () => {
    await askForPress()
    tv.takeSpeakers()
    expect(press(KEY.ok)).toBe(true)
    await vi.advanceTimersByTimeAsync(LATER_MS)
    // The next OK is the game's, so the button doesn't ask for it any more.
    expect(label().textContent).toBe(COPY.noSound)
    expect(button().getAttribute('aria-label')).toBe(COPY.noSound)
    expect(elements['controls']?.className).toBe('controls')
    expect(press(KEY.ok)).toBe(false)
    await vi.advanceTimersByTimeAsync(LATER_MS)
    expect(click('ok')).toBe(false)

    // The speakers are free again, and that same press had them.
    await vi.advanceTimersByTimeAsync(LATER_MS)
    tv.isDeviceFree = true
    expect(press(KEY.ok)).toBe(false)
    await vi.advanceTimersByTimeAsync(LATER_MS)
    expect(label().hidden).toBe(true)
  })

  it('asks for an OK of its own again after the next return', async () => {
    await askForPress()
    tv.takeSpeakers()
    press(KEY.ok)
    await vi.advanceTimersByTimeAsync(LATER_MS)
    expect(press(KEY.ok)).toBe(false)
    await vi.advanceTimersByTimeAsync(LATER_MS)
    show('hidden')
    show('visible')
    await vi.advanceTimersByTimeAsync(LATER_MS)
    expect(press(KEY.ok)).toBe(true)
  })

  it('takes a click on the main button too, once', async () => {
    await askForPress()
    expect(click('ok')).toBe(true)
    expect(label().hidden).toBe(true)
    sound.playTick(4)
    expect(tv.heard).toBe(1)
    expect(click('ok')).toBe(false)
  })

  it('leaves the main button its click after a press beside it', async () => {
    await askForPress()
    click(null)
    expect(label().hidden).toBe(true)
    expect(click('ok')).toBe(false)
  })

  it('has its sound back with any other key, which keeps its meaning', async () => {
    await askForPress()
    expect(press(KEY.right)).toBe(false)
    expect(label().hidden).toBe(true)
    sound.playTick(4)
    expect(tv.heard).toBe(1)
  })

  it('brings the sound back when it is clicked, and mutes with the next click', async () => {
    await askForPress()
    tv.press(() => sound.toggle())
    sound.playTick(4)
    expect(tv.heard).toBe(1)
    expect(button().getAttribute('aria-label')).toBe(COPY.unmuteAudio)

    await vi.advanceTimersByTimeAsync(LATER_MS)
    tv.press(() => sound.toggle())
    expect(button().getAttribute('aria-label')).toBe(COPY.muteAudio)
    sound.playTick(4)
    expect(tv.heard).toBe(1)
  })

  it('asks for nothing where no game is on the stage', async () => {
    await askForPress()
    room = null
    sound.stopVoice()
    expect(label().hidden).toBe(true)
    expect(press(KEY.ok)).toBe(false)
  })
})

describe('the clip that keeps the screen on', () => {
  it('leaves the decoder to the app in front, and starts over after it', () => {
    press(KEY.ok)
    sound.start()
    expect(clip().paused).toBe(false)
    expect(holdScreen).toHaveBeenCalledTimes(1)

    show('hidden')
    expect(clip().getAttribute('src')).toBeNull()
    show('visible')
    expect(clip().getAttribute('src')).toContain('keepawake.mp4')
    expect(clip().paused).toBe(false)
    expect(holdScreen).toHaveBeenCalledTimes(2)
  })

  it('stays off until the game has asked for it', () => {
    show('hidden')
    show('visible')
    expect(clip().getAttribute('src')).toBeNull()
    expect(holdScreen).not.toHaveBeenCalled()
  })
})
