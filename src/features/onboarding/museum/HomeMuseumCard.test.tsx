// ============================================================
// Home's Room Hall: one door at a time, and what opens it
// ============================================================

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { haptics } from '@/lib/haptics'
import { flowOpen, resetOnboarding } from '@/stores/onboarding-store'
import { setPracticeScope, setUiMode } from '@/stores/settings-store'
import { activeTab, setActiveTab } from '@/stores/ui-store'
import { doorSounds, setDoorSounds } from './door-sounds'
import { HALL_DOORS, HALL_PICTURE } from './hall-view'
import { HomeMuseumCard } from './HomeMuseumCard'

const WIDTH = 358
const HEIGHT = 349
/** A card on a desk: wide enough for the two arrows. */
const DESK = 888
/** How wide the card is. */
let wide = WIDTH
/** What the browser says to the one question asked of it here. */
let lessMotion = false
/** How many clocks for sound were asked of it. */
let clocks = 0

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
  wide = WIDTH
  vi.stubGlobal('AudioContext', function () {
    clocks++
    throw new Error('no sound here')
  })
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: lessMotion && query.includes('reduced-motion'),
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }))
  // The page here has no canvas, no sizes and no pictures.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  vi.stubGlobal('fetch', () => Promise.reject(new Error('no pictures')))
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(
    () => wide,
  )
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(HEIGHT)
  setActiveTab('home')
  setPracticeScope('all')
  setUiMode('advanced')
  setDoorSounds(true)
  resetOnboarding()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  setPracticeScope('all')
  setUiMode('advanced')
  resetOnboarding()
  window.localStorage.clear()
})

const card = (): HTMLElement =>
  document.querySelector('[data-home-museum-card]')!
const stage = (): HTMLElement => screen.getByTestId('room-hall-stage')
const inTheMiddle = (): string | null => card().getAttribute('data-room')
const name = (words: string | RegExp): HTMLElement =>
  screen.getByRole('button', { name: words })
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
/** A press with a finger or a mouse on this point of the card. */
const press = (on: Element, x = WIDTH / 2, y = 140): void =>
  void on.dispatchEvent(
    eventNow('click', { detail: 1, clientX: x, clientY: y }),
  )
/** A door stands this far beside the one in the middle, about. */
const BESIDE = 112
/** One notch of a mouse wheel over the hall. */
const turnWheel = (notches: number): void =>
  void fireEvent.wheel(stage(), { deltaY: 120 * notches })
/** A finger that goes this far over the hall. */
const swipe = (by: number): void => {
  const send = (type: string, x: number): void => {
    vi.advanceTimersByTime(16)
    stage().dispatchEvent(eventNow(type, { clientX: x, clientY: 140 }))
  }
  send('pointerdown', WIDTH / 2)
  for (let k = 1; k <= 8; k++) send('pointermove', WIDTH / 2 + (by * k) / 8)
  vi.advanceTimersByTime(120)
  send('pointerup', WIDTH / 2 + by)
}

/** What a press on a page's room does: it goes to another document. */
const watchLeaving = (): { href: string } => {
  const location = {
    href: '',
    assign: (to: string) => void (location.href = to),
  }
  vi.stubGlobal('location', location)
  return location
}

describe('the door in the middle', () => {
  it('is Sing at first, and its room is the one named there', () => {
    render(() => <HomeMuseumCard />)
    expect(inTheMiddle()).toBe('sing')
    const current = name('Sing, 5 of 6')
    expect(current).toHaveAttribute('aria-current', 'true')
    expect(current).toHaveAttribute('tabindex', '0')
    expect(Number(current.style.opacity)).toBe(1)
    expect(name('Guitar, 6 of 6')).toHaveAttribute('tabindex', '-1')
  })

  it('opens with a press on it, once one has seen the way in', () => {
    render(() => <HomeMuseumCard />)
    press(stage())
    expect(card()).toHaveAttribute('data-opening', 'true')
    expect(activeTab()).toBe('home')
    vi.advanceTimersByTime(250)
    expect(activeTab()).toBe('singing')
  })

  it('opens with a press on its name too', () => {
    render(() => <HomeMuseumCard />)
    press(name('Sing, 5 of 6'))
    vi.advanceTimersByTime(250)
    expect(activeTab()).toBe('singing')
  })

  it('opens at once for somebody who asks for less motion', () => {
    lessMotion = true
    render(() => <HomeMuseumCard />)
    press(stage())
    expect(activeTab()).toBe('singing')
  })

  it('opens one room, however often it is pressed', () => {
    const location = watchLeaving()
    render(() => <HomeMuseumCard />)
    fireEvent.click(name('Guitar, 6 of 6'))
    expect(location.href).toBe('/guitar-night')
    location.href = ''
    press(stage())
    fireEvent.click(name('Piano, 2 of 6'))
    expect(location.href).toBe('')
  })

  it('stays in the middle while its page comes, whatever is done to the hall', () => {
    watchLeaving()
    render(() => <HomeMuseumCard />)
    fireEvent.click(name('Guitar, 6 of 6'))
    land()
    press(stage(), WIDTH / 2 - BESIDE)
    swipe(BESIDE)
    turnWheel(-1)
    fireEvent.keyDown(name('Guitar, 6 of 6'), { key: 'ArrowLeft' })
    land()
    expect(inTheMiddle()).toBe('guitar')
  })
})

describe('the door beside it', () => {
  it('comes to the middle with a press and opens with the next one', () => {
    const location = watchLeaving()
    render(() => <HomeMuseumCard />)
    press(stage(), WIDTH / 2 + BESIDE)
    expect(location.href).toBe('')
    land()
    expect(inTheMiddle()).toBe('guitar')
    expect(name('Guitar, 6 of 6')).toHaveFocus()
    press(stage())
    expect(location.href).toBe('/guitar-night')
  })

  it('comes as well with two presses in a row, and opens with neither', () => {
    const location = watchLeaving()
    render(() => <HomeMuseumCard />)
    press(stage(), WIDTH / 2 + BESIDE)
    vi.advanceTimersByTime(60)
    swipe(0)
    press(stage(), WIDTH / 2 + BESIDE)
    land()
    expect(inTheMiddle()).toBe('guitar')
    expect(location.href).toBe('')
  })

  it('has no focus yet as it is pressed, which would bring it over already', () => {
    render(() => <HomeMuseumCard />)
    expect(fireEvent.mouseDown(name('Karaoke, 4 of 6'))).toBe(false)
  })

  it('comes with less motion just the same, and doesn’t open by it', () => {
    lessMotion = true
    render(() => <HomeMuseumCard />)
    press(name('Karaoke, 4 of 6'))
    expect(inTheMiddle()).toBe('karaoke')
    expect(card()).toHaveAttribute('data-opening', 'false')
  })

  it('is no door in the sky or on the floor', () => {
    render(() => <HomeMuseumCard />)
    press(stage(), WIDTH / 2 + BESIDE, 6)
    press(stage(), WIDTH / 2, 340)
    land()
    expect(inTheMiddle()).toBe('sing')
    expect(card()).toHaveAttribute('data-opening', 'false')
  })
})

describe('the keys', () => {
  it('go from door to door and to both ends, and the focus goes along', () => {
    render(() => <HomeMuseumCard />)
    name('Sing, 5 of 6').focus()
    const steps: [string, string, string][] = [
      ['ArrowLeft', 'karaoke', 'Karaoke, 4 of 6'],
      ['Home', 'ear', 'Ear Lab, 1 of 6'],
      ['ArrowLeft', 'ear', 'Ear Lab, 1 of 6'],
      ['ArrowRight', 'piano', 'Piano, 2 of 6'],
      ['End', 'guitar', 'Guitar, 6 of 6'],
      ['ArrowRight', 'guitar', 'Guitar, 6 of 6'],
    ]
    for (const [key, room, words] of steps) {
      fireEvent.keyDown(document.activeElement!, { key })
      expect([key, inTheMiddle()]).toEqual([key, room])
      expect(name(words)).toHaveFocus()
      expect(name(words)).toHaveAttribute('tabindex', '0')
    }
  })

  it('open the room whose name has the focus, without waiting for the hall', () => {
    const location = watchLeaving()
    render(() => <HomeMuseumCard />)
    name('Sing, 5 of 6').focus()
    fireEvent.keyDown(document.activeElement!, { key: 'Home' })
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' })
    // A key's click has no count.
    fireEvent.click(document.activeElement!, { detail: 0 })
    expect(location.href).toBe('/piano-night')
  })

  it('open the door in the middle, though a wheel has brought it there', () => {
    render(() => <HomeMuseumCard />)
    press(stage(), WIDTH / 2 + BESIDE)
    land()
    expect(name('Guitar, 6 of 6')).toHaveFocus()
    turnWheel(-1)
    land()
    expect(inTheMiddle()).toBe('sing')
    expect(name('Sing, 5 of 6')).toHaveFocus()
  })

  it('show where the focus is, which a press does not', () => {
    render(() => <HomeMuseumCard />)
    const ring = (): string | null => card().getAttribute('data-by-key')
    expect(ring()).toBe('true')
    swipe(BESIDE)
    land()
    expect(ring()).toBe('false')
    for (const more of [{ key: 'Control', ctrlKey: true }, { key: 'Tab' }]) {
      fireEvent.keyDown(document.body, more)
      expect(ring()).toBe(more.key === 'Tab' ? 'true' : 'false')
    }
  })

  it('are not taken from whatever else has the focus', () => {
    render(() => <HomeMuseumCard />)
    const sounds = screen.getByRole('switch', { name: 'Door sounds' })
    sounds.focus()
    turnWheel(-1)
    land()
    expect(inTheMiddle()).toBe('karaoke')
    expect(sounds).toHaveFocus()
  })

  it('leave every other key to the page', () => {
    render(() => <HomeMuseumCard />)
    for (const more of [{ key: 'PageDown' }, { key: 'End', ctrlKey: true }]) {
      const passes = fireEvent.keyDown(name('Sing, 5 of 6'), more)
      expect(passes).toBe(true)
    }
    expect(inTheMiddle()).toBe('sing')
  })
})

describe('what a reader says', () => {
  const said = (): string => card().querySelector('[aria-live]')!.textContent!

  it('is the door and its place, once the hall has come to rest', () => {
    wide = DESK
    render(() => <HomeMuseumCard />)
    expect(said()).toBe('')
    fireEvent.click(name('Room to the left'))
    fireEvent.click(name('Room to the left'))
    expect(said()).toBe('')
    land()
    expect(said()).toBe('Drums, 3 of 6')
  })

  it('is said again when the hall comes back to a door', () => {
    render(() => <HomeMuseumCard />)
    const words: string[] = []
    for (const notches of [-1, 1, -1]) {
      turnWheel(notches)
      words.push(said())
      land()
      words.push(said())
    }
    const karaoke = 'Karaoke, 4 of 6'
    expect(words).toEqual(['', karaoke, '', 'Sing, 5 of 6', '', karaoke])
  })

  it('is said once: a name in focus is read already', () => {
    render(() => <HomeMuseumCard />)
    name('Sing, 5 of 6').focus()
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowLeft' })
    land()
    expect(said()).toBe('')
  })

  it('brings over the door whose name it goes to', () => {
    render(() => <HomeMuseumCard />)
    name('Piano, 2 of 6').focus()
    land()
    expect(inTheMiddle()).toBe('piano')
    expect(said()).toBe('')
  })
})

describe('the two arrows', () => {
  it('are only there where the card has room for them', () => {
    wide = 739
    render(() => <HomeMuseumCard />)
    expect(screen.queryByRole('button', { name: /^Room to the/ })).toBeNull()
  })

  it('move nothing while a page opens', () => {
    watchLeaving()
    wide = DESK
    render(() => <HomeMuseumCard />)
    fireEvent.click(name('Guitar, 6 of 6'))
    land()
    fireEvent.click(name('Room to the left'))
    expect(inTheMiddle()).toBe('guitar')
  })

  it('stop at the ends', () => {
    wide = DESK
    render(() => <HomeMuseumCard />)
    const right = name('Room to the right')
    expect(right).toBeEnabled()
    fireEvent.click(right)
    land()
    expect(inTheMiddle()).toBe('guitar')
    expect(right).toBeDisabled()
  })
})

describe('what comes with a door', () => {
  it('is no sound before a press, and one from the first press on', () => {
    render(() => <HomeMuseumCard />)
    turnWheel(-1)
    land()
    expect(clocks).toBe(0)
    press(stage(), WIDTH / 2 + BESIDE)
    expect(clocks).toBe(1)
  })

  it('is a sound for a press on an arrow too', () => {
    wide = DESK
    render(() => <HomeMuseumCard />)
    fireEvent.click(name('Room to the left'))
    expect(clocks).toBe(1)
  })

  it('is one tick in the hand, and none with the switch off', () => {
    const tick = vi.spyOn(haptics, 'tapLight').mockImplementation(() => {})
    render(() => <HomeMuseumCard />)
    press(stage(), WIDTH / 2 + BESIDE)
    land()
    expect(tick).toHaveBeenCalledTimes(1)
    setDoorSounds(false)
    press(stage(), WIDTH / 2 - BESIDE)
    land()
    expect(inTheMiddle()).toBe('sing')
    expect(tick).toHaveBeenCalledTimes(1)
  })

  it('is no tick that the browser would refuse before the first press', () => {
    const tick = vi.spyOn(haptics, 'tapLight').mockImplementation(() => {})
    vi.stubGlobal(
      'navigator',
      Object.create(navigator, {
        userActivation: { value: { hasBeenActive: false } },
      }),
    )
    render(() => <HomeMuseumCard />)
    turnWheel(-1)
    land()
    expect(inTheMiddle()).toBe('karaoke')
    expect(tick).not.toHaveBeenCalled()
  })
})

describe('the painting', () => {
  /** The plain canvas, with what was drawn on it. */
  let canvas: HTMLCanvasElement | undefined
  const drawImage = vi.fn()
  const setTransform = vi.fn()
  let asked: string[] = []
  let resized = (): void => undefined

  beforeEach(() => {
    canvas = undefined
    asked = []
    drawImage.mockClear()
    setTransform.mockClear()
    const context = { drawImage, setTransform, clearRect: vi.fn() }
    const keep = (one: HTMLCanvasElement): void => void (canvas = one)
    vi.mocked(HTMLCanvasElement.prototype.getContext).mockImplementation(
      function (this: HTMLCanvasElement, kind: string) {
        // The sky has a canvas of its own, and none of this is about it.
        if (kind !== '2d' || this.className !== '') return null
        keep(this)
        return context as unknown as CanvasRenderingContext2D
      } as HTMLCanvasElement['getContext'],
    )
    vi.stubGlobal('fetch', (from: string) => {
      asked.push(from)
      return Promise.resolve({ ok: true, blob: () => Promise.resolve({}) })
    })
    vi.stubGlobal('createImageBitmap', () =>
      Promise.resolve({ close: vi.fn() }),
    )
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(tell: () => void) {
          resized = tell
        }
        observe(): void {}
        disconnect(): void {}
      },
    )
  })

  /** Where a door's middle is painted, and how wide the canvas is, both by
   *  the width of the card. */
  const painted = (door: number): { at: number; canvas: number } => {
    const [scale, , , , right] = setTransform.mock.lastCall as number[]
    const x = (HALL_DOORS[door].centerX - HALL_PICTURE.x) * scale + right
    return { at: x / canvas!.width, canvas: canvas!.width / wide }
  }

  it('has the door in its middle at every stop and every size', async () => {
    render(() => <HomeMuseumCard />)
    expect(card()).toHaveAttribute('data-drawn', 'false')
    await vi.advanceTimersByTimeAsync(50)
    expect(card()).toHaveAttribute('data-drawn', 'true')
    expect(drawImage).toHaveBeenCalled()
    expect(painted(4).at).toBeCloseTo(0.5, 2)
    const { canvas: sharp } = painted(4)
    expect(sharp).toBeGreaterThanOrEqual(1)

    press(stage(), WIDTH / 2 + BESIDE)
    land()
    expect(painted(5).at).toBeCloseTo(0.5, 2)
    wide = 480
    resized()
    land()
    expect(painted(5)).toEqual({ at: expect.closeTo(0.5, 2), canvas: sharp })
  })

  it('is there at once at a new size, which has emptied its canvas', async () => {
    render(() => <HomeMuseumCard />)
    await vi.advanceTimersByTimeAsync(50)
    land()
    drawImage.mockClear()
    wide = 480
    resized()
    expect(drawImage).toHaveBeenCalledTimes(1)
  })

  it('turns from day into night as soon as the other one is there', async () => {
    render(() => <HomeMuseumCard />)
    await vi.advanceTimersByTimeAsync(50)
    expect(asked).toHaveLength(1)
    const before = card().getAttribute('data-atmosphere')
    fireEvent.click(name(/^Switch hall sky/))
    expect(card()).toHaveAttribute('data-atmosphere', before!)
    await vi.advanceTimersByTimeAsync(50)
    expect(asked).toHaveLength(2)
    expect(card()).not.toHaveAttribute('data-atmosphere', before!)
  })

  it('and everything else is gone when one leaves Home', async () => {
    const heard = vi.spyOn(window, 'addEventListener')
    const unheard = vi.spyOn(window, 'removeEventListener')
    const { unmount } = render(() => <HomeMuseumCard />)
    await vi.advanceTimersByTimeAsync(50)
    const host = canvas!.parentElement!
    press(stage(), WIDTH / 2 + BESIDE)
    vi.advanceTimersByTime(60)
    expect(vi.getTimerCount()).toBeGreaterThan(0)
    unmount()
    expect(host.childElementCount).toBe(0)
    expect(vi.getTimerCount()).toBe(0)
    const listeners = heard.mock.calls.map(([kind, tell]) => ({ kind, tell }))
    expect(listeners.map(({ kind }) => kind)).toContain('keydown')
    for (const { kind, tell } of listeners) {
      expect(
        unheard.mock.calls.some(
          ([gone, told]) => gone === kind && told === tell,
        ),
        kind,
      ).toBe(true)
    }
  })

  it('opens no room after one has left', () => {
    const { unmount } = render(() => <HomeMuseumCard />)
    press(stage())
    unmount()
    setActiveTab('studio-night')
    vi.advanceTimersByTime(1_000)
    expect(activeTab()).toBe('studio-night')
  })
})

describe('a room that somebody has hidden', () => {
  it('is no stop: the hall counts five, and opens beside it', () => {
    setPracticeScope('guitar')
    render(() => <HomeMuseumCard />)
    expect(screen.queryByRole('button', { name: /^Sing,/ })).toBeNull()
    expect(inTheMiddle()).toBe('guitar')
    expect(name('Guitar, 5 of 5')).toHaveAttribute('aria-current', 'true')
    name('Guitar, 5 of 5').focus()
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowLeft' })
    land()
    expect(inTheMiddle()).toBe('karaoke')
  })

  it('leaves the hall where it stands when it goes', () => {
    render(() => <HomeMuseumCard />)
    press(stage(), WIDTH / 2 + BESIDE)
    land()
    setPracticeScope('guitar')
    land()
    expect(inTheMiddle()).toBe('guitar')
    expect(name('Guitar, 5 of 5')).toHaveAttribute('aria-current', 'true')
    setPracticeScope('all')
    land()
    expect(inTheMiddle()).toBe('guitar')
  })
})

describe('the rest of the card', () => {
  it('turns day into night once it has waited long enough for the stone', () => {
    render(() => <HomeMuseumCard />)
    const before = card().getAttribute('data-atmosphere')
    const other = before === 'night' ? 'day' : 'night'
    fireEvent.click(
      name(
        before === 'night'
          ? 'Switch hall sky to daylight'
          : 'Switch hall sky to starry night',
      ),
    )
    expect(card()).toHaveAttribute('data-atmosphere', before!)
    vi.advanceTimersByTime(4_100)
    expect(card()).toHaveAttribute('data-atmosphere', other)
  })

  it('opens the full hall', () => {
    render(() => <HomeMuseumCard />)
    fireEvent.click(name('Open full-screen room hall'))
    expect(flowOpen()).toBe(true)
  })

  it('opens the three rooms at its foot with one press each', () => {
    render(() => <HomeMuseumCard />)
    fireEvent.click(name('Studio'))
    expect(activeTab()).toBe('studio-night')
  })

  it('has a switch for the sounds of the doors', () => {
    render(() => <HomeMuseumCard />)
    const sounds = screen.getByRole('switch', { name: 'Door sounds' })
    expect(sounds).toBeChecked()
    fireEvent.click(sounds)
    expect(sounds).not.toBeChecked()
    expect(doorSounds()).toBe(false)
  })

  it('comes back from a page that never came', () => {
    watchLeaving()
    render(() => <HomeMuseumCard />)
    fireEvent.click(name('Guitar, 6 of 6'))
    expect(card()).toHaveAttribute('data-opening', 'true')
    vi.advanceTimersByTime(10_100)
    expect(card()).toHaveAttribute('data-opening', 'false')
  })

  it('is as it was left when Back brings Home', () => {
    watchLeaving()
    render(() => <HomeMuseumCard />)
    fireEvent.click(name('Guitar, 6 of 6'))
    window.dispatchEvent(
      Object.assign(new Event('pageshow'), { persisted: true }),
    )
    expect(card()).toHaveAttribute('data-opening', 'false')
  })
})
