// ============================================================
// The row over Compose's piano roll, the messages
// ============================================================
//
// TRANSLATOR NOTE. Compose is the page where a melody is written. Over it
// stand the melody's name, four ways to look at it, and whether it is sung or
// drummed. On a phone the four are pictures alone, and these names are what a
// screen reader says.
//
//   a piano roll     the notes as bars on a grid, higher notes higher up
//   sheet music      the same notes on a staff
//   the session      a list of melodies to practice one after the other
//   a drum lane      a row of the grid for one drum
//
// GM is a standard's name (General MIDI), and Compose is this page's.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The tip over the melody's name while none is open, and the name of one
  // that has none.
  noMelody: 'No melody loaded',
  untitled: 'Untitled',
  // The four views, together, to a screen reader; then each on its tab.
  views: 'Editor view',
  pianoRoll: 'Piano Roll',
  sheetMusic: 'Sheet Music',
  // The first two side by side: on the tab, and in full in its tip.
  split: 'Split',
  splitName: 'Split piano roll and sheet music',
  sessionEditor: 'Session Editor',
  // Sung or drummed: the pair's name, then each with its tip.
  mode: 'Compose mode',
  melody: 'Melody',
  melodyTip: 'Melody preset: pitched note rows',
  drums: 'Drums',
  drumsTip: 'Drum preset: GM drum lanes with synthesized kit sounds',
  // Once, on a phone.
  biggerScreen:
    'Compose is built for a bigger screen. Rotate your phone, or open Mercury Pitch on a desktop, for the full piano roll.',
} as const

export type ComposeToolbarMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build. The four
 * views stand in one row and never wrap: Inter 600 at 13.6 px (6.64 px a
 * character), with a picture before each. Beside the open side panel their
 * English already runs over the row in a window of 769 px, and under the
 * buttons to play in one of 1541. So each has its English's length, and the
 * four together 40 characters.
 */
const BUDGETS = {
  pianoRoll: 10,
  sheetMusic: 11,
  split: 5,
  sessionEditor: 14,
} as const

export const COMPOSE_TOOLBAR = /* @__PURE__ */ defineCopy(
  'i18n:compose-toolbar',
  EN,
  {
    es: () => import('./compose-toolbar.messages.es'),
    de: () => import('./compose-toolbar.messages.de'),
    fr: () => import('./compose-toolbar.messages.fr'),
    it: () => import('./compose-toolbar.messages.it'),
    hr: () => import('./compose-toolbar.messages.hr'),
  },
  { budgets: BUDGETS },
)
