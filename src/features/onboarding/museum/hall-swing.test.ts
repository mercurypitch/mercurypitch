// ============================================================
// Hall swing, moved as a page moves it
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { HallSwing, HallSwingOptions } from './hall-swing'
import { createHallSwing } from './hall-swing'

const STRIDE = 100

interface Hall {
  readonly swing: HallSwing
  readonly surface: HTMLElement
  readonly heard: number[]
  readonly chosen: number[]
  readonly opened: ReturnType<typeof vi.fn>
  readonly end: () => void
}

let ends: (() => void)[] = []

const hallOf = (options: Partial<HallSwingOptions> = {}): Hall => {
  const surface = document.createElement('div')
  const door = document.createElement('button')
  surface.append(door)
  document.body.append(surface)
  const heard: number[] = []
  const chosen: number[] = []
  const opened = vi.fn()
  door.addEventListener('click', opened)
  const swing = createHallSwing({
    stops: 6,
    start: 2,
    still: () => false,
    stride: () => STRIDE,
    onArrive: (stop) => heard.push(stop),
    onChosen: (stop) => chosen.push(stop),
    onFrame: () => false,
    ...options,
  })
  const detach = swing.attach(surface)
  const end = (): void => {
    detach()
    swing.rest()
    surface.remove()
  }
  ends.push(end)
  return { swing, surface, heard, chosen, opened, end }
}

type Kind = 'down' | 'move' | 'up' | 'cancel'

/** jsdom has no PointerEvent, so a mouse's stands in with what a pointer's
 *  has beside it. It also stamps events by the real clock, and this page lives
 *  on another. */
const pointerEvent = (
  type: string,
  at: MouseEventInit = {},
  { pointerId = 7, pointerType = 'touch', isPrimary = true } = {},
): MouseEvent =>
  Object.defineProperties(
    new MouseEvent(type, { bubbles: true, cancelable: true, ...at }),
    {
      pointerId: { value: pointerId },
      pointerType: { value: pointerType },
      isPrimary: { value: isPrimary },
      timeStamp: { value: performance.now() },
    },
  )

/** A finger on the door of this hall. Each event comes 12 ms after the last. */
const finger = (
  hall: Hall,
  kind: Kind,
  x: number,
  y = 100,
  pointerId = 7,
): void => {
  vi.advanceTimersByTime(12)
  const at = { clientX: x, clientY: y }
  const event = pointerEvent(`pointer${kind}`, at, { pointerId })
  hall.surface.firstElementChild?.dispatchEvent(event)
}

/** A mouse over this element, with its button down unless it says so. */
const mouse = (
  over: Element,
  kind: Kind,
  x: number,
  more: MouseEventInit = {},
): void => {
  vi.advanceTimersByTime(12)
  const at = { clientX: x, clientY: 100, buttons: 1, ...more }
  over.dispatchEvent(
    pointerEvent(`pointer${kind}`, at, { pointerType: 'mouse' }),
  )
}

const click = (hall: Hall, detail = 1): MouseEvent => {
  const event = new MouseEvent('click', {
    bubbles: true,
    cancelable: true,
    detail,
  })
  Object.defineProperty(event, 'timeStamp', { value: performance.now() })
  hall.surface.firstElementChild?.dispatchEvent(event)
  return event
}

const swipe = (hall: Hall, by: number, steps = 8): void => {
  finger(hall, 'down', 300)
  for (let k = 1; k <= steps; k++) finger(hall, 'move', 300 + (by * k) / steps)
  finger(hall, 'up', 300 + by)
}

const wheel = (
  over: Element,
  turn: { deltaX?: number; deltaY?: number; deltaMode?: number },
  keys: { ctrlKey?: boolean; metaKey?: boolean } = {},
): WheelEvent => {
  const event = new WheelEvent('wheel', {
    bubbles: true,
    cancelable: true,
    ...turn,
    ...keys,
  })
  Object.defineProperty(event, 'timeStamp', { value: performance.now() })
  over.dispatchEvent(event)
  return event
}

const settle = (): void => void vi.advanceTimersByTime(2500)

beforeEach(() => {
  vi.useFakeTimers({
    toFake: [
      'setTimeout',
      'clearTimeout',
      'requestAnimationFrame',
      'cancelAnimationFrame',
      'performance',
    ],
  })
  settle()
})

afterEach(() => {
  for (const end of ends) end()
  ends = []
  vi.useRealTimers()
})

describe('a browser that is late', () => {
  /** Frames that come this late, ms: the first, the second and so on, and the
   *  last of these for good. */
  const framesCome = (...late: number[]): void => {
    vi.stubGlobal('requestAnimationFrame', (tell: FrameRequestCallback) =>
      window.setTimeout(
        () => tell(performance.now()),
        late.length > 1 ? late.shift() : late[0],
      ),
    )
  }
  afterEach(() => void vi.unstubAllGlobals())

  it('has the next door there in time all the same, if it is always so', () => {
    const hall = hallOf()
    framesCome(400)
    hall.swing.go(3)
    vi.advanceTimersByTime(2000)
    expect(hall.swing.at()).toBe(3)
    expect(hall.swing.moving()).toBe(false)
  })

  it('makes no jump of it at the start, however the last ride ended', () => {
    const hall = hallOf()
    framesCome(400)
    hall.swing.go(3)
    settle()
    hall.swing.go(4)
    vi.advanceTimersByTime(400)
    expect(hall.swing.at()).toBeGreaterThan(3)
    expect(hall.swing.at()).toBeLessThan(3.5)
    settle()
    expect(hall.swing.at()).toBe(4)
  })

  it('makes no jump of it once', () => {
    for (const late of [[400], [16, 16, 16, 400]]) {
      const hall = hallOf()
      framesCome(...late, 16)
      hall.swing.go(3)
      vi.advanceTimersByTime(16 * (late.length - 1))
      const before = hall.swing.at()
      vi.advanceTimersByTime(400)
      expect(hall.swing.at()).toBeGreaterThan(before)
      expect(hall.swing.at() - before).toBeLessThan(0.5)
      settle()
      expect(hall.swing.at()).toBe(3)
    }
  })
})

describe('a finger', () => {
  it('swings the hall to the next door, which is heard once', () => {
    const hall = hallOf()
    swipe(hall, -70)
    settle()
    expect(hall.swing.at()).toBe(3)
    expect(hall.heard).toEqual([3])
    expect(hall.chosen).toEqual([3])
  })

  it('opens no door as it lets go of the hall', () => {
    const hall = hallOf()
    swipe(hall, -70)
    expect(click(hall).defaultPrevented).toBe(true)
    expect(hall.opened).not.toHaveBeenCalled()

    settle()
    click(hall)
    expect(hall.opened).toHaveBeenCalledTimes(1)
  })

  it('opens a door it only touches, though it shakes a little', () => {
    const hall = hallOf()
    finger(hall, 'down', 300)
    finger(hall, 'move', 303, 102)
    finger(hall, 'up', 303, 102)
    click(hall)
    expect(hall.opened).toHaveBeenCalledTimes(1)
    settle()
    expect(hall.swing.at()).toBe(2)
  })

  it('stops a moving hall and opens nothing by that', () => {
    const hall = hallOf()
    hall.swing.go(5)
    vi.advanceTimersByTime(160)
    finger(hall, 'down', 300)
    const there = hall.swing.at()
    vi.advanceTimersByTime(200)
    expect(hall.swing.at()).toBe(there)
    finger(hall, 'up', 300)
    click(hall)
    expect(hall.opened).not.toHaveBeenCalled()
    settle()
    expect(hall.swing.at()).toBe(5)
  })

  it('leaves the hall alone on its way up or down the page', () => {
    const hall = hallOf()
    finger(hall, 'down', 300, 200)
    finger(hall, 'move', 292, 170)
    finger(hall, 'move', 284, 120)
    finger(hall, 'cancel', 284, 120)
    settle()
    expect(hall.swing.at()).toBe(2)
    expect(hall.heard).toEqual([])
  })

  it('puts the hall back without a sound when the page takes it away', () => {
    const hall = hallOf()
    finger(hall, 'down', 300)
    finger(hall, 'move', 290)
    finger(hall, 'move', 250)
    finger(hall, 'cancel', 250)
    settle()
    expect(hall.swing.at()).toBe(2)
    expect(hall.heard).toEqual([])
  })

  it('goes on past the capture a door gives up as the hall takes over', () => {
    const hall = hallOf()
    finger(hall, 'down', 300)
    finger(hall, 'move', 280)
    const given = pointerEvent('lostpointercapture')
    hall.surface.firstElementChild?.dispatchEvent(given)
    for (let x = 270; x >= 200; x -= 10) finger(hall, 'move', x)
    finger(hall, 'up', 200)
    settle()
    expect(hall.swing.at()).toBe(3)
  })

  it('puts the hall back when the browser takes its hold of it', () => {
    const hall = hallOf()
    finger(hall, 'down', 300)
    for (let x = 290; x >= 240; x -= 10) finger(hall, 'move', x)
    hall.surface.dispatchEvent(pointerEvent('lostpointercapture'))
    settle()
    expect(hall.swing.at()).toBe(2)
  })

  it('has the hall to itself for as long as it pulls', () => {
    const hall = hallOf()
    finger(hall, 'down', 300)
    for (let x = 290; x >= 200; x -= 10) finger(hall, 'move', x)
    hall.swing.go(0)
    expect(hall.swing.chosen()).toBe(3)
    vi.advanceTimersByTime(200)
    finger(hall, 'up', 200)
    settle()
    expect(hall.swing.at()).toBe(3)
  })

  it('swings the hall though nobody heard the last one let go', () => {
    const hall = hallOf()
    finger(hall, 'down', 300)
    for (let x = 290; x >= 240; x -= 10) finger(hall, 'move', x)
    // The next touch is another one for the browser.
    finger(hall, 'down', 100, 100, 8)
    for (let x = 90; x >= 30; x -= 10) finger(hall, 'move', x, 100, 8)
    vi.advanceTimersByTime(200)
    finger(hall, 'up', 30, 100, 8)
    settle()
    expect(hall.swing.at()).toBe(3)
    hall.swing.go(0)
    settle()
    expect(hall.swing.at()).toBe(0)
  })

  it('is the first one: a second finger moves nothing', () => {
    const hall = hallOf()
    const second = (type: string, x: number): void => {
      vi.advanceTimersByTime(12)
      const at = { clientX: x, clientY: 100 }
      hall.surface.dispatchEvent(pointerEvent(type, at, { isPrimary: false }))
    }
    second('pointerdown', 300)
    for (let x = 290; x >= 200; x -= 10) second('pointermove', x)
    second('pointerup', 200)
    settle()
    expect(hall.swing.at()).toBe(2)
  })

  it('lets go without a swing once it has stood still', () => {
    const hall = hallOf()
    finger(hall, 'down', 300)
    for (let x = 290; x >= 265; x -= 5) finger(hall, 'move', x)
    vi.advanceTimersByTime(200)
    finger(hall, 'up', 265)
    settle()
    expect(hall.swing.at()).toBe(2)
  })

  it('moves nothing where the hall does not pull', () => {
    const hall = hallOf({ pulls: () => false })
    swipe(hall, -240)
    click(hall)
    settle()
    expect(hall.swing.at()).toBe(2)
    expect(hall.opened).toHaveBeenCalledTimes(1)
  })

  it('moves nothing while a room opens, and neither do a wheel and a key', () => {
    const hall = hallOf({ shut: () => true })
    swipe(hall, -240)
    wheel(hall.surface, { deltaY: 120 })
    wheel(hall.surface, { deltaX: 90 })
    hall.swing.key(new KeyboardEvent('keydown', { key: 'End' }))
    settle()
    expect(hall.swing.at()).toBe(2)
    expect(hall.heard).toEqual([])
  })
})

describe('a mouse', () => {
  it('has the hall for as far as it goes, and not only over it', () => {
    const hall = hallOf()
    const capture = vi.fn()
    hall.surface.setPointerCapture = capture
    mouse(hall.surface, 'down', 300)
    mouse(hall.surface, 'move', 297)
    expect(capture).not.toHaveBeenCalled()
    mouse(hall.surface, 'move', 280)
    mouse(hall.surface, 'move', 260)
    expect(capture).toHaveBeenCalledExactlyOnceWith(7)
  })

  it('pulls with its first button alone', () => {
    const hall = hallOf()
    mouse(hall.surface, 'down', 300, { button: 2, buttons: 2 })
    for (let x = 290; x >= 200; x -= 10) {
      mouse(hall.surface, 'move', x, { buttons: 2 })
    }
    mouse(hall.surface, 'up', 200, { button: 2, buttons: 0 })
    settle()
    expect(hall.swing.at()).toBe(2)
  })

  it('has let go of the hall when it does so beside it', () => {
    const hall = hallOf()
    mouse(hall.surface, 'down', 300)
    mouse(document.body, 'up', 900, { buttons: 0 })
    // It comes back with something else in hand.
    for (let x = 290; x >= 200; x -= 10) mouse(hall.surface, 'move', x)
    expect(hall.swing.pulled()).toBe(false)
    settle()
    expect(hall.swing.at()).toBe(2)
    expect(hall.heard).toEqual([])
  })

  it('lets go anywhere else on the page without a word from the hall', () => {
    const hall = hallOf()
    // jsdom tells of an error in a listener here, and throws nothing.
    const failed = vi.fn()
    window.addEventListener('error', failed)
    window.dispatchEvent(new MouseEvent('pointerup'))
    window.removeEventListener('error', failed)
    expect(failed).not.toHaveBeenCalled()
    settle()
    expect(hall.swing.at()).toBe(2)
  })

  it('has let go of it outside the window when it comes back without', () => {
    const hall = hallOf()
    mouse(hall.surface, 'down', 300)
    for (let x = 290; x >= 240; x -= 10) mouse(hall.surface, 'move', x)
    expect(hall.swing.pulled()).toBe(true)
    mouse(hall.surface, 'move', 100, { buttons: 0 })
    expect(hall.swing.pulled()).toBe(false)
    settle()
    expect(hall.swing.at()).toBe(2)
  })
})

describe('a wheel', () => {
  it('goes one door for one notch, and the page stays', () => {
    const hall = hallOf()
    expect(wheel(hall.surface, { deltaY: 120 }).defaultPrevented).toBe(true)
    settle()
    expect(hall.swing.at()).toBe(3)
    wheel(hall.surface, { deltaY: -3, deltaMode: 1 })
    settle()
    expect(hall.swing.at()).toBe(2)
  })

  it('lets the page go on past the last door', () => {
    const hall = hallOf({ start: 5 })
    expect(wheel(hall.surface, { deltaY: 120 }).defaultPrevented).toBe(false)
  })

  it('that came to the last door by this turn doesn’t move the page', () => {
    const hall = hallOf({ start: 4 })
    wheel(hall.surface, { deltaY: 120 })
    vi.advanceTimersByTime(90)
    expect(wheel(hall.surface, { deltaY: 120 }).defaultPrevented).toBe(true)
    vi.advanceTimersByTime(400)
    expect(wheel(hall.surface, { deltaY: 120 }).defaultPrevented).toBe(false)
  })

  it('lets a page that is scrolling go on over the hall', () => {
    const hall = hallOf()
    wheel(document.body, { deltaY: 120 })
    vi.advanceTimersByTime(90)
    expect(wheel(hall.surface, { deltaY: 120 }).defaultPrevented).toBe(false)
    vi.advanceTimersByTime(90)
    expect(wheel(hall.surface, { deltaY: 120 }).defaultPrevented).toBe(false)
    settle()
    expect(hall.swing.at()).toBe(2)
  })

  it('zooms the page with Ctrl or Meta as anywhere', () => {
    const hall = hallOf()
    const turn = { deltaY: 120 }
    for (const keys of [{ ctrlKey: true }, { metaKey: true }]) {
      expect(wheel(hall.surface, turn, keys).defaultPrevented).toBe(false)
    }
    settle()
    expect(hall.swing.at()).toBe(2)
  })

  it('leaves a trackpad its way up and down, and takes its way aside', () => {
    const hall = hallOf()
    for (let k = 0; k < 12; k++) {
      const event = wheel(hall.surface, { deltaY: 7.3 })
      expect(event.defaultPrevented).toBe(false)
      vi.advanceTimersByTime(14)
    }
    settle()
    expect(hall.swing.at()).toBe(2)
    for (let k = 0; k < 12; k++) {
      wheel(hall.surface, { deltaX: 9, deltaY: 0.6 })
      vi.advanceTimersByTime(14)
    }
    settle()
    expect(hall.swing.at()).toBe(3)
  })

  const aside = (
    hall: Hall,
    by: number,
    times: number,
    every: number,
  ): void => {
    for (let k = 0; k < times; k++) {
      wheel(hall.surface, { deltaX: by })
      vi.advanceTimersByTime(every)
    }
  }

  it('takes a trackpad one door at a time, however hard it is pushed', () => {
    const hall = hallOf()
    aside(hall, 60, 10, 14)
    expect(hall.swing.goal()).toBe(3)
    aside(hall, 60, 10, 14)
    expect(hall.swing.goal()).toBe(4)
  })

  it('doesn’t add up what a hand on a trackpad does now and then', () => {
    const hall = hallOf()
    aside(hall, 40, 6, 400)
    expect(hall.swing.goal()).toBe(2)
  })
})

describe('a key', () => {
  const press = (hall: Hall, key: string, alt = false): number | null =>
    hall.swing.key(
      new KeyboardEvent('keydown', { key, altKey: alt, cancelable: true }),
    )

  it('goes to the next door, to the first and to the last', () => {
    const hall = hallOf()
    expect(press(hall, 'ArrowRight')).toBe(3)
    expect(press(hall, 'ArrowLeft')).toBe(2)
    expect(press(hall, 'End')).toBe(5)
    expect(press(hall, 'ArrowRight')).toBeNull()
    expect(press(hall, 'Home')).toBe(0)
    expect(press(hall, 'ArrowLeft')).toBeNull()
    settle()
    expect(hall.swing.at()).toBe(0)
  })

  it('is left alone with Alt, and when it is none of the four', () => {
    const hall = hallOf()
    expect(press(hall, 'ArrowLeft', true)).toBeNull()
    expect(press(hall, 'a')).toBeNull()
    expect(hall.swing.goal()).toBe(2)
  })
})

describe('the frames', () => {
  it('end once the hall stands, and go on while the surface asks', () => {
    let asks = 3
    const onFrame = vi.fn(() => asks-- > 0)
    const hall = hallOf({ onFrame })
    hall.swing.wake()
    settle()
    expect(onFrame).toHaveBeenCalledTimes(4)
    settle()
    expect(onFrame).toHaveBeenCalledTimes(4)
  })

  it('show the hall where it is, though a door in focus would scroll it', () => {
    const { surface } = hallOf()
    Object.assign(surface, { scrollLeft: 19, scrollTop: 4 })
    surface.dispatchEvent(new Event('scroll'))
    expect([surface.scrollLeft, surface.scrollTop]).toEqual([0, 0])
  })

  it('leave nothing listening on the page when the surface goes', () => {
    const heard = vi.spyOn(window, 'addEventListener')
    const gone = vi.spyOn(window, 'removeEventListener')
    const hall = hallOf()
    const listeners = heard.mock.calls.map(([type, listener]) => [
      type,
      listener,
    ])
    expect(listeners.length).toBeGreaterThan(0)
    hall.end()
    for (const [type, listener] of listeners) {
      expect(gone).toHaveBeenCalledWith(type, listener, true)
    }
  })

  it('end for good when the surface goes', () => {
    const onFrame = vi.fn(() => true)
    const hall = hallOf({ onFrame })
    hall.swing.wake()
    vi.advanceTimersByTime(100)
    hall.end()
    onFrame.mockClear()
    settle()
    expect(onFrame).not.toHaveBeenCalled()
  })
})
