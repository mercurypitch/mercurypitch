// ============================================================
// The two views of a song, the messages: lanes, or notation
// ============================================================
//
// TRANSLATOR NOTE. Over the notes of the Piano room, on a wide screen, and
// of the website's Sing page, a bar says what the view in use shows and
// offers the other one: the melody as lanes that scroll by, one for each
// pitch, or the same melody as sheet music with a cursor that follows it.
//
//   the melody guide   the lanes the notes scroll along
//   notation           standard sheet music
//   the playhead       where the song is as it plays
//
// The two buttons hold one word each.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // What the view in use shows, under the room's name.
  lanes: 'Live pitch lanes and timing feedback',
  score: 'Readable score, synced to the playhead',

  // The pair of buttons: its name, then each button's word and tip.
  views: 'Visualization view',
  melody: 'Melody',
  melodyTip: 'Show the scrolling melody guide',
  notation: 'Notation',
  notationTip: 'Show standard music notation',
} as const

export type PracticeViewMessages = typeof EN

/**
 * The longest text each slot of the bar holds on a phone held sideways,
 * measured in a store-contents build at 844 by 390, over the wider of an
 * English and a Spanish sample's average advance in its font. Between the
 * insets of a phone with a notch the bar has 750 px, and without its icons
 * and its padding 604 px for words.
 *
 *   melody, notation   110 px each, Inter 650 at 11.52 px (5.92 px a
 *                      character)
 *   lanes, score       the 384 px that leaves, one line of Inter 400 at
 *                      11.04 px (5.45). The room's name stands over it
 *                      (`guide` in piano-room.messages.ts). On the website
 *                      the sidebar stands beside the bar: on a tablet held
 *                      upright, 800 px wide, the line has 236 px, 43
 *                      characters, and what is longer ends in dots
 */
const BUDGETS = {
  lanes: 70,
  score: 70,
  melody: 18,
  notation: 18,
} as const

export const PRACTICE_VIEW = /* @__PURE__ */ defineCopy(
  'i18n:practice-view',
  EN,
  {
    es: () => import('./practice-view.messages.es'),
    de: () => import('./practice-view.messages.de'),
    fr: () => import('./practice-view.messages.fr'),
    it: () => import('./practice-view.messages.it'),
    hr: () => import('./practice-view.messages.hr'),
  },
  { budgets: BUDGETS },
)
