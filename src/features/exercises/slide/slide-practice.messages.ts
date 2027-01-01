// ============================================================
// Slide Practice, the messages
// ============================================================
//
// TRANSLATOR NOTE. Slide In/Out is a drill of the website's Exercises page.
// The singer goes from one note to another without a step between them, which
// is a slide or a glide. To scoop is to slide up into a note from below when
// it should be there at once, and to overshoot is to go past it.
//
// A note's name, "E3" or "F#3", is written the same in every language.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The name over the drill. The list of exercises calls it "Slide In/Out"
  // (`title` in src/stores/exercise-titles.messages.ts).
  title: 'Slide Practice',

  // ── Before a run ──
  brief: 'Slide cleanly from one note to another. No scooping, no overshoot.',
  // Merc's line while he plays the two notes.
  example: 'Listen: {from}, then {to}. You slide from one to the other.',
  // Over two dials: the note to begin on, and the one to end on.
  from: 'From',
  to: 'To',

  // ── A run ──
  // Four readouts, each a small label over a figure: how even the slide is and
  // how near it came to the second note, both in percent, how long it took,
  // and how good it was.
  smoothness: 'Smoothness',
  accuracy: 'Accuracy',
  time: 'Time',
  rating: 'Rating',
  // How long it took, in milliseconds.
  milliseconds: '{n}ms',

  // ── After a run ──
  // One line under the score, with the first two again.
  summary: 'Smoothness: {smoothness}% · Accuracy: {accuracy}%',
} as const

export type SlidePracticeMessages = typeof EN

/**
 * The longest text of each tight slot, measured in the web app:
 *
 *   `title`   before a run, 142 px between the "?" and the level at 390 px
 *             wide, of Inter 600 at 16 px (8.5 px a letter). A longer one ends
 *             in dots, as this one does in a run, where the score stands in
 *             the same line
 *   the four labels   in one row on a desk, 104 px each in a window 820 px
 *             wide, of Inter at 10.88 px (6 px a letter). With a second line
 *             over one of the figures they do not stand level
 */
const BUDGETS = {
  title: 16,
  smoothness: 17,
  accuracy: 17,
  time: 17,
  rating: 17,
} as const

export const SLIDE_PRACTICE = /* @__PURE__ */ defineCopy(
  'i18n:slide-practice',
  EN,
  {},
  { budgets: BUDGETS },
)
