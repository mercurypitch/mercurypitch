// ============================================================
// Long Note Practice, the messages
// ============================================================
//
// TRANSLATOR NOTE. Long Note is a drill of the website's Exercises page: the
// singer holds one note, and the drill measures how steady it stays. Merc's
// room of the same name is another drill (src/features/long-note), with words
// of its own.
//
//   Target        the note to hold. The dial it is picked with has the same
//                 word over it (tone-words.messages.ts)
//   stability     how far the voice sways while it holds the note, in cents,
//                 hundredths of a semitone: the fewer, the steadier
//   Steady Zone   how much of the run the voice spent close to the note, in
//                 percent
//
// A note's name, "E3" or "F#3", is written the same in every language.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The name over the drill. The list of exercises has it one word shorter,
  // "Long Note" (`title` in src/stores/exercise-titles.messages.ts): keep the
  // two alike.
  title: 'Long Note Practice',

  // ── Before a run ──
  brief: 'Hold a steady pitch. The longer and steadier, the better.',
  // Under it and, during a run, over the clock. {note} is in bold.
  target: 'Target: {note}',
  // Merc's line while he plays the note once.
  example: 'Listen: {note}. Hold it as steady as that.',

  // ── A run ──
  // Two readouts side by side, each a small label over a figure and a bar.
  stability: 'Stability',
  steadyZone: 'Steady Zone',

  // ── After a run ──
  // One line under the score. {seconds} is a number such as 9.8, and {cents} a
  // number with its sign, "12¢".
  summary: 'Duration: {seconds}s · Stability: {cents}',
} as const

export type LongNotePracticeMessages = typeof EN

/**
 * The longest text of each tight slot, measured in the web app at 390 px wide:
 *
 *   `title`   before a run, 142 px between the "?" and the level, of Inter 600
 *             at 16 px (8.5 px a letter), which is 16 letters. The English
 *             takes 147 px and ends in dots there already, so it gets no
 *             longer. In a run the score stands in the same line, and more of
 *             the name goes
 *   `stability`, `steadyZone`   137 px each, in capitals of Inter at 11.2 px
 *             (8 px a letter). With a second line over one of the two figures
 *             they do not stand level. At 360 px it is 122 px, and 14 letters
 */
const BUDGETS = {
  title: 18,
  stability: 16,
  steadyZone: 16,
} as const

export const LONG_NOTE_PRACTICE = /* @__PURE__ */ defineCopy(
  'i18n:long-note-practice',
  EN,
  {},
  { budgets: BUDGETS },
)
