// ============================================================
// Mirror the Melody, the messages
// ============================================================
//
// TRANSLATOR NOTE. Mirror the Melody is a drill of the website's Exercises
// page. The website plays the notes of a short melody one at a time, and the
// singer sings each one back before the next, as a mirror would. Its name is
// in src/stores/exercise-titles.messages.ts, and what such drills share in
// drill-words.messages.ts.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  brief:
    'Listen to each note played, then sing it back. Match pitch and timing.',

  // ── A run ──
  // In Merc's bubble: while a note plays, and when it is the singer's turn.
  listen: 'Listen...',
  yourTurn: 'Your turn!',

  // ── After a run ──
  // One line under the score: the average of the run, the best of its notes,
  // and how many were sung.
  summary: 'Avg Accuracy: {average}% · Best: {best}% · Notes: {notes}',
} as const

export type MirrorMelodyMessages = typeof EN

export const MIRROR_MELODY = /* @__PURE__ */ defineCopy(
  'i18n:mirror-melody',
  EN,
)
