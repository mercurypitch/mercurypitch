// ============================================================
// Console side — how the Content Studio's navigation stands: names, icons or hidden
// ============================================================
//
// The width and the pointer say which layout there is. On a PC the owner picks
// names, icons or nothing, and the browser remembers it. A finger cannot point
// at an icon to read its name, so a tablet has the name under each icon, and a
// phone has one strip that opens all the sections in a sheet. Hidden, the side
// slides over the page; so does the sheet.

import type { Accessor } from 'solid-js'
import { createEffect, createSignal, on } from 'solid-js'
import { createPersistedSignal } from '@/lib/storage'
import { createReactiveMatch, SHORT_TOUCH_LANDSCAPE_QUERY, } from '@/lib/use-viewport'

const CHOICES = ['auto', 'names', 'icons', 'hidden'] as const

/** What the owner picked; `auto` until they have. */
export type SideChoice = (typeof CHOICES)[number]
export type ConsoleLayout = 'pc' | 'tablet' | 'phone'
/** What is on screen: `captions` is a tablet's, `sheet` a phone's. */
export type SideView = 'names' | 'icons' | 'captions' | 'hidden' | 'sheet'

export const SIDE_CHOICE_KEY = 'mp_admin_console_side'

const PHONE_QUERY = `(max-width: 767px), ${SHORT_TOUCH_LANDSCAPE_QUERY}`
const TABLET_QUERY = '(max-width: 1023px), (hover: none)'
const NAMES_FIT_QUERY = '(min-width: 1440px)'

export function sideView(
  layout: ConsoleLayout,
  choice: SideChoice,
  namesFit: boolean,
): SideView {
  if (layout === 'phone') return 'sheet'
  if (choice === 'hidden') return 'hidden'
  if (layout === 'tablet') return 'captions'
  if (choice === 'auto') return namesFit ? 'names' : 'icons'
  return choice
}

/** The choice that brings a hidden side back to stay. */
export const shownChoice = (layout: ConsoleLayout): SideChoice =>
  layout === 'tablet' ? 'auto' : 'names'

/** What the `[` key picks; null where there is nothing to fold. */
export function foldedChoice(
  view: SideView,
  layout: ConsoleLayout,
): SideChoice | null {
  if (view === 'sheet') return null
  if (view === 'hidden') return shownChoice(layout)
  if (view === 'captions') return 'hidden'
  return view === 'names' ? 'icons' : 'names'
}

/**
 * Whether a key press is the bare `[`. Many European layouts type it with
 * AltGr, which arrives as Alt and on Windows as Ctrl with Alt, so only Ctrl on
 * its own and the command key make it somebody else's shortcut.
 */
export function isFoldKey(event: KeyboardEvent): boolean {
  if (event.key !== '[' || event.repeat || event.isComposing) return false
  if (event.metaKey) return false
  return !event.ctrlKey || event.altKey || event.getModifierState('AltGraph')
}

/** Whether a key press belongs to what somebody is typing. */
export const isTyping = (target: EventTarget | null): boolean =>
  target instanceof Element &&
  target.closest(
    'input, textarea, select, [contenteditable]:not([contenteditable="false"])',
  ) !== null

/** How a side that lies over the page came there. */
export type SideOpened = 'press' | 'edge'

export interface ConsoleSideState {
  layout: Accessor<ConsoleLayout>
  view: Accessor<SideView>
  /** Set while the hidden side, or the sheet, lies over the page. */
  over: Accessor<SideOpened | null>
  setOver: (opened: SideOpened | null) => void
  choose: (choice: SideChoice) => void
}

export function createConsoleSide(): ConsoleSideState {
  const phone = createReactiveMatch(PHONE_QUERY)
  const tablet = createReactiveMatch(TABLET_QUERY)
  const namesFit = createReactiveMatch(NAMES_FIT_QUERY)
  const [choice, setChoice] = createPersistedSignal<SideChoice>(
    SIDE_CHOICE_KEY,
    'auto',
    {
      validator: (value): value is SideChoice =>
        CHOICES.some((known) => known === value),
    },
  )
  const [opened, setOpened] = createSignal<SideOpened | null>(null)

  const layout = (): ConsoleLayout =>
    phone() ? 'phone' : tablet() ? 'tablet' : 'pc'
  const view = (): SideView => sideView(layout(), choice(), namesFit())
  const over = (): SideOpened | null =>
    view() === 'hidden' || view() === 'sheet' ? opened() : null

  // Turned or resized while it lay over the page, it does not come back open.
  createEffect(on(view, () => setOpened(null), { defer: true }))

  return {
    layout,
    view,
    over,
    setOver: (next) => setOpened(next),
    choose: (next) => setChoice(next),
  }
}
