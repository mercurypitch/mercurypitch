// ============================================================
// The full hall: from door to door, and what pushes it along
// ============================================================

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setPracticeScope, setUiMode } from '@/stores/settings-store'
import { BeatMuseum } from './BeatMuseum'
import { doorSounds, setDoorSounds } from './door-sounds'

/** What the browser says to the one question asked of it here. */
let lessMotion = false
let clocks = 0

const onContinue = vi.fn()
const onEnterRoom = vi.fn()

/** A window of this size, with the hall in it. */
function hallIn(width: number, height: number, back = false): void {
  vi.stubGlobal('innerWidth', width)
  vi.stubGlobal('innerHeight', height)
  render(() => (
    <div data-onboarding-flow tabIndex={-1}>
      <BeatMuseum
        voiceIntroDone={() => back}
        onContinue={onContinue}
        onEnterRoom={onEnterRoom}
        onSkip={vi.fn()}
      />
    </div>
  ))
}
const phone = (): void => hallIn(390, 844)
const desk = (): void => hallIn(1920, 1080)

beforeEach(() => {
  vi.useFakeTimers({
    toFake: [
      'setTimeout',
      'clearTimeout',
      'setInterval',
      'clearInterval',
      'requestAnimationFrame',
      'cancelAnimationFrame',
      'performance',
    ],
  })
  lessMotion = false
  clocks = 0
  onContinue.mockClear()
  onEnterRoom.mockClear()
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: lessMotion && query.includes('reduced-motion'),
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }))
  vi.stubGlobal('AudioContext', function () {
    clocks++
    throw new Error('no sound here')
  })
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  setPracticeScope('all')
  setUiMode('advanced')
  setDoorSounds(true)
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  setPracticeScope('all')
  setUiMode('advanced')
  window.localStorage.clear()
})

const stage = (): HTMLElement => screen.getByTestId('museum-stage')
/** How far the hall is pushed to the right, px. */
const pan = (): number =>
  Number.parseFloat(
    (stage().firstElementChild as HTMLElement).style.transform.slice(
      'translate3d('.length,
    ),
  )
const title = (): string =>
  screen.getByRole('heading', { level: 2 }).textContent ?? ''
const arch = (words: string): HTMLElement =>
  screen.getByRole('button', { name: words })
const arches = (): (string | null)[] =>
  [...document.querySelectorAll('[data-museum-bay]')].map((bay) =>
    bay.getAttribute('data-museum-bay'),
  )
const chips = (): (string | null)[] =>
  [...screen.getByRole('group', { name: 'Jump to room' }).children].map(
    (chip) => chip.textContent,
  )
const spoken = (): string =>
  document.querySelector('[aria-live="polite"]')!.textContent!
const key = (name: string): void =>
  void fireEvent.keyDown(document.querySelector('[data-onboarding-flow]')!, {
    key: name,
  })
/** Long enough for the hall to reach any door. */
const land = (): void => void vi.advanceTimersByTime(3_000)

/** jsdom has no PointerEvent, so a mouse's stands in with what a pointer's
 *  has beside it. It also stamps events by the real clock, and this page lives
 *  on another. */
const eventNow = (type: string, at: MouseEventInit): MouseEvent =>
  Object.defineProperties(
    new MouseEvent(type, { bubbles: true, cancelable: true, ...at }),
    {
      pointerId: { value: 7 },
      pointerType: { value: 'touch' },
      isPrimary: { value: true },
      timeStamp: { value: performance.now() },
    },
  )
const finger = (type: string, x: number, y = 300): void =>
  void stage().dispatchEvent(eventNow(type, { clientX: x, clientY: y }))
const press = (on: HTMLElement): void =>
  void on.dispatchEvent(eventNow('click', { detail: 1 }))

/** A swipe over this way, slow enough to have no swing of its own. */
function swipe(from: number, to: number): void {
  finger('pointerdown', from)
  const steps = 8
  for (let step = 1; step <= steps; step++) {
    vi.advanceTimersByTime(16)
    finger('pointermove', from + ((to - from) * step) / steps)
  }
  vi.advanceTimersByTime(120)
  finger('pointerup', to)
}

describe('on a phone', () => {
  it('brings the chip of a door into view with the door', () => {
    // Six chips of 56 px, 60 px apart, in a row that shows 300 px of them.
    const bar = (): Element =>
      screen.getByRole('group', { name: 'Jump to room' })
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
      function (this: Element) {
        if (this.parentElement?.getAttribute('aria-label') !== 'Jump to room')
          return new DOMRect(10, 0, 300, 35)
        const nth = [...this.parentElement.children].indexOf(this)
        const gone = this.parentElement.scrollLeft
        return new DOMRect(10 + 60 * nth - gone, 0, 56, 27)
      },
    )
    phone()
    swipe(300, 120)
    land()
    expect(title()).toContain('Guitar')
    expect(bar().scrollLeft).toBe(5 * 60 + 28 - 150)
  })

  it('pushes the hall along to the door of a chip', () => {
    phone()
    const before = pan()
    fireEvent.click(screen.getByRole('button', { name: 'Ear Lab' }))
    expect(title()).toContain('Ear Lab')
    vi.advanceTimersByTime(64)
    const under = pan()
    expect(under).toBeGreaterThan(before)
    land()
    expect(pan()).toBeGreaterThan(under)
  })

  it('goes with a finger, and stops at a door', () => {
    phone()
    const doors = ['Guitar', 'Karaoke', 'Sing'].map((room) => {
      fireEvent.click(screen.getByRole('button', { name: room }))
      land()
      return pan()
    })
    const [, karaoke, sing] = doors
    swipe(150, 150 + (karaoke - sing) * 0.8)
    land()
    expect(title()).toContain('Karaoke')
    expect(pan()).toBeCloseTo(karaoke, 1)
  })

  it('has no empty wall past its last door', () => {
    phone()
    fireEvent.click(screen.getByRole('button', { name: 'Guitar' }))
    land()
    const guitar = pan()
    swipe(380, 10)
    land()
    expect(title()).toContain('Guitar')
    expect(pan()).toBeCloseTo(guitar, 1)
  })

  it('shows no more than its painting while a finger pulls', () => {
    phone()
    fireEvent.click(screen.getByRole('button', { name: 'Guitar' }))
    land()
    const painting = stage().firstElementChild!.firstElementChild as HTMLElement
    const edge = (Number.parseFloat(painting.style.width) - 390) / 2
    finger('pointerdown', 380)
    for (let x = 360; x >= 0; x -= 20) {
      vi.advanceTimersByTime(16)
      finger('pointermove', x)
    }
    expect(stage()).toHaveAttribute('data-held', 'true')
    expect(-pan()).toBeGreaterThan(0)
    expect(-pan()).toBeLessThanOrEqual(edge)
  })

  it('stands at a door though the phone is turned under a finger', () => {
    const turnTo = (width: number, height: number): void => {
      vi.stubGlobal('innerWidth', width)
      vi.stubGlobal('innerHeight', height)
      window.dispatchEvent(new Event('resize'))
    }
    phone()
    const sing = pan()
    finger('pointerdown', 200)
    for (const x of [210, 230, 260]) {
      vi.advanceTimersByTime(16)
      finger('pointermove', x)
    }
    // All six doors are in sight now, and there is no way between them.
    turnTo(844, 390)
    expect(stage()).toHaveAttribute('data-moves', 'false')
    vi.advanceTimersByTime(120)
    finger('pointerup', 260)
    land()
    turnTo(390, 844)
    land()
    expect(title()).toContain('Sing')
    expect(pan()).toBe(sing)
  })

  it('is simply there for somebody who asks for less motion', () => {
    lessMotion = true
    phone()
    const before = pan()
    key('Home')
    vi.advanceTimersByTime(17)
    const there = pan()
    expect(there).not.toBe(before)
    land()
    expect(pan()).toBe(there)
  })
})

describe('the keyboard', () => {
  const ear = (): HTMLElement => arch('Ear Lab, Chronometer Workshop')

  /** A key on whatever has the focus. Enter is a click without a count. */
  const onFocus = (name: string): void => {
    const focused = document.activeElement!
    if (name === 'Enter') fireEvent.click(focused, { detail: 0 })
    else fireEvent.keyDown(focused, { key: name })
  }

  it('passes the arches in one stop, and leaves the room that was chosen', () => {
    phone()
    fireEvent.click(screen.getByRole('button', { name: 'Drums' }))
    land()
    const stops = [...document.querySelectorAll('[data-museum-bay]')].filter(
      (bay) => (bay as HTMLElement).tabIndex === 0,
    )
    expect(stops).toEqual([arch('Drums, Tracking Room')])
    ;(stops[0] as HTMLElement).focus()
    land()
    expect(title()).toContain('Drums')
  })

  it('goes along with the hall, and opens the door it has come to', () => {
    for (const [room, arrow] of [
      [phone, 'ArrowRight'],
      [desk, 'End'],
    ] as const) {
      room()
      arch('Sing, Vocal Sanctuary').focus()
      onFocus(arrow)
      expect(arch('Guitar, Rehearsal Hall')).toHaveFocus()
      vi.advanceTimersByTime(40)
      onFocus('Enter')
      vi.advanceTimersByTime(400)
      expect(onEnterRoom).toHaveBeenCalledExactlyOnceWith({
        kind: 'page',
        href: '/guitar-night',
      })
      expect(spoken()).toBe('')
      onEnterRoom.mockClear()
      cleanup()
    }
  })

  it('shows where it is, which a press does not', () => {
    phone()
    const root = document.querySelector('[data-museum-onboarding]')
    expect(root).toHaveAttribute('data-by-key', 'true')
    fireEvent.pointerDown(arch('Guitar, Rehearsal Hall'))
    expect(root).toHaveAttribute('data-by-key', 'false')
    onFocus('ArrowLeft')
    expect(root).toHaveAttribute('data-by-key', 'true')
  })

  it('goes on from the arch that a press has brought over', () => {
    phone()
    screen.getByRole('button', { name: 'Drums' }).focus()
    press(arch('Guitar, Rehearsal Hall'))
    land()
    expect(arch('Guitar, Rehearsal Hall')).toHaveFocus()
    onFocus('ArrowLeft')
    expect(arch('Sing, Vocal Sanctuary')).toHaveFocus()
  })

  it('takes the hall along to an arch that is out of sight', () => {
    phone()
    key('Home')
    land()
    const there = pan()
    key('End')
    land()
    ear().focus()
    land()
    expect(title()).toContain('Ear Lab')
    expect(pan()).toBe(there)
    // Its name has been read already.
    expect(spoken()).toBe('')
  })

  it('chooses nothing by going where all six doors are in sight', () => {
    desk()
    ear().focus()
    land()
    expect(title()).toContain('Sing')
  })

  it('has the focus alone: a press brings its door over and no more', () => {
    lessMotion = true
    phone()
    expect(fireEvent.mouseDown(ear())).toBe(false)
    press(ear())
    vi.advanceTimersByTime(300)
    expect(title()).toContain('Ear Lab')
    expect(onEnterRoom).not.toHaveBeenCalled()
  })
})

describe('at a desk', () => {
  it('stands still where all six doors are in sight, and a key still goes on', () => {
    desk()
    expect(stage()).toHaveAttribute('data-moves', 'false')
    key('ArrowLeft')
    land()
    expect(title()).toContain('Karaoke')
    expect(pan()).toBe(0)
  })

  it('opens a room with two quick presses on its door', () => {
    desk()
    const piano = arch('Piano, Afterglow Studio')
    press(piano)
    expect(onEnterRoom).not.toHaveBeenCalled()
    press(piano)
    fireEvent.dblClick(piano)
    vi.advanceTimersByTime(300)
    expect(onEnterRoom).toHaveBeenCalledExactlyOnceWith({
      kind: 'page',
      href: '/piano-night',
    })
  })

  it('lets a drag on the wall be', () => {
    desk()
    swipe(900, 500)
    land()
    expect(title()).toContain('Sing')
  })
})

describe('a press on a door', () => {
  it('opens the one the hall stands at', () => {
    phone()
    press(arch('Sing, Vocal Sanctuary'))
    vi.advanceTimersByTime(300)
    expect(onContinue).toHaveBeenCalledTimes(1)
  })

  it('brings any other one over, and the next press opens it', () => {
    phone()
    const guitar = arch('Guitar, Rehearsal Hall')
    press(guitar)
    land()
    expect(title()).toContain('Guitar')
    expect(onEnterRoom).not.toHaveBeenCalled()
    press(guitar)
    vi.advanceTimersByTime(300)
    expect(onEnterRoom).toHaveBeenCalledWith({
      kind: 'page',
      href: '/guitar-night',
    })
  })

  it('opens no other one with a second press while the hall goes there', () => {
    phone()
    press(arch('Guitar, Rehearsal Hall'))
    vi.advanceTimersByTime(80)
    // By now another door is under the finger.
    finger('pointerdown', 340)
    finger('pointerup', 340)
    const under = arch('Sing, Vocal Sanctuary')
    press(under)
    fireEvent.dblClick(under)
    land()
    expect(title()).toContain('Guitar')
    expect(onContinue).not.toHaveBeenCalled()
    expect(onEnterRoom).not.toHaveBeenCalled()
  })

  it('opens the room, and nothing moves the hall while it does', () => {
    phone()
    const sing = pan()
    press(arch('Sing, Vocal Sanctuary'))
    finger('pointerdown', 150)
    for (const x of [180, 220, 280, 340]) {
      vi.advanceTimersByTime(16)
      finger('pointermove', x)
    }
    finger('pointerup', 340)
    key('Home')
    vi.advanceTimersByTime(100)
    expect(onContinue).not.toHaveBeenCalled()
    expect(title()).toContain('Sing')
    expect(pan()).toBe(sing)
    vi.advanceTimersByTime(100)
    expect(onContinue).toHaveBeenCalledTimes(1)
  })

  it('opens nothing at the end of a swipe', () => {
    phone()
    swipe(200, 190)
    press(arch('Sing, Vocal Sanctuary'))
    vi.advanceTimersByTime(300)
    expect(onContinue).not.toHaveBeenCalled()
    land()
    press(arch('Sing, Vocal Sanctuary'))
    vi.advanceTimersByTime(300)
    expect(onContinue).toHaveBeenCalledTimes(1)
  })
})

describe('the rooms at its foot', () => {
  const studio = (): void =>
    void fireEvent.click(screen.getByRole('button', { name: 'Studio' }))

  it('leave the hall where it stands, and a key goes on from there', () => {
    phone()
    const before = pan()
    studio()
    land()
    expect(title()).toContain('Studio')
    expect(pan()).toBe(before)
    key('ArrowRight')
    expect(title()).toContain('Guitar')
  })

  it('give the word back to the door one stands at', () => {
    phone()
    studio()
    fireEvent.click(arch('Sing, Vocal Sanctuary'))
    expect(title()).toContain('Sing')
    vi.advanceTimersByTime(300)
    expect(onContinue).not.toHaveBeenCalled()
  })

  it('and so does a key that has no further door to go to', () => {
    phone()
    key('End')
    studio()
    expect(title()).toContain('Studio')
    key('End')
    expect(title()).toContain('Guitar')
  })
})

describe('a hidden room', () => {
  it('has no arch, no chip and no stop', () => {
    setPracticeScope('guitar')
    hallIn(390, 844, true)
    expect(arches()).not.toContain('sing')
    expect(chips()).not.toContain('Sing')
    expect(arches()).toHaveLength(chips().length)
    expect(title()).toContain('Guitar')
  })

  it('leaves the room to sing in to somebody who is here for the first time', () => {
    setPracticeScope('guitar')
    phone()
    expect(arches()).toContain('sing')
    expect(title()).toContain('Sing')
  })
})

describe('what one hears of it', () => {
  it('is the door and its place, once the hall has come to rest', () => {
    phone()
    expect(spoken()).toBe('')
    key('Home')
    expect(spoken()).toBe('')
    vi.advanceTimersByTime(400)
    expect(spoken()).toBe('Ear Lab, 1 of 6')
  })

  it('asks for no sound before a press, and for none with the switch off', () => {
    phone()
    vi.advanceTimersByTime(1_000)
    expect(clocks).toBe(0)
    const sounds = screen.getByRole('switch', { name: 'Door sounds' })
    expect(sounds).toHaveAttribute('aria-checked', 'true')
    fireEvent.click(sounds)
    expect(doorSounds()).toBe(false)
    expect(sounds).toHaveAttribute('aria-checked', 'false')
    fireEvent.click(screen.getByRole('button', { name: 'Piano' }))
    land()
    expect(clocks).toBe(0)
  })

  it('has its sound from a press on a door, or from a key', () => {
    phone()
    press(arch('Guitar, Rehearsal Hall'))
    expect(clocks).toBe(1)
    cleanup()
    phone()
    key('Home')
    expect(clocks).toBe(2)
  })

  it('goes on without a word where the browser has no sound to give', () => {
    phone()
    fireEvent.click(screen.getByRole('button', { name: 'Piano' }))
    land()
    expect(clocks).toBeGreaterThan(0)
    expect(title()).toContain('Piano')
  })
})
