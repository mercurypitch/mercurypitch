// ============================================================
// The website's menus, in the pseudo-language
// ============================================================
//
// Every screen of menus.fixture.tsx, opened in English and turned with it
// up: each line of it comes through the language layer. The walk is held to
// every message of the modules it opens, so one that no screen shows is named
// here with its reason.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/use-viewport', async (original) => ({
  ...(await original<object>()),
  isNarrow: () => true,
}))
vi.mock('@/features/sidebar/sidebar-registry', () => ({
  SIDEBAR_PANELS: {},
  sidebarPanelIdsFor: () => [],
}))

vi.mock('@/components/app-nav.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:app-nav',
    'APP_NAV',
    original,
  ),
)
vi.mock('@/components/mobile/desktop-hint.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:desktop-hint',
    'DESKTOP_HINT',
    original,
  ),
)
vi.mock('@/lib/tab-names.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:tab-names',
    'TAB_NAMES',
    original,
  ),
)

import { TAB_EXERCISES } from '@/features/tabs/constants'
import { showcaseStops } from '@/features/tours/coach/showcase-stops'
import { setAppLocale } from '@/lib/i18n/locale'
import { tabName } from '@/lib/tab-names'
import { answerTourAsk, provideTourDetour, tourAsk } from '@/lib/tour-screen'
import { startPageTour } from '@/stores/app-store'
import { notifications } from '@/stores/notifications-store'
import { turned } from './helpers/language-turned'
import { forgetAsked, neverAsked } from './helpers/messages-asked'
import { holdsPlain } from './helpers/plain-letters'
import type { Screen } from './menus.fixture'
import { clearAway, copyTheLink, rowFullOfEnglish, SCREENS, } from './menus.fixture'

const EVERY = Object.keys(SCREENS) as Screen[]

beforeEach(() => {
  clearAway()
  setAppLocale('en')
})
afterEach(clearAway)

describe('the website’s menus, in the pseudo-language', () => {
  it.each(EVERY)('turns %s', async (name) => {
    const [before, after, plain] = turned(await SCREENS[name]())
    expect(before).toBeGreaterThan(0)
    expect(after).toBe(before)
    expect(plain).toEqual([])
  })

  it('measures the row again once its names are longer', async () => {
    const bar = await rowFullOfEnglish()
    expect(bar.querySelector('.tabs-icon-only')).toBeNull()

    setAppLocale('en-XA')

    await vi.waitFor(() =>
      expect(bar.querySelector('.tabs-icon-only')).not.toBeNull(),
    )
  })

  it('leaves the ids that a browser test looks for as they are', async () => {
    setAppLocale('en-XA')
    const bar = await SCREENS['the row at the top']()
    expect(
      [...bar.querySelectorAll('[data-testid^="tab-overflow-"]')].map((dots) =>
        dots.getAttribute('data-testid'),
      ),
    ).toEqual([
      'tab-overflow-you',
      'tab-overflow-practice',
      'tab-overflow-play',
      'tab-overflow-create',
    ])
  })

  it('lets the tour of the phone’s bar find the sheet behind More', async () => {
    setAppLocale('en-XA')
    const sheet = await SCREENS['the sheet behind More']()
    const more = showcaseStops({ phone: true, scope: 'all', mode: 'advanced' })
      .map((stop) => stop.opens)
      .at(-1)
    expect(sheet.matches(more ?? 'nothing')).toBe(true)
  })

  it('turns what is said once the address is copied', async () => {
    setAppLocale('en-XA')
    await copyTheLink()
    await vi.waitFor(() => expect(notifications()).toHaveLength(1))
    expect(
      notifications().filter((notice) => holdsPlain(notice.message)),
    ).toEqual([])
  })

  it('names the tab a tour is of as its tab does', () => {
    setAppLocale('en-XA')
    const takeBack = provideTourDetour((of) =>
      of === TAB_EXERCISES
        ? { name: 'Long Note', close: () => undefined }
        : null,
    )
    startPageTour(TAB_EXERCISES)
    // The words around the name are the tours' own, and still in English.
    expect(tourAsk()?.tour).toBe(`the ${tabName(TAB_EXERCISES)} tour`)
    expect(holdsPlain(tabName(TAB_EXERCISES))).toBe(false)
    answerTourAsk(false)
    takeBack()
  })

  it('has no message that none of these shows', async () => {
    forgetAsked()
    for (const name of EVERY) {
      await SCREENS[name]()
      clearAway()
    }
    await copyTheLink()
    await vi.waitFor(() => expect(notifications()).toHaveLength(1))

    const left = [
      'i18n:app-nav',
      'i18n:desktop-hint',
      'i18n:tab-names',
    ].flatMap((id) => neverAsked(id).map((key) => `${id} ${key}`))
    expect(left).toEqual([
      // A door in the sheet behind More hands its link this line to say while
      // the room opens, but the sheet closes as the door is pressed.
      'i18n:app-nav opening.piano',
      'i18n:app-nav opening.guitar',
    ])
  })
})
