// ============================================================
// Siren, the messages
// ============================================================
//
// TRANSLATOR NOTE. Siren is a drill of the website's Exercises page. Merc
// plays two notes, the singer takes a breath, and then glides from the first
// to the second without a step, as a siren on a street does. To glide is the
// same word as in the drill's help (drill-help.messages.ts).
//
// A note's name, "E3" or "F#3", is written the same in every language. {from}
// is the note to begin on and {to} the one to end on. The second may be higher
// or lower than the first.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The name over the drill. The list of exercises has it with more behind it,
  // "Siren / Range Explorer" (`title` in src/stores/exercise-titles.messages.ts).
  title: 'Siren',

  // ── Before a run ──
  brief:
    'Hear two notes, then glide your voice smoothly between them. Develop vocal flexibility and range control.',
  // Under it, small, what a run is made of: some go up and some down.
  facts: '6 rounds · Ascending and descending sirens',
  // Merc's line while he plays two notes as an example.
  example: 'Listen: {low}, then {high}. Your voice glides between them.',

  // ── A run ──
  // In Merc's bubble, one after the other in each round: while the two notes
  // play, for the breath after them, and when it is the singer's turn. {count}
  // is 3, then 2, then 1, a second each. The dot moves on the screen from note
  // to note.
  listen: 'Listen: {from} → {to}',
  ready: 'Breathe. Start on {from} in {count}',
  glide: 'Glide {from} → {to}. Follow the dot!',
  // Under the drill once a round is done: {score} is how well it went, a
  // percentage with its sign.
  lastSiren: 'Last siren: {score}',
} as const

export type SirenMessages = typeof EN

/**
 * The longest name that stays whole at 390 px wide before a run: 142 px between
 * the "?" and the level, of Inter 600 at 16 px (8.5 px a letter). In a run the
 * score stands in the same line, and 79 to 102 px are left, which is 9 to 12
 * letters. A longer one ends in dots.
 */
const BUDGETS = {
  title: 16,
} as const

export const SIREN = /* @__PURE__ */ defineCopy(
  'i18n:siren',
  EN,
  {},
  { budgets: BUDGETS },
)
