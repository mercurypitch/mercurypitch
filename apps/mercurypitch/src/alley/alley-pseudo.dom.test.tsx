// ============================================================
// The rooms alley in the pseudo-language: nothing left in plain English
// ============================================================
//
// The alley's headline, its title on a later visit, the mark's name, the
// doors' names, each door's card and Enter come through the language layer
// (alley.messages.ts, and alley.cloud.messages.ts for the Karaoke door's
// line on a build with Cloud), so a page in the pseudo-language shows none
// of them in plain English. A door's venue is a name kept in every language
// (src/features/rooms/room-names.ts): it reaches the page inside the door's
// message, as a value, so the sweep finds nothing left at all. A door's
// name holds the room's name and its line, each a message of its own, so
// the sweep is the one that reads a message within a message
// (src/tests/helpers/pseudo-sweep.ts). The alley's state and the welcome
// flag are module state: every case imports a fresh copy of each, and of
// the language layer with them.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import type { RenderedShell } from '../shell/render-for-test'
import { renderShell } from '../shell/render-for-test'
import type * as ShellNavigation from '../shell/shell-navigation'

vi.mock('@irchiinnuss/mobile-runtime/platform', () => ({
  hapticTap: vi.fn(async () => undefined),
}))

vi.mock('../shell/shell-navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof ShellNavigation>()),
  goToTab: vi.fn(),
}))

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

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

const FIVE = ['ear', 'piano', 'karaoke', 'sing', 'guitar'] as const

let view: RenderedShell | null = null

/** The alley, fresh, in the pseudo-language; `seen` as on a later visit. */
async function mountAlley(seen = false) {
  const { setAppLocale } = await import('@/lib/i18n/locale')
  setAppLocale('en-XA')
  const welcome = await import('./alley-welcome')
  if (seen) welcome.markWelcomeSeen()
  const { RoomsAlley } = await import('./RoomsAlley')
  view = renderShell(() => <RoomsAlley />)
  const el = (testid: string): HTMLElement => {
    const found = view?.container.querySelector<HTMLElement>(
      `[data-testid="${testid}"]`,
    )
    if (found === null || found === undefined) throw new Error(`${testid}?`)
    return found
  }
  return { el, welcome }
}

beforeEach(() => {
  vi.resetModules()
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

describe('the alley in the pseudo-language', () => {
  it("welcomes a first visit and names every door in the layer's words", async () => {
    const { el } = await mountAlley()

    expect(el('alley-headline').textContent).toMatch(PSEUDO)
    expect(el('alley-subline').textContent).toMatch(PSEUDO)
    for (const key of FIVE) {
      expect(el(`alley-door-${key}`).getAttribute('aria-label')).toMatch(PSEUDO)
    }
    expect(plainEnglish(el('rooms-alley'))).toEqual([])
  })

  it("titles a later visit in the layer's words", async () => {
    const { el } = await mountAlley(true)

    expect(el('alley-title').textContent).toMatch(PSEUDO)
    expect(plainEnglish(el('rooms-alley'))).toEqual([])
  })

  it.each(FIVE)(
    "%s: its card and Enter say it in the layer's words",
    async (key) => {
      const { el } = await mountAlley()
      el(`alley-door-${key}`).click()

      expect(el('alley-name').textContent).toMatch(PSEUDO)
      expect(el('alley-line').textContent).toMatch(PSEUDO)
      expect(el('alley-enter').textContent).toMatch(PSEUDO)
      expect(plainEnglish(el('alley-panel'))).toEqual([])
    },
  )

  it("says what still works offline, on a first launch, in the layer's words", async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    const { welcome } = await mountAlley()

    expect(welcome.firstLaunchOfflineWords()).toMatch(PSEUDO)
  })
})
