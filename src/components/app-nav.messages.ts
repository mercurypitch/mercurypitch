// ============================================================
// The website's menus, the messages: the row of tabs, a phone's bar
// ============================================================
//
// TRANSLATOR NOTE. The words around the names of the pages, which stand in
// src/lib/tab-names.messages.ts with what each page is.
//
// On a wide window the tabs are a row at the top, in four groups, each with
// its name over it. A press on that name folds the group to the one tab in
// use. What a group has no room for is in a small menu behind "...". On a
// phone four tabs and More stand in a bar at the foot, and More brings up a
// sheet with the other pages, one to a row.
//
// Drum Night, Piano Night and Guitar Night are names, as Karaoke Night is:
// rooms with a page of their own, outside the app. Their doors stand among
// the tabs and look alike, so each says that it leads out.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── The row at the top ──
  // The tip over a group's name: what a press on it does. {group} is that
  // name, "You" or "Practice", as tab-names.messages.ts has it.
  expand: 'Expand {group}',
  collapse: 'Collapse {group}',
  // The "..." at the end of a group, to a screen reader, and the small menu
  // it opens.
  moreOf: 'More {group} tabs',

  // ── The door to Drum Night in that row ──
  // It stands after Guitar and has the room of a tab's name.
  drums: 'Drums',
  // The same row to a screen reader. It begins with the word one sees, which
  // is what a singer says who works the page by voice.
  openDrumRoom: 'Drums: open Drum Night room',
  // The tip, where the row shows pictures alone.
  drumRoom: 'Drum Night room',

  // ── A phone's bar and its sheet ──
  // The bar, to a screen reader.
  bar: 'Primary navigation',
  // Under three dots, the last in the bar.
  more: 'More',
  // The same button to a screen reader, and the sheet it brings up.
  moreTabs: 'More tabs',

  // ── The doors to the three rooms, as rows of that sheet ──
  room: select({
    drum: 'Drum Night',
    piano: 'Piano Night',
    guitar: 'Guitar Night',
  }),
  // In small letters under the room's name.
  openRoom: 'Open the standalone room',
  // To a screen reader. `{room}` is one of the three.
  openRoomName: '{room}: open standalone room',
  // To a screen reader, from the press on a door until its page is there. To
  // the eye a small wheel turns meanwhile.
  opening: select({
    drum: 'Opening Drum Night…',
    piano: 'Opening Piano Night…',
    guitar: 'Opening Guitar Night…',
  }),
} as const

export type AppNavMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web app:
 *
 *   more       56 px of Inter 600 at 9.6 px (5.4 px a letter), in a phone's
 *              bar at 320 px wide
 *   drums      stands in the row at the top like a page's name, and has the
 *              same limit (tab-names.messages.ts)
 */
const BUDGETS = {
  drums: 13,
  more: 10,
} as const

export const APP_NAV = /* @__PURE__ */ defineCopy(
  'i18n:app-nav',
  EN,
  {
    es: () => import('./app-nav.messages.es'),
    de: () => import('./app-nav.messages.de'),
    fr: () => import('./app-nav.messages.fr'),
    it: () => import('./app-nav.messages.it'),
    hr: () => import('./app-nav.messages.hr'),
  },
  { budgets: BUDGETS },
)
