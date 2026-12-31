// ============================================================
// The website's menus, state by state
// ============================================================
//
// The row of tabs at the top of a wide window with the "…" menu each group
// folds into, the bar at the foot of a phone with the sheet behind More, and
// the shell of the panel at the side. The English pins and the
// pseudo-language walk read the same screens.
//
// A test that uses this mocks `isNarrow` (the phone's bar draws on nothing
// wider) and the side panel's registry, whose panels are drawn one by one in
// side-panels.fixture.tsx.

import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import { vi } from 'vitest'
import { AppNavTabs } from '@/components/AppNavTabs'
import { AppSidebar } from '@/components/AppSidebar'
import { BottomTabBar } from '@/components/mobile/BottomTabBar'
import { DesktopHint } from '@/components/mobile/DesktopHint'
import type { ActiveTab, PracticeScope, UiMode, } from '@/features/tabs/constants'
import { TAB_HOME, TAB_SETTINGS } from '@/features/tabs/constants'
import { appLocale } from '@/lib/i18n/locale'
import { platform } from '@/lib/platform'
import { tabName } from '@/lib/tab-names'
import { loadExperimentalFeatures, resetExperimentalFeaturesStoreForTests, } from '@/stores/experimental-features-store'
import { resetNotifications } from '@/stores/notifications-store'
import { setPracticeScope, setUiMode } from '@/stores/settings-store'
import { setActiveTab } from '@/stores/ui-store'

const nothing = (): void => undefined

/** Puts back what a screen left behind it. Call it before and after each. */
export function clearAway(): void {
  cleanup()
  vi.restoreAllMocks()
  resetExperimentalFeaturesStoreForTests()
  resetNotifications()
  localStorage.clear()
  setPracticeScope('all')
  setUiMode('advanced')
  setActiveTab(TAB_HOME)
}

const query = (root: ParentNode, selector: string): HTMLElement => {
  const found = root.querySelector<HTMLElement>(selector)
  if (found === null) throw new Error(`nothing here is ${selector}`)
  return found
}

interface Shown {
  scope?: PracticeScope
  mode?: UiMode
  active?: ActiveTab
  /** The experimental Studio tab, which names the last group. */
  studio?: boolean
}

// ── The row at the top ──

const topBar = async (shown: Shown = {}): Promise<HTMLElement> => {
  setPracticeScope(shown.scope ?? 'all')
  setUiMode(shown.mode ?? 'advanced')
  if (shown.studio === false) {
    await loadExperimentalFeatures({
      base: 'https://api.test',
      fetcher: async () =>
        Promise.resolve(Response.json({ studio: false }) as Response),
    })
  }
  return render(() => (
    <AppNavTabs
      activeTab={() => shown.active ?? TAB_HOME}
      handleTabChange={nothing}
      tabLabel={tabName}
    />
  )).container
}

/** A window that holds the row's pictures, and its names beside them only
 *  where they fit. Hands back what measures them. */
const narrowWindow = (namesFit: () => boolean) => {
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(1000)
  return vi
    .spyOn(Element.prototype, 'getBoundingClientRect')
    .mockImplementation(() => {
      const pictures = document.querySelector('.tabs-icon-only') !== null
      const width = pictures || namesFit() ? 100 : 400
      return { width, height: 40 } as DOMRect
    })
}

const drawsPictures = async (bar: HTMLElement): Promise<HTMLElement> => {
  await vi.waitFor(() => query(bar, '.tabs-icon-only'))
  return bar
}

/** The row in a window that its English names fill: no longer ones fit. */
export const rowFullOfEnglish = async (): Promise<HTMLElement> => {
  const measured = narrowWindow(() => appLocale() === 'en')
  const bar = await topBar()
  await vi.waitFor(() => {
    if (measured.mock.calls.length === 0) throw new Error('not measured yet')
  })
  return bar
}

/** Opens the "…" of a group, and hands back the menu behind it. */
const menuOf = async (group: string, shown?: Shown): Promise<HTMLElement> => {
  const bar = await topBar(shown)
  fireEvent.click(
    query(bar, `[data-tab-group="${group}"] .tab-overflow-trigger`),
  )
  return query(document, '[role="menu"]')
}

// ── The phone's bar, and the sheet behind More ──

const phoneBar = (scope: PracticeScope, mode: UiMode): HTMLElement => {
  setPracticeScope(scope)
  setUiMode(mode)
  return render(() => (
    <BottomTabBar
      activeTab={() => TAB_HOME}
      handleTabChange={nothing}
      tabLabel={tabName}
    />
  )).container
}

const moreSheet = (scope: PracticeScope, mode: UiMode): HTMLElement => {
  fireEvent.click(
    query(phoneBar(scope, mode), '[data-tour="mobile-tabbar-more"]'),
  )
  return query(document, '[role="dialog"]')
}

/** Follows a door to a room that is a page of its own, and hands back the door
 *  as it waits for that page. */
const opening = (root: HTMLElement, door: string): HTMLElement => {
  const link = query(root, `[data-testid="${door}"]`)
  // Once the door has heard the press, this page stays: jsdom has no other.
  window.addEventListener('click', (event) => event.preventDefault(), {
    once: true,
  })
  fireEvent.click(link)
  return link
}

// ── The panel at the side ──

const side = (shown: { tab: ActiveTab; collapsed?: boolean }): HTMLElement => {
  setActiveTab(shown.tab)
  return render(() => (
    <AppSidebar
      melody={() => []}
      currentNoteIndex={() => -1}
      noteResults={() => []}
      isPlaying={() => false}
      collapsed={shown.collapsed}
    />
  )).container
}

/** Every screen, by what it shows. */
export const SCREENS = {
  'the row at the top': () => topBar(),
  'the row at the top without Studio': () => topBar({ studio: false }),
  'the row at the top in the simple mode': () => topBar({ mode: 'simple' }),
  'the row at the top with You closed': async () => {
    const bar = await topBar()
    fireEvent.click(query(bar, '[data-tab-group="you"] .tab-group-label'))
    return bar
  },
  'the row at the top as pictures': async () => {
    narrowWindow(() => false)
    return drawsPictures(await topBar())
  },
  'the row at the top as pictures, for a guitarist': async () => {
    narrowWindow(() => false)
    return drawsPictures(await topBar({ scope: 'guitar' }))
  },
  'the menu of You': () => menuOf('you'),
  'the menu of Practice': () => menuOf('practice'),
  'the menu of Play': () => menuOf('play'),
  'the menu of Create': () => menuOf('studio'),
  'the door to Drum Night as it opens': async () =>
    opening(await topBar(), 'nav-drum-night'),
  'the phone’s bar': () => phoneBar('all', 'advanced'),
  'the phone’s bar for a pianist': () => phoneBar('piano', 'advanced'),
  'the phone’s bar for a guitarist': () => phoneBar('guitar', 'advanced'),
  'the sheet behind More': () => moreSheet('all', 'advanced'),
  'the sheet behind More for a guitarist': () =>
    moreSheet('guitar', 'advanced'),
  'the panel at the side': () => side({ tab: TAB_HOME }),
  'the panel at the side of a page without a tour': () =>
    side({ tab: TAB_SETTINGS }),
  'the panel at the side, closed': () =>
    side({ tab: TAB_HOME, collapsed: true }),
} satisfies Record<string, () => HTMLElement | Promise<HTMLElement>>

export type Screen = keyof typeof SCREENS

/** Presses the button under the line about the desktop, with a share that
 *  works, and waits until it is answered. */
export const copyTheLink = async (): Promise<void> => {
  const share = vi.spyOn(platform, 'share').mockResolvedValue(true)
  const { container } = render(() => <DesktopHint />)
  fireEvent.click(query(container, 'button'))
  await vi.waitFor(() => {
    if (share.mock.calls.length === 0) throw new Error('nothing was shared')
  })
  await Promise.resolve()
}
