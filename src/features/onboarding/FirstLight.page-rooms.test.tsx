// ============================================================
// First Light, left for a room that is a page of its own
// ============================================================
//
// Karaoke Night, the Voice Mirror and the lessons are documents. The flow is
// over for the device at once and stays drawn until the room's page is here:
// closed first, it set Home's tour chip loading, WebKit dropped that, and the
// reload that followed led to Home and not to the room (page-leave.ts).

import { cleanup, fireEvent, render, waitFor, within, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./StarField', async () =>
  (await import('./FirstLight.fixture')).fake.starField(),
)
vi.mock('@/features/onboarding/funnel', async (importOriginal) =>
  (await import('./FirstLight.fixture')).fake.funnel(importOriginal),
)
vi.mock('@/stores/promo-store', async () =>
  (await import('./FirstLight.fixture')).fake.promoStore(),
)
vi.mock('@/stores/launch-gift-store', async () =>
  (await import('./FirstLight.fixture')).fake.giftStore(),
)
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) =>
  (await import('./FirstLight.fixture')).fake.gpuGate(importOriginal),
)
vi.mock('@/stores/app-store', async (importOriginal) =>
  (await import('./FirstLight.fixture')).fake.appStore(importOriginal),
)

import { forgetLeaving, isLeaving } from '@/lib/page-leave'
import { flowOpen, openBeat, resetOnboarding } from '@/stores/onboarding-store'
import { setShowWelcome, showWelcome } from '@/stores/ui-store'
import { FirstLight } from './FirstLight'

let browser: { href: string; assign: (to: string) => void }

async function onTheMap(replay: boolean): Promise<HTMLElement> {
  render(() => <FirstLight replay={replay} />)
  openBeat('map')
  const map = (): HTMLElement | null =>
    document.querySelector<HTMLElement>('[data-beat="map"]')
  await waitFor(() => expect(map()).not.toBeNull())
  browser = { href: '', assign: (to) => void (browser.href = to) }
  vi.stubGlobal('location', browser)
  return map() as HTMLElement
}

const backShowsThePage = (): void => {
  window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))
}

beforeEach(() => {
  localStorage.clear()
  resetOnboarding()
  forgetLeaving()
  setShowWelcome(true)
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  resetOnboarding()
  forgetLeaving()
})

describe('a room of the Map that is a page', () => {
  it.each([
    ['Karaoke Night', '[data-room="karaoke"]', '/karaoke-night'],
    ['the Voice Mirror', null, '/mirror'],
  ])(
    'is gone to with the flow drawn, and Back shows the app: %s',
    async (_, room, href) => {
      const map = await onTheMap(false)

      fireEvent.click(
        room === null
          ? within(map).getByRole('button', { name: /Voice Mirror/u })
          : (map.querySelector(room) as HTMLElement),
      )

      expect(browser.href).toBe(href)
      expect(isLeaving()).toBe(true)
      expect(flowOpen()).toBe(true)
      expect(showWelcome()).toBe(false)
      backShowsThePage()
      expect(flowOpen()).toBe(false)
    },
  )

  it('spends no first run on a replay', async () => {
    const map = await onTheMap(true)

    fireEvent.click(map.querySelector('[data-room="karaoke"]') as HTMLElement)

    expect(browser.href).toBe('/karaoke-night')
    expect(showWelcome()).toBe(true)
    backShowsThePage()
    expect(flowOpen()).toBe(false)
  })
})
