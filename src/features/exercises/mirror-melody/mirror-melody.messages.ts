// ============================================================
// Mirror Melody, the messages
// ============================================================
//
// TRANSLATOR NOTE. Mirror Melody is a drill of the website's Exercises page.
// The website plays the notes of a short melody one at a time, and the singer
// sings each one back before the next, as a mirror would. What such drills
// share is in drill-words.messages.ts.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The name over the drill. The list of exercises has it one word longer,
  // "Mirror the Melody" (`title` in src/stores/exercise-titles.messages.ts):
  // give the drill one name in both places.
  title: 'Mirror Melody',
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

/**
 * The longest name that stays whole at 390 px while a run goes on: 140 px
 * between Back and the level, of Inter 600 at 16 px (8.5 px a letter). A
 * longer one ends in dots.
 */
const BUDGETS = {
  title: 16,
} as const

export const MIRROR_MELODY = /* @__PURE__ */ defineCopy(
  'i18n:mirror-melody',
  EN,
  {},
  { budgets: BUDGETS },
)
