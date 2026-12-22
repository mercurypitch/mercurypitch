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

export const PRACTICE_VIEW = /* @__PURE__ */ defineCopy(
  'i18n:practice-view',
  EN,
)
