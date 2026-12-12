import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi, } from 'vitest'
import { TAB_KARAOKE, TAB_PROGRESS, TAB_SINGING, } from '@/features/tabs/constants'
import type { RenderedShell } from '../shell/render-for-test'
import { renderShell } from '../shell/render-for-test'
import type * as RunShell from '../shell/run-shell-store'
import type * as ShellNavigation from '../shell/shell-navigation'
import type * as AlleyAudio from './alley-audio'
import type * as AlleyGeometry from './alley-geometry'

// The alley's state, its ambient, the welcome flag and the arrival hold all
// live at module level, so every case imports a fresh copy of each.

vi.mock('@irchiinnuss/mobile-runtime/platform', () => ({
  hapticTap: vi.fn(async () => undefined),
}))

vi.mock('../shell/shell-navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof ShellNavigation>()),
  goToTab: vi.fn(),
}))

// The real ambient, with its stop() watched: jsdom has no AudioContext, so
// whether the door's sound was told to fade is the thing a case can see.
vi.mock('./alley-audio', async (importOriginal) => {
  const real = await importOriginal<typeof AlleyAudio>()
  return {
    ...real,
    createAlleyAmbient: vi.fn((deps: AlleyAudio.AmbientDeps) => {
      const ambient = real.createAlleyAmbient(deps)
      return {
        ...ambient,
        stop: vi.fn(ambient.stop),
        recover: vi.fn(ambient.recover),
        dispose: vi.fn(ambient.dispose),
      }
    }),
  }
})

// The real geometry, with layoutDoors watched: each call is the door layout
// recomputed after a measured value was written.
vi.mock('./alley-geometry', async (importOriginal) => {
  const real = await importOriginal<typeof AlleyGeometry>()
  return { ...real, layoutDoors: vi.fn(real.layoutDoors) }
})

class FakeResizeObserver {
  static last: FakeResizeObserver | null = null
  readonly observed: Element[] = []
  constructor(readonly callback: ResizeObserverCallback) {
    FakeResizeObserver.last = this
  }
  observe(target: Element): void {
    this.observed.push(target)
  }
  disconnect(): void {}
}

/** A storage of our own: which one a runner provides differs by Node version. */
function memoryStorage(): Storage {
  const items = new Map<string, string>()
  return {
    get length() {
      return items.size
    },
    clear: () => items.clear(),
    getItem: (key) => items.get(key) ?? null,
    key: (index) => [...items.keys()][index] ?? null,
    removeItem: (key) => void items.delete(key),
    setItem: (key, value) => void items.set(key, String(value)),
  }
}

let view: RenderedShell | null = null

async function mountAlley() {
  const alley = await import('./RoomsAlley')
  const welcome = await import('./alley-welcome')
  const store = await import('@/stores/native-shell-store')
  const words = await import('@/stores/room-words-store')
  const nav = await import('../shell/shell-navigation')
  const shell = await import('../shell/run-shell-store')
  const audio = await import('./alley-audio')
  const Alley = alley.RoomsAlley
  view = renderShell(() => <Alley />)
  const el = <T extends Element = HTMLElement>(testid: string): T => {
    const found = view?.container.querySelector<T>(`[data-testid="${testid}"]`)
    if (found === null || found === undefined) throw new Error(`${testid}?`)
    return found
  }
  /** The ambient, once a door tap has created it. */
  const ambientMade = (): AlleyAudio.AlleyAmbient => {
    const made = vi.mocked(audio.createAlleyAmbient).mock.results.at(-1)
    if (made === undefined) throw new Error('no ambient yet')
    return made.value as AlleyAudio.AlleyAmbient
  }
  const ambientStop = () => vi.mocked(ambientMade().stop)
  return { el, welcome, store, words, nav, shell, ambientStop, ambientMade }
}

beforeEach(() => {
  vi.resetModules()
  // A mocked module outlives resetModules, and so do its calls.
  vi.clearAllMocks()
  vi.useFakeTimers()
  vi.stubGlobal('localStorage', memoryStorage())
  vi.stubGlobal('ResizeObserver', FakeResizeObserver)
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      matches: false,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    })),
  )
  vi.stubGlobal('innerWidth', 393)
  vi.stubGlobal('innerHeight', 852)
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(
    () => undefined,
  )
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(
    () => undefined,
  )
})

afterEach(() => {
  view?.unmount()
  view = null
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

describe("the welcome's words", () => {
  it('are kept clear of the notices, while the welcome is up', async () => {
    const { el } = await mountAlley()
    // NoticePill keeps clear of them (KEEP_CLEAR): an offline first launch
    // put the servers' notice over the headline.
    expect(el('alley-welcome').hasAttribute('data-no-pill')).toBe(true)
  })
})

describe('entering a room from the alley', () => {
  it('holds the room from Enter, and marks the welcome seen only once a room is reached', async () => {
    const { el, welcome, store, nav } = await mountAlley()
    expect(welcome.welcomeSeen()).toBe(false)

    el('alley-door-sing').click()
    expect(welcome.welcomeSeen()).toBe(false)
    expect(store.roomArrivalHeld()).toBe(false)

    el('alley-enter').click()
    expect(store.roomArrivalHeld()).toBe(true)
    expect(welcome.welcomeSeen()).toBe(false)

    // Covered: the room is mounted under the clone, and not yet shown.
    await vi.advanceTimersByTimeAsync(700)
    expect(nav.goToTab).toHaveBeenCalledWith(TAB_SINGING)
    expect(welcome.welcomeSeen()).toBe(false)
    expect(store.roomArrivalHeld()).toBe(true)

    // The clone goes to show it (here after waiting out a picture jsdom
    // never draws).
    await vi.advanceTimersByTimeAsync(2000)
    expect(welcome.welcomeSeen()).toBe(true)
  })

  it('opens the Karaoke door into the Karaoke room (plan S8 §2)', async () => {
    const { el, store, nav } = await mountAlley()

    el('alley-door-karaoke').click()
    expect(el('alley-door-karaoke').getAttribute('aria-label')).toBe(
      'Karaoke, Broadway Theater. Sing your favorite songs.',
    )
    el('alley-enter').click()
    expect(store.roomArrivalHeld()).toBe(true)

    await vi.advanceTimersByTimeAsync(700)
    expect(nav.goToTab).toHaveBeenCalledWith(TAB_KARAOKE)
  })

  it('leaves the welcome unseen when the open is called off', async () => {
    const { el, welcome, store, nav } = await mountAlley()
    el('alley-door-sing').click()
    el('alley-enter').click()
    await vi.advanceTimersByTimeAsync(150)

    expect(nav.cancelDoorOpen()).toBe(true)
    expect(store.roomArrivalHeld()).toBe(false)
    await vi.advanceTimersByTimeAsync(2000)
    expect(nav.goToTab).not.toHaveBeenCalled()
    expect(welcome.welcomeSeen()).toBe(false)
    expect(el('rooms-alley').dataset.phase).toBe('rest')
  })
})

describe('an open that throws', () => {
  it('goes back to rest, lets the hold go and takes taps again', async () => {
    // Left in 'opening' with no clone and nothing registered, the alley
    // dropped every tap, Escape and Back until a tab change remounted it.
    const { el, store } = await mountAlley()
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    el('alley-door-sing').click()
    const clip = el<HTMLVideoElement>('alley-clip')
    Object.defineProperty(clip, 'paused', { value: false })
    vi.spyOn(clip.classList, 'add').mockImplementation(() => {
      throw new Error('the clip would not move')
    })

    el('alley-enter').click()

    expect(el('rooms-alley').dataset.phase).toBe('rest')
    expect(store.roomArrivalHeld()).toBe(false)
    expect(document.querySelector('[data-testid="alley-morph"]')).toBeNull()
    expect(clip.closest('.mp-alley__art')).not.toBeNull()
    expect(error).toHaveBeenCalled()

    el('alley-door-sing').click()
    expect(el('rooms-alley').dataset.phase).toBe('alive')
  })
})

describe('somewhere else, after the clone has covered', () => {
  // The open cannot be called off once covered, and the clone waited up to
  // 1.7 s on a room the user had already left: a rail tab, More, the pill
  // or Back changed the surface under an opaque clone.
  it('a rail tab: the clone is gone within 120 ms', async () => {
    const { el, shell } = await mountAlley()
    const ui = await import('@/stores/ui-store')
    el('alley-door-sing').click()
    el('alley-enter').click()
    await vi.advanceTimersByTimeAsync(700)
    expect(document.querySelector('[data-testid="alley-morph"]')).not.toBeNull()

    // What goToTab(TAB_PROGRESS) and the router do.
    window.location.hash = '#/progress'
    ui.setActiveTab(TAB_PROGRESS)
    expect(shell.currentTab()).toBe(TAB_PROGRESS)
    await vi.advanceTimersByTimeAsync(120)
    expect(document.querySelector('[data-testid="alley-morph"]')).toBeNull()
  })

  it('a rail tab before the room showed: as an open called off', async () => {
    // PR 859 final review, NB6: the welcome was marked seen at the cover and
    // the alley stayed 'open', so the next visit settled the door as if
    // back from a room nobody saw, and the welcome was gone.
    // Not the hash an earlier case left: the open takes it as the room's.
    window.location.hash = '#/home'
    const { el, welcome } = await mountAlley()
    const ui = await import('@/stores/ui-store')
    el('alley-door-sing').click()
    el('alley-enter').click()
    await vi.advanceTimersByTimeAsync(700)
    expect(document.querySelector('[data-testid="alley-morph"]')).not.toBeNull()

    window.location.hash = '#/progress'
    ui.setActiveTab(TAB_PROGRESS)
    await vi.advanceTimersByTimeAsync(120)
    expect(document.querySelector('[data-testid="alley-morph"]')).toBeNull()
    expect(welcome.welcomeSeen()).toBe(false)
    expect(el('rooms-alley').dataset.phase).toBe('rest')

    // The next visit: the door in the plate, and the welcome still due.
    view?.unmount()
    const again = await mountAlley()
    expect(again.el('rooms-alley').dataset.phase).toBe('rest')
    expect(again.el('rooms-alley').dataset.first).toBe('on')
  })

  it('More over the room: the clone is gone within 120 ms', async () => {
    const { el, shell } = await mountAlley()
    el('alley-door-sing').click()
    el('alley-enter').click()
    await vi.advanceTimersByTimeAsync(700)
    expect(document.querySelector('[data-testid="alley-morph"]')).not.toBeNull()

    shell.openMore()
    await vi.advanceTimersByTimeAsync(120)
    expect(document.querySelector('[data-testid="alley-morph"]')).toBeNull()
  })

  it('More over the room: the room was reached, and the welcome is over', async () => {
    const { el, shell, welcome } = await mountAlley()
    const ui = await import('@/stores/ui-store')
    el('alley-door-sing').click()
    el('alley-enter').click()
    await vi.advanceTimersByTimeAsync(700)
    // What goToTab(TAB_SINGING) and the router did at the cover.
    window.location.hash = '#/singing'
    ui.setActiveTab(TAB_SINGING)

    shell.openMore()
    onTestFinished(() => shell.closeMore())
    await vi.advanceTimersByTimeAsync(120)
    expect(document.querySelector('[data-testid="alley-morph"]')).toBeNull()
    expect(welcome.welcomeSeen()).toBe(true)
    // Back from the room, later, the door settles as after any room.
    expect(el('rooms-alley').dataset.phase).toBe('open')
  })
})

describe('an open called off without Back or a rail tab', () => {
  it('stops for a press anywhere outside the alley', async () => {
    const { el, store, nav } = await mountAlley()
    el('alley-door-sing').click()
    el('alley-enter').click()
    await vi.advanceTimersByTimeAsync(150)
    expect(document.querySelector('[data-testid="alley-morph"]')).not.toBeNull()

    // More, or the corner chip: not a rail tab, so goToTab never sees it.
    const outside = document.createElement('button')
    document.body.appendChild(outside)
    outside.dispatchEvent(new Event('pointerdown', { bubbles: true }))

    expect(el('rooms-alley').dataset.phase).toBe('rest')
    expect(document.querySelector('[data-testid="alley-morph"]')).toBeNull()
    expect(store.roomArrivalHeld()).toBe(false)
    await vi.advanceTimersByTimeAsync(2000)
    expect(nav.goToTab).not.toHaveBeenCalled()
  })

  it('stops for More opened from the keyboard, which sends no press', async () => {
    // PR 859 final review, NB7: Enter on the rail's More is a click with no
    // pointerdown before it, so nothing called the open off. At the cover
    // goToTab closed More again and landed in the room.
    const { el, store, nav, shell } = await mountAlley()
    el('alley-door-sing').click()
    el('alley-enter').click()
    await vi.advanceTimersByTimeAsync(150)
    expect(document.querySelector('[data-testid="alley-morph"]')).not.toBeNull()

    // What the rail's onPick does for More, and all a keyboard sends it.
    shell.openMore()
    // The shell's navigation is mocked, and a mocked module outlives the
    // reset: left open, More would answer the next case's Back.
    onTestFinished(() => shell.closeMore())

    expect(el('rooms-alley').dataset.phase).toBe('rest')
    expect(document.querySelector('[data-testid="alley-morph"]')).toBeNull()
    expect(store.roomArrivalHeld()).toBe(false)
    await vi.advanceTimersByTimeAsync(2000)
    expect(nav.goToTab).not.toHaveBeenCalled()
    expect(shell.moreOpen()).toBe(true)
  })

  it('ignores a press inside the alley while it grows', async () => {
    const { el } = await mountAlley()
    el('alley-door-sing').click()
    el('alley-enter').click()
    await vi.advanceTimersByTimeAsync(150)
    el('alley-plate').dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(el('rooms-alley').dataset.phase).toBe('opening')
  })

  it('stops when the alley is unmounted under it', async () => {
    const { el, store, nav } = await mountAlley()
    el('alley-door-sing').click()
    el('alley-enter').click()
    await vi.advanceTimersByTimeAsync(150)

    // A hash change, a deep link: the tab went away without the shell's help.
    view?.unmount()
    view = null

    expect(document.querySelector('[data-testid="alley-morph"]')).toBeNull()
    expect(store.roomArrivalHeld()).toBe(false)
    await vi.advanceTimersByTimeAsync(2000)
    expect(nav.goToTab).not.toHaveBeenCalled()
  })
})

describe('a resize', () => {
  it('moves the doors and keeps the same <video>', async () => {
    const { el } = await mountAlley()
    el('alley-door-sing').click()
    const clip = el<HTMLVideoElement>('alley-clip')
    const left = el('alley-door-sing').style.left

    const root = el('rooms-alley')
    Object.defineProperty(root, 'clientWidth', { value: 412 })
    Object.defineProperty(root, 'clientHeight', { value: 915 })
    const observer = FakeResizeObserver.last
    if (observer === null) throw new Error('no ResizeObserver')
    observer.callback([], observer as unknown as ResizeObserver)

    expect(el('alley-door-sing').style.left).not.toBe(left)
    expect(el('alley-clip')).toBe(clip)
    expect(clip.isConnected).toBe(true)
    expect(el('rooms-alley').dataset.phase).toBe('alive')
  })
})

describe('the dock', () => {
  it('is watched, and its top is the floor the doors keep above on a screen on its side', async () => {
    vi.stubGlobal('innerWidth', 852)
    vi.stubGlobal('innerHeight', 393)
    let dockTop = 321
    const dock = document.createElement('nav')
    dock.className = 'mp-dock'
    dock.getBoundingClientRect = () =>
      ({ top: dockTop, bottom: 393, left: 0, right: 852 }) as DOMRect
    document.body.appendChild(dock)

    const { el } = await mountAlley()
    const observer = FakeResizeObserver.last
    if (observer === null) throw new Error('no ResizeObserver')
    expect(observer.observed).toContain(dock)
    const bottom = (): number => {
      const key = el('alley-door-guitar')
      return (
        Number.parseFloat(key.style.top) + Number.parseFloat(key.style.height)
      )
    }
    const before = bottom()
    expect(before).toBeLessThanOrEqual(321)

    // The accessory slot grows (a run parked: its pill over the rail), and
    // the dock's top rises. The landscape plate is cover-fit and its anchor
    // already lifts the row as high as the picture can go and still cover
    // the screen, so the doors hold still, above the new floor.
    dockTop = 250
    observer.callback([], observer as unknown as ResizeObserver)
    expect(bottom()).toBeLessThanOrEqual(250)
    // A floor higher than the cover can reach moves nothing: the picture
    // never leaves the screen's bottom edge to chase it.
    dockTop = 200
    observer.callback([], observer as unknown as ResizeObserver)
    expect(bottom()).toBe(before)
    const plate = el('alley-plate')
    expect(
      Number.parseFloat(plate.style.top) +
        Number.parseFloat(plate.style.height),
    ).toBeCloseTo(393, 1)
  })
})

describe('a measure', () => {
  it('writes once for a delivery, and not at all for one that moved nothing', async () => {
    let dockTop = 780
    const dock = document.createElement('nav')
    dock.className = 'mp-dock'
    dock.getBoundingClientRect = () =>
      ({ top: dockTop, bottom: 852, left: 0, right: 393 }) as DOMRect
    document.body.appendChild(dock)
    const { el } = await mountAlley()
    const geometry = await import('./alley-geometry')
    const layouts = vi.mocked(geometry.layoutDoors)
    const observer = FakeResizeObserver.last
    if (observer === null) throw new Error('no ResizeObserver')

    // A rotation-sized change: the root, the headline block and the dock
    // all moved in the one delivery.
    const root = el('rooms-alley')
    Object.defineProperty(root, 'clientWidth', {
      value: 412,
      configurable: true,
    })
    Object.defineProperty(root, 'clientHeight', {
      value: 915,
      configurable: true,
    })
    const block = el('alley-top')
    Object.defineProperty(block, 'offsetHeight', {
      value: 240,
      configurable: true,
    })
    dockTop = 840
    layouts.mockClear()
    observer.callback([], observer as unknown as ResizeObserver)
    expect(layouts).toHaveBeenCalledTimes(1)

    // The same values again (a dock a third of a pixel off rounds to them).
    dockTop = 840.3
    layouts.mockClear()
    observer.callback([], observer as unknown as ResizeObserver)
    expect(layouts).not.toHaveBeenCalled()
  })
})

describe("the Ear Lab's drift", () => {
  it.each([
    [393, 852],
    [852, 393],
  ])('pivots on the door centre at %i x %i', async (w, h) => {
    vi.stubGlobal('innerWidth', w)
    vi.stubGlobal('innerHeight', h)
    const { el } = await mountAlley()
    const ear = el('rooms-alley').querySelector<HTMLElement>(
      '.mp-alley__door[data-door="ear"]',
    )
    const img = ear?.querySelector<HTMLImageElement>('.mp-alley__paint img')
    if (ear === null || ear === undefined || img === null || img === undefined)
      throw new Error('no Ear Lab paint')
    const px = (name: string): number =>
      Number.parseFloat(ear.style.getPropertyValue(name))
    // The origin, taken back to the screen through the img's own offset, is
    // the door's centre.
    expect(Number.parseFloat(img.style.left) + px('--px')).toBeCloseTo(
      px('--cx'),
      1,
    )
    expect(Number.parseFloat(img.style.top) + px('--py')).toBeCloseTo(
      px('--cy'),
      1,
    )
  })
})

describe('each door is its own box', () => {
  it.each([
    [393, 852],
    [852, 393],
  ])(
    'draws every door, rim and spill where the screen quad is, at %i x %i',
    async (w, h) => {
      vi.stubGlobal('innerWidth', w)
      vi.stubGlobal('innerHeight', h)
      const { el } = await mountAlley()
      const alley = el('rooms-alley')
      const plate = el('alley-plate')
      const num = (v: string): number => Number.parseFloat(v)
      const doors = alley.querySelectorAll<HTMLElement>('.mp-alley__door')
      expect(doors).toHaveLength(6)
      for (const door of doors) {
        const key = door.dataset.door ?? ''
        const bx = num(door.style.left)
        const by = num(door.style.top)
        const bw = num(door.style.width)
        const bh = num(door.style.height)
        // The quad's screen bounds, from the door's key button.
        const hit = el(`alley-door-${key}`)
        const x0 = num(hit.style.left)
        const y0 = num(hit.style.top)
        const x1 = x0 + num(hit.style.width)
        const y1 = y0 + num(hit.style.height)
        // A door, not the screen: a lifted door is composited at this size,
        // so the box is the quad, its rim and its spill, and no more.
        const sw0 = num(door.style.getPropertyValue('--sw'))
        expect(bw, key).toBeLessThanOrEqual(Math.max(x1 - x0, sw0) + 10)
        expect(bh, key).toBeLessThanOrEqual(y1 - y0 + 72 + 10)
        expect(bw * bh, key).toBeLessThan((w * h) / 2)
        // The rim, in the box's own coordinates, is back on the quad.
        const rim = door.querySelector('.mp-alley__rim')
        expect(rim?.getAttribute('viewBox'), key).toBe(`0 0 ${bw} ${bh}`)
        const points = (
          rim?.querySelector('.mp-alley__rim-line')?.getAttribute('points') ??
          ''
        )
          .split(' ')
          .map((pair) => pair.split(',').map(Number))
        expect(points, key).toHaveLength(4)
        const xs = points.map((p) => p[0] + bx)
        const ys = points.map((p) => p[1] + by)
        expect(Math.min(...xs), key).toBeCloseTo(x0, 0)
        expect(Math.max(...xs), key).toBeCloseTo(x1, 0)
        expect(Math.min(...ys), key).toBeCloseTo(y0, 0)
        expect(Math.max(...ys), key).toBeCloseTo(y1, 0)
        // The rim's halo fits inside the box.
        expect(Math.min(...points.map((p) => p[0])), key).toBeGreaterThan(2)
        expect(Math.min(...points.map((p) => p[1])), key).toBeGreaterThan(2)
        expect(Math.max(...points.map((p) => p[0])), key).toBeLessThan(bw - 2)
        expect(Math.max(...points.map((p) => p[1])), key).toBeLessThan(bh - 2)
        // The paint's clip is the same local quad.
        expect(
          door.querySelector<HTMLElement>('.mp-alley__paint')?.style.clipPath,
          key,
        ).toBe(
          `polygon(${points.map((p) => `${p[0]}px ${p[1]}px`).join(', ')})`,
        )
        // The paint's plate copy lands on the plate.
        const img = door.querySelector<HTMLImageElement>('.mp-alley__paint img')
        expect(num(img?.style.left ?? '') + bx, key).toBeCloseTo(
          num(plate.style.left),
          1,
        )
        expect(num(img?.style.top ?? '') + by, key).toBeCloseTo(
          num(plate.style.top),
          1,
        )
        // The spill sits on the quad's bottom edge and inside the box.
        const sx = num(door.style.getPropertyValue('--sx'))
        const sy = num(door.style.getPropertyValue('--sy'))
        const sw = num(door.style.getPropertyValue('--sw'))
        expect(sx + bx, key).toBeGreaterThanOrEqual(x0 - 1)
        expect(sx + bx, key).toBeLessThanOrEqual(x1 + 1)
        expect(sy + by, key).toBeGreaterThan((y0 + y1) / 2)
        expect(sy + by, key).toBeLessThanOrEqual(y1 + 1)
        expect(sx - sw / 2, key).toBeGreaterThanOrEqual(0)
        expect(sx + sw / 2, key).toBeLessThanOrEqual(bw)
        expect(sy + 72 * 0.74, key).toBeLessThanOrEqual(bh)
        // The lift turns about the door's centre on screen.
        const cx = num(door.style.getPropertyValue('--cx')) + bx
        const cy = num(door.style.getPropertyValue('--cy')) + by
        expect(cx, key).toBeGreaterThan(x0)
        expect(cx, key).toBeLessThan(x1)
        expect(cy, key).toBeGreaterThan(y0)
        expect(cy, key).toBeLessThan(y1)
      }
    },
  )
})

describe('the plate file', () => {
  it('is the landscape 1x on a DPR 3 phone on its side', async () => {
    // 852 / 1672 x 3 = 1.529 device px per unit: the 1x file's 1.531 holds.
    vi.stubGlobal('innerWidth', 852)
    vi.stubGlobal('innerHeight', 393)
    vi.stubGlobal('devicePixelRatio', 3)
    const { el } = await mountAlley()
    const plateModule = await import('./alley-plate')
    expect(el('alley-plate').getAttribute('src')).toBe(
      plateModule.ALLEY_PLATE_LANDSCAPE.src,
    )
  })

  it('turns with the screen, and so do the doors and every copy of it', async () => {
    vi.stubGlobal('devicePixelRatio', 3)
    const { el } = await mountAlley()
    const plateModule = await import('./alley-plate')
    const root = el('rooms-alley')
    const observer = FakeResizeObserver.last
    if (observer === null) throw new Error('no ResizeObserver')
    const turn = (w: number, h: number): void => {
      Object.defineProperty(root, 'clientWidth', {
        value: w,
        configurable: true,
      })
      Object.defineProperty(root, 'clientHeight', {
        value: h,
        configurable: true,
      })
      observer.callback([], observer as unknown as ResizeObserver)
    }
    const paints = (): string[] =>
      [...root.querySelectorAll('.mp-alley__paint img')].map(
        (img) => img.getAttribute('src') ?? '',
      )
    const ear = (): number => Number.parseFloat(el('alley-door-ear').style.left)
    expect(el('alley-plate').getAttribute('src')).toBe(
      plateModule.ALLEY_PLATE.src,
    )
    const upright = ear()

    turn(852, 393)
    expect(el('alley-plate').getAttribute('src')).toBe(
      plateModule.ALLEY_PLATE_LANDSCAPE.src,
    )
    // The doors' own copies of the plate are the same file, drawn the same.
    expect(paints()).toEqual(
      Array(6).fill(plateModule.ALLEY_PLATE_LANDSCAPE.src),
    )
    // And the Ear Lab door is where the landscape picture has it.
    expect(ear()).toBeGreaterThan(300)

    turn(393, 852)
    expect(el('alley-plate').getAttribute('src')).toBe(
      plateModule.ALLEY_PLATE.src,
    )
    expect(ear()).toBe(upright)
  })
})

describe('the right safe-area inset', () => {
  it('keeps the doors and the tap band clear of it on a screen on its side', async () => {
    vi.stubGlobal('innerWidth', 852)
    vi.stubGlobal('innerHeight', 393)
    const { el } = await mountAlley()
    const root = el('rooms-alley')
    // What mobile-kit.css resolves env(safe-area-inset-right) to on an
    // island phone on its side.
    root.style.setProperty('--safe-right', '59px')
    const observer = FakeResizeObserver.last
    if (observer === null) throw new Error('no ResizeObserver')
    observer.callback([], observer as unknown as ResizeObserver)

    const right = (key: HTMLElement): number =>
      Number.parseFloat(key.style.left) + Number.parseFloat(key.style.width)
    const keys = [...root.querySelectorAll<HTMLElement>('.mp-alley__key')]
    expect(Math.max(...keys.map(right))).toBeLessThanOrEqual(852 - 59)
    const band = el('alley-hit')
    expect(right(band)).toBeLessThanOrEqual(852 - 59)
  })

  it('clamps the tap band to it even where the picture cannot move the doors', async () => {
    // A phone on its side has no width of the picture to spare, so an inset
    // wider than the composition allows for leaves the painted doors where
    // they are. The surface that takes the taps still stops at the inset.
    vi.stubGlobal('innerWidth', 852)
    vi.stubGlobal('innerHeight', 393)
    const { el } = await mountAlley()
    const root = el('rooms-alley')
    root.style.setProperty('--safe-right', '400px')
    const observer = FakeResizeObserver.last
    if (observer === null) throw new Error('no ResizeObserver')
    observer.callback([], observer as unknown as ResizeObserver)

    const band = el('alley-hit')
    expect(
      Number.parseFloat(band.style.left) + Number.parseFloat(band.style.width),
    ).toBeLessThanOrEqual(852 - 400)
  })
})

describe('the card', () => {
  /** The headline block as alley.css lays it out on its side. */
  const column = (el: (id: string) => HTMLElement): void => {
    const top = el('alley-top')
    top.style.paddingLeft = '59px'
    Object.defineProperty(top, 'offsetWidth', {
      value: 311,
      configurable: true,
    })
    const mark = top.querySelector<HTMLElement>('.mp-alley__mark')
    if (mark === null) throw new Error('no mark')
    Object.defineProperty(mark, 'offsetTop', { value: 8, configurable: true })
    Object.defineProperty(mark, 'offsetHeight', {
      value: 28,
      configurable: true,
    })
  }

  it("takes the headline's column on a screen on its side, under the mark", async () => {
    // The dock is under the door on its side (TestFlight 420: the card
    // floated over the picture), so the card stands where the headline does.
    vi.stubGlobal('innerWidth', 852)
    vi.stubGlobal('innerHeight', 393)
    const { el } = await mountAlley()
    column(el)
    const observer = FakeResizeObserver.last
    if (observer === null) throw new Error('no ResizeObserver')
    observer.callback([], observer as unknown as ResizeObserver)

    el('alley-door-guitar').click()
    const panel = el('alley-panel')
    expect(panel.style.left).toBe('59px')
    expect(panel.style.top).toBe('52px')
    // Beside the doors, never over one: every door starts right of it.
    const keys = [
      ...el('rooms-alley').querySelectorAll<HTMLElement>('.mp-alley__key'),
    ]
    for (const key of keys) {
      expect(Number.parseFloat(key.style.left)).toBeGreaterThanOrEqual(59 + 236)
    }
  })

  it('still hangs under its door upright, whatever the column says', async () => {
    const { el } = await mountAlley()
    column(el)
    const observer = FakeResizeObserver.last
    if (observer === null) throw new Error('no ResizeObserver')
    observer.callback([], observer as unknown as ResizeObserver)

    el('alley-door-sing').click()
    const sing = el('alley-door-sing')
    const panel = el('alley-panel')
    // 14 px under the Sing door's sill (607.4), centred on it and kept 16 px
    // inside the 393 px screen: placePanel, as before the landscape plate.
    expect(Number.parseFloat(panel.style.top)).toBe(
      Math.round(
        Number.parseFloat(sing.style.top) +
          Number.parseFloat(sing.style.height) +
          14,
      ),
    )
    expect(panel.style.left).toBe('135px')
  })
})

describe('the door lifted out of the plate', () => {
  // alley.css draws the lift and the settle from these two classes, and no
  // case asserted either (PR 859 final review, the coverage gap): a door that
  // stayed flat when picked, or snapped back from a room instead of settling
  // into place, passed every test.
  const doorEl = (key: string): HTMLElement => {
    const found = document.querySelector<HTMLElement>(
      `.mp-alley__door[data-door="${key}"]`,
    )
    if (found === null) throw new Error(`no ${key} door`)
    return found
  }
  const lifted = (): string[] =>
    [
      ...document.querySelectorAll<HTMLElement>('.mp-alley__door.is-lifted'),
    ].map((door) => door.dataset.door ?? '')

  it('lifts the picked door and no other, and lays it back when put back', async () => {
    const { el } = await mountAlley()
    expect(lifted()).toEqual([])
    el('alley-door-ear').click()
    expect(lifted()).toEqual(['ear'])
    el('alley-door-guitar').click()
    expect(lifted()).toEqual(['guitar'])
    el('alley-plate').click()
    expect(lifted()).toEqual([])
  })

  it('settles the door a room was opened from when the alley comes back, then rests', async () => {
    const opened = await mountAlley()
    opened.el('alley-door-ear').click()
    opened.el('alley-enter').click()
    await vi.advanceTimersByTimeAsync(700)
    expect(opened.el('rooms-alley').dataset.phase).toBe('open')
    view?.unmount()
    view = null

    // Back from the room: the same alley, mounted again.
    const { el } = await mountAlley()
    expect(el('rooms-alley').dataset.phase).toBe('settling')
    expect(doorEl('ear').classList.contains('is-settling')).toBe(true)
    expect(lifted()).toEqual(['ear'])
    await vi.advanceTimersByTimeAsync(360)
    expect(el('rooms-alley').dataset.phase).toBe('rest')
    expect(doorEl('ear').classList.contains('is-settling')).toBe(false)
    expect(lifted()).toEqual([])
  })
})

describe('the Sing door clip', () => {
  it('has a source only while Sing is picked', async () => {
    // A src'd <video>, even paused, is a media pipeline and a metadata read
    // on every visit to the tab. The loop is loaded in the tap that wants it.
    const { el } = await mountAlley()
    const clip = el<HTMLVideoElement>('alley-clip')
    const load = vi.mocked(HTMLMediaElement.prototype.load)
    expect(clip.getAttribute('src')).toBeNull()

    el('alley-door-sing').click()
    expect(clip.getAttribute('src')).toMatch(/\.mp4$/u)
    load.mockClear()
    el('alley-door-piano').click()
    expect(clip.getAttribute('src')).toBeNull()
    expect(load.mock.contexts).toContain(clip)

    el('alley-door-sing').click()
    expect(clip.getAttribute('src')).not.toBeNull()
    el('alley-plate').click()
    expect(el('rooms-alley').dataset.phase).toBe('rest')
    expect(clip.getAttribute('src')).toBeNull()
  })

  it('fades its loop in once it plays, not as the door wakes', async () => {
    // Shown before it had a frame, the art was see-through, then cut hard
    // to the darker room a second or two later.
    const { el } = await mountAlley()
    el('alley-door-sing').click()
    const clip = el<HTMLVideoElement>('alley-clip')
    const art = clip.closest('.mp-alley__art')
    expect(el('rooms-alley').dataset.phase).toBe('alive')
    expect(art?.classList.contains('is-playing')).toBe(false)

    clip.dispatchEvent(new Event('playing'))
    expect(art?.classList.contains('is-playing')).toBe(true)

    // Its source taken away (another door): no frame until it plays again.
    clip.dispatchEvent(new Event('emptied'))
    expect(art?.classList.contains('is-playing')).toBe(false)
  })

  it('lets go of its source when an open is called off', async () => {
    const { el, nav } = await mountAlley()
    el('alley-door-sing').click()
    const clip = el<HTMLVideoElement>('alley-clip')
    Object.defineProperty(clip, 'paused', { value: false })
    el('alley-enter').click()
    await vi.advanceTimersByTimeAsync(150)

    expect(nav.cancelDoorOpen()).toBe(true)
    expect(clip.closest('[data-testid="alley-morph"]')).toBeNull()
    expect(clip.getAttribute('src')).toBeNull()
  })

  it('lets go of its source when the alley unmounts', async () => {
    const { el } = await mountAlley()
    el('alley-door-sing').click()
    const clip = el<HTMLVideoElement>('alley-clip')
    expect(clip.getAttribute('src')).not.toBeNull()
    const pause = vi.mocked(HTMLMediaElement.prototype.pause)
    const load = vi.mocked(HTMLMediaElement.prototype.load)
    pause.mockClear()
    load.mockClear()

    view?.unmount()
    view = null

    expect(pause.mock.contexts).toContain(clip)
    expect(clip.getAttribute('src')).toBeNull()
    expect(load.mock.contexts).toContain(clip)
  })

  it('is left to the open once the clone has covered', async () => {
    const { el } = await mountAlley()
    el('alley-door-sing').click()
    const clip = el<HTMLVideoElement>('alley-clip')
    // A clip that is playing is the one the open carries into its clone.
    Object.defineProperty(clip, 'paused', { value: false })
    el('alley-enter').click()
    expect(clip.closest('[data-testid="alley-morph"]')).not.toBeNull()
    // Covered: the room is navigated to and the alley unmounts under it.
    await vi.advanceTimersByTimeAsync(700)
    expect(el('rooms-alley').dataset.phase).toBe('open')

    view?.unmount()
    view = null

    expect(clip.getAttribute('src')).not.toBeNull()
  })
})

describe('the Sing door on a new install', () => {
  // The onboarding opens over the Sing room it leads to: from the pick, the
  // room's words are held, so none show as the door opens into it. On a
  // build that carries it: the tests' own folds the switch off.
  beforeEach(() => {
    vi.doMock('@/lib/native-build', async (importOriginal) => ({
      ...(await importOriginal<Record<string, unknown>>()),
      NATIVE_ONBOARDING: true,
    }))
  })

  afterEach(() => {
    vi.doUnmock('@/lib/native-build')
  })

  it("holds the room's words from the pick, and lets them go as the door goes back", async () => {
    const { el, words } = await mountAlley()
    const flag = await import('../onboarding/onboarding-flag')
    flag.settleOnboarding(false)

    el('alley-door-sing').click()
    expect(words.roomWordsHeld()).toBe(true)
    // Another door: let go.
    el('alley-door-ear').click()
    expect(words.roomWordsHeld()).toBe(false)

    el('alley-door-sing').click()
    expect(words.roomWordsHeld()).toBe(true)
    el('alley-plate').click()
    expect(words.roomWordsHeld()).toBe(false)
  })

  it('holds nothing once the onboarding is done', async () => {
    const { el, words } = await mountAlley()
    const flag = await import('../onboarding/onboarding-flag')
    flag.settleOnboarding(true)

    el('alley-door-sing').click()
    expect(words.roomWordsHeld()).toBe(false)
  })

  it('lets the words go when the alley goes, a door still picked', async () => {
    const { el, words } = await mountAlley()
    const flag = await import('../onboarding/onboarding-flag')
    flag.settleOnboarding(false)
    el('alley-door-sing').click()
    expect(words.roomWordsHeld()).toBe(true)

    view?.unmount()
    view = null

    expect(words.roomWordsHeld()).toBe(false)
  })
})

describe('the Sing door on a build without the onboarding', () => {
  // The store build: the switch folds the door's calls into the layer away,
  // so a new install's Sing door holds nothing (onboarding-fold.test.ts).
  it("holds none of the room's words", async () => {
    const { el, words } = await mountAlley()
    const flag = await import('../onboarding/onboarding-flag')
    flag.settleOnboarding(false)

    el('alley-door-sing').click()

    expect(words.roomWordsHeld()).toBe(false)
  })
})

describe('a door picked, then covered by the shell', () => {
  // The alley stays mounted under the More sheet and a pushed screen: only a
  // tab change unmounts it. The door's ambient and clip played on under
  // Settings for as long as it was up.
  const covers = [
    ['the More sheet', (shell: typeof RunShell) => shell.openMore()],
    [
      'a pushed screen',
      (shell: typeof RunShell) => shell.pushScreen('settings'),
    ],
  ] as const

  for (const [name, cover] of covers) {
    it(`goes back to rest, silent, under ${name}`, async () => {
      const { el, shell, ambientStop } = await mountAlley()
      el('alley-door-sing').click()
      expect(el('rooms-alley').dataset.phase).toBe('alive')
      const clip = el<HTMLVideoElement>('alley-clip')
      const pause = vi.mocked(HTMLMediaElement.prototype.pause)
      pause.mockClear()
      ambientStop().mockClear()

      cover(shell)

      expect(el('rooms-alley').dataset.phase).toBe('rest')
      expect(ambientStop()).toHaveBeenCalledTimes(1)
      expect(pause.mock.contexts).toContain(clip)
      expect(clip.getAttribute('src')).toBeNull()
      expect(el('alley-panel').classList.contains('is-shown')).toBe(false)
    })
  }

  it('reads every overlay the shell draws over a tab as covered', async () => {
    const { shell } = await mountAlley()
    expect(shell.shellCovered()).toBe(false)
    shell.openMore()
    expect(shell.shellCovered()).toBe(true)
    shell.closeMore()
    shell.pushScreen('settings')
    expect(shell.shellCovered()).toBe(true)
    shell.popScreen()
    expect(shell.shellCovered()).toBe(false)
  })
})

describe("the ambient's context", () => {
  it('is let go when the alley unmounts', async () => {
    const { el, ambientMade } = await mountAlley()
    el('alley-door-sing').click()
    const ambient = ambientMade()

    view?.unmount()
    view = null

    expect(ambient.dispose).toHaveBeenCalledTimes(1)
  })

  it('is suspect once the page comes back from the background', async () => {
    const { el, ambientMade } = await mountAlley()
    el('alley-door-sing').click()
    const ambient = ambientMade()
    const visibility = vi.spyOn(document, 'visibilityState', 'get')

    visibility.mockReturnValue('hidden')
    document.dispatchEvent(new Event('visibilitychange'))
    expect(ambient.recover).not.toHaveBeenCalled()
    visibility.mockReturnValue('visible')
    document.dispatchEvent(new Event('visibilitychange'))
    expect(ambient.recover).toHaveBeenCalledTimes(1)
  })
})

describe('the keyboard', () => {
  it('Escape puts a picked door back and fades its sound out', async () => {
    const { el } = await mountAlley()
    el('alley-door-sing').click()
    expect(el('rooms-alley').dataset.phase).toBe('alive')

    const escape = new KeyboardEvent('keydown', {
      key: 'Escape',
      cancelable: true,
    })
    window.dispatchEvent(escape)

    expect(el('rooms-alley').dataset.phase).toBe('rest')
    expect(escape.defaultPrevented).toBe(true)
    // Not <body>: the door the card was for.
    expect(document.activeElement).toBe(el('alley-door-sing'))
  })

  it('Back puts a picked door back, as Escape does, and never leaves', async () => {
    const { el, nav } = await mountAlley()
    el('alley-door-sing').click()
    expect(el('rooms-alley').dataset.phase).toBe('alive')
    const back = { canGoBack: true, back: vi.fn(), minimize: vi.fn() }

    expect(nav.performBack(back)).toBe('door-cleared')

    expect(el('rooms-alley').dataset.phase).toBe('rest')
    expect(back.back).not.toHaveBeenCalled()
    expect(back.minimize).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(el('alley-door-sing'))
  })

  it('Escape mid-open calls the open off, as Back does', async () => {
    const { el, store, nav } = await mountAlley()
    el('alley-door-sing').click()
    el('alley-enter').click()
    await vi.advanceTimersByTimeAsync(150)

    const escape = new KeyboardEvent('keydown', {
      key: 'Escape',
      cancelable: true,
    })
    window.dispatchEvent(escape)

    expect(escape.defaultPrevented).toBe(true)
    expect(el('rooms-alley').dataset.phase).toBe('rest')
    expect(document.querySelector('[data-testid="alley-morph"]')).toBeNull()
    // Enter went with the card at the start of the open: focus goes back to
    // the door that was opening, not left on <body>.
    await vi.advanceTimersByTimeAsync(0)
    expect(document.activeElement).toBe(el('alley-door-sing'))
    expect(store.roomArrivalHeld()).toBe(false)
    await vi.advanceTimersByTimeAsync(2000)
    expect(nav.goToTab).not.toHaveBeenCalled()
  })

  it('Back mid-open gives focus back to the door, as Escape does', async () => {
    const { el, nav } = await mountAlley()
    el('alley-door-sing').click()
    el('alley-enter').click()
    await vi.advanceTimersByTimeAsync(150)
    expect(document.activeElement).toBe(document.body)

    const back = { canGoBack: true, back: vi.fn(), minimize: vi.fn() }
    expect(nav.performBack(back)).toBe('door-open')
    await vi.advanceTimersByTimeAsync(0)
    expect(document.activeElement).toBe(el('alley-door-sing'))
  })

  it('a rail tab calling the open off keeps its own focus', async () => {
    const { el, nav } = await mountAlley()
    el('alley-door-sing').click()
    el('alley-enter').click()
    await vi.advanceTimersByTimeAsync(150)
    const tab = document.createElement('button')
    document.body.appendChild(tab)
    tab.focus()

    // What goToTab does: call the open off, then move the hash.
    nav.cancelDoorOpen()
    window.location.hash = '#/progress'
    await vi.advanceTimersByTimeAsync(0)
    expect(document.activeElement).toBe(tab)
  })

  it('Escape at rest is left to whoever else wants it', async () => {
    const { el } = await mountAlley()
    const escape = new KeyboardEvent('keydown', {
      key: 'Escape',
      cancelable: true,
    })
    window.dispatchEvent(escape)
    expect(escape.defaultPrevented).toBe(false)
    expect(el('rooms-alley').dataset.phase).toBe('rest')
  })

  it('is where the skip link goes while it is mounted', async () => {
    const { el, store } = await mountAlley()
    expect(store.nativeSkipTarget()).toBe(el('rooms-alley'))
    expect(el('rooms-alley').tabIndex).toBe(-1)

    view?.unmount()
    view = null
    expect(store.nativeSkipTarget()).toBeNull()
  })
})
