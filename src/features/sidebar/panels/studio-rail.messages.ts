// ============================================================
// The side panel beside Studio, the messages
// ============================================================
//
// TRANSLATOR NOTE. In Studio a singer records a song of their own, voice by
// voice. The side panel lists the songs made so far, to change from one to
// another. Each is a row: its name, the day it was last worked on, and small
// labels under them.
//
//   a lane   one recorded voice or instrument, drawn as a strip of its own
//            under the others. Studio is the page's name

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // The heading, and the list under it to a screen reader.
  songs: 'Your songs',
  list: 'Studio songs',
  // A button over the list: it makes a new song and opens it.
  newSong: 'New song',

  // ── The labels of a song ──
  // The first is how long it is ("3:42"), or this for one with nothing
  // recorded; then its lanes; then a word on the song that is open now.
  empty: 'Empty',
  noLanes: 'No lanes',
  lanes: plural({ one: '{n} lane', other: '{n} lanes' }),
  open: 'Open',

  // ── The day it was last worked on ──
  // After the song's name, in small letters. An older day is its date.
  today: 'Today',
  yesterday: 'Yesterday',

  // ── The same row to a screen reader ──
  // It reads the name, the length, the lanes and the day in a line, with a
  // comma after each: "Sketch, empty, No lanes, edited today". So write these
  // four as they stand in the middle of a line. `{date}` is "May 13" or "May
  // 13, 2025", as the language writes a date.
  emptyName: 'empty',
  editedToday: 'Edited today',
  editedYesterday: 'Edited yesterday',
  editedOn: 'Edited {date}',
} as const

export type StudioRailMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web app, in a
 * phone's drawer, 241 px wide inside:
 *
 *   the labels   share a line of 183 px under a song's name, of Inter 500 at
 *              10.88 px (5.8 px a letter), each 12 px wider than its word: the
 *              length, "3:42", with `lanes` and `open`, or `empty` with
 *              `noLanes`. `{n}` has two figures at most
 *   today, yesterday   69 px beside the name, at 10.88 px, which is what the
 *              longest date takes
 *   a heading  one line beside its arrow, 181 px of Inter 600 at 11.2 px in
 *              capitals (7.9)
 */
const BUDGETS = {
  songs: 23,
  empty: 10,
  noLanes: 15,
  lanes: 12,
  open: 8,
  today: 11,
  yesterday: 11,
} as const

export const STUDIO_RAIL = /* @__PURE__ */ defineCopy(
  'i18n:studio-rail',
  EN,
  {
    es: () => import('./studio-rail.messages.es'),
    de: () => import('./studio-rail.messages.de'),
    fr: () => import('./studio-rail.messages.fr'),
    it: () => import('./studio-rail.messages.it'),
    hr: () => import('./studio-rail.messages.hr'),
  },
  { budgets: BUDGETS },
)
