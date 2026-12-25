import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TAB_GUITAR, TAB_PIANO } from '@/features/tabs/constants'
import type { RenderedShell } from '../shell/render-for-test'
import { renderShell } from '../shell/render-for-test'
import type * as ShellNavigation from '../shell/shell-navigation'
import type * as AlleyOnboarding from './alley-onboarding'

// Every door in the alley opens (App Review 2.1: a store build shows no
// placeholder). Sing, Karaoke and the Ear Lab grow into their room's picture;
// Piano and Guitar open tabs that draw none, so they go straight there, as
// More does. The painted drum kit is scenery, and a tap on it is a tap on
// the plate. The alley's state and the welcome flag are module state: every
// case imports a fresh copy of each.

vi.mock('@irchiinnuss/mobile-runtime/platform', () => ({
  hapticTap: vi.fn(async () => undefined),
}))

vi.mock('../shell/shell-navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof ShellNavigation>()),
  goToTab: vi.fn(),
}))

// The real bridge to the onboarding, watched: Enter tells it which tab.
vi.mock('./alley-onboarding', async (importOriginal) => {
  const real = await importOriginal<typeof AlleyOnboarding>()
  return { ...real, onboardingForEntry: vi.fn(real.onboardingForEntry) }
})

class FakeResizeObserver {
  observe(): void {}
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

const FIVE = ['ear', 'piano', 'karaoke', 'sing', 'guitar']

let view: RenderedShell | null = null

async function mountAlley() {
  const alley = await import('./RoomsAlley')
  const welcome = await import('./alley-welcome')
  const store = await import('@/stores/native-shell-store')
  const nav = await import('../shell/shell-navigation')
  const onboarding = await import('./alley-onboarding')
  const Alley = alley.RoomsAlley
  view = renderShell(() => <Alley />)
  const find = <T extends Element = HTMLElement>(testid: string): T | null =>
    view?.container.querySelector<T>(`[data-testid="${testid}"]`) ?? null
  const el = <T extends Element = HTMLElement>(testid: string): T => {
    const found = find<T>(testid)
    if (found === null) throw new Error(`${testid}?`)
    return found
  }
  // jsdom lays nothing out: the alley's box is the 393 x 852 screen, so a
  // tap on the one surface lands where the door layout says a door is.
  el('rooms-alley').getBoundingClientRect = () =>
    ({ left: 0, top: 0, width: 393, height: 852 }) as DOMRect
  const tapAt = (x: number, y: number): void => {
    el('alley-hit').dispatchEvent(
      new MouseEvent('click', { bubbles: true, clientX: x, clientY: y }),
    )
  }
  const phase = (): string => el('rooms-alley').dataset.phase ?? ''
  return { el, find, welcome, store, nav, onboarding, tapAt, phase }
}

const lifted = (): string[] =>
  [...document.querySelectorAll<HTMLElement>('.mp-alley__door.is-lifted')].map(
    (door) => door.dataset.door ?? '',
  )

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

describe('the five doors', () => {
  it('draws a door and a key for each room that opens, and none for Drums', async () => {
    const { el } = await mountAlley()
    const alley = el('rooms-alley')
    expect(
      [...alley.querySelectorAll<HTMLElement>('.mp-alley__door')].map(
        (door) => door.dataset.door,
      ),
    ).toEqual(FIVE)
    expect(
      [...alley.querySelectorAll<HTMLElement>('.mp-alley__key')].map(
        (key) => key.dataset.door,
      ),
    ).toEqual(FIVE)
  })

  it.each(FIVE)('%s: its card has Enter and no eyebrow', async (key) => {
    const { el, find, phase } = await mountAlley()
    el(`alley-door-${key}`).click()
    expect(phase()).toBe('alive')
    expect(el('alley-enter').textContent).toBe('Enter')
    expect(find('alley-eyebrow')).toBeNull()
    expect(el('alley-card').textContent).not.toMatch(/soon/iu)
  })

  it('marks no door locked, and keeps no shade to dim one with', async () => {
    const { el } = await mountAlley()
    const alley = el('rooms-alley')
    expect(alley.querySelectorAll('[data-locked]')).toHaveLength(0)
    expect(alley.querySelectorAll('.mp-alley__shade')).toHaveLength(0)
    expect(alley.querySelectorAll('.is-dim')).toHaveLength(0)
  })

  it('says nothing is coming, in its words or its accessible names', async () => {
    const { el } = await mountAlley()
    const alley = el('rooms-alley')
    const said = [
      alley.textContent ?? '',
      ...[...alley.querySelectorAll('[aria-label]')].map(
        (node) => node.getAttribute('aria-label') ?? '',
      ),
    ]
    for (const words of said) {
      expect(words).not.toMatch(/\bsoon\b|on the way|to come/iu)
    }
    expect(el('alley-door-piano').getAttribute('aria-label')).toBe(
      'Piano, Afterglow Studio. Falling notes. Play along.',
    )
    expect(el('alley-door-guitar').getAttribute('aria-label')).toBe(
      'Guitar, Velvet Rehearsal. Your tabs, bar by bar.',
    )
  })
})

describe('the Piano and Guitar doors', () => {
  it.each([
    ['piano', TAB_PIANO],
    ['guitar', TAB_GUITAR],
  ] as const)(
    '%s: Enter opens its tab at once, with nothing grown and nothing held',
    async (key, tab) => {
      const { el, find, welcome, store, nav, onboarding, phase } =
        await mountAlley()
      el(`alley-door-${key}`).click()
      expect(nav.goToTab).not.toHaveBeenCalled()
      expect(welcome.welcomeSeen()).toBe(false)

      el('alley-enter').click()

      // No timer has run: there is no room picture to wait for.
      expect(nav.goToTab).toHaveBeenCalledTimes(1)
      expect(nav.goToTab).toHaveBeenCalledWith(tab)
      expect(onboarding.onboardingForEntry).toHaveBeenCalledWith(tab)
      expect(document.querySelector('[data-testid="alley-morph"]')).toBeNull()
      expect(store.roomArrivalHeld()).toBe(false)
      // The alley is where any opened door leaves it, and the tab was
      // reached: the welcome is over.
      expect(phase()).toBe('open')
      expect(el('rooms-alley').dataset.door).toBe(key)
      expect(find('alley-card')).toBeNull()
      expect(welcome.welcomeSeen()).toBe(true)

      // Nothing follows later: no second navigation, no hold.
      await vi.advanceTimersByTimeAsync(3000)
      expect(nav.goToTab).toHaveBeenCalledTimes(1)
      expect(store.roomArrivalHeld()).toBe(false)
    },
  )

  it('opens on a second tap of the door, the same as Enter', async () => {
    const { el, nav } = await mountAlley()
    el('alley-door-guitar').click()
    el('alley-door-guitar').click()
    expect(nav.goToTab).toHaveBeenCalledWith(TAB_GUITAR)
  })

  it('leaves nothing for Back or a rail tab to call off', async () => {
    const { el, nav } = await mountAlley()
    el('alley-door-piano').click()
    el('alley-enter').click()
    expect(nav.cancelDoorOpen()).toBe(false)
  })

  it('settles the door when the alley comes back, then rests', async () => {
    const opened = await mountAlley()
    opened.el('alley-door-piano').click()
    opened.el('alley-enter').click()
    expect(opened.phase()).toBe('open')
    view?.unmount()
    view = null

    // Back from the Piano tab: the same alley, mounted again.
    const { phase } = await mountAlley()
    expect(phase()).toBe('settling')
    expect(lifted()).toEqual(['piano'])
    await vi.advanceTimersByTimeAsync(360)
    expect(phase()).toBe('rest')
    expect(lifted()).toEqual([])
  })

  it('puts focus on the card when picked, and back on the door on Escape', async () => {
    const { el, phase } = await mountAlley()
    el('alley-door-guitar').click()
    await vi.advanceTimersByTimeAsync(0)
    expect(document.activeElement).toBe(el('alley-card'))

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(phase()).toBe('rest')
    expect(document.activeElement).toBe(el('alley-door-guitar'))
  })
})

describe('a tap on the painted drum kit', () => {
  // At 393 x 852 the kit's opening runs from x 85.9 to 130.8, between the
  // Piano door (38.2 to 74.2) and the Karaoke door (145.2 to 201.3).
  it('selects nothing', async () => {
    const { find, tapAt, phase } = await mountAlley()
    tapAt(108, 450)
    expect(phase()).toBe('rest')
    expect(lifted()).toEqual([])
    expect(find('alley-card')).toBeNull()
  })

  it('puts a picked door back, as a tap on the plate does', async () => {
    const { el, find, tapAt, phase } = await mountAlley()
    el('alley-door-sing').click()
    expect(phase()).toBe('alive')

    tapAt(108, 450)

    expect(phase()).toBe('rest')
    expect(lifted()).toEqual([])
    expect(find('alley-card')).toBeNull()
  })

  it('leaves the doors beside it taking their own taps', async () => {
    const { el, tapAt } = await mountAlley()
    tapAt(56, 450)
    expect(el('rooms-alley').dataset.door).toBe('piano')
    tapAt(173, 450)
    expect(el('rooms-alley').dataset.door).toBe('karaoke')
    expect(lifted()).toEqual(['karaoke'])
  })
})

describe('the first run', () => {
  it('names the rooms that are open under the headline, and promises no more', async () => {
    const { el } = await mountAlley()
    expect(el('alley-headline').textContent).toBe('Pick a room. Make a sound.')
    expect(el('alley-subline').textContent).toBe(
      'Open tonight: Sing, Karaoke, Ear Lab, Piano and Guitar.',
    )
  })
})
