// ============================================================
// The naming drills' shell, the messages: a verdict, a run's rating and
// its rounds
// ============================================================
//
// TRANSLATOR NOTE. A naming drill (Leap, Stack, Contour, The Pull and the
// others) sounds something, an interval, a chord, a phrase, and the
// singer names it on the pads, or taps or sings it back. A run is a set
// of rounds, one question each, and moves the drill's rating: a number
// that rises as the singer names harder items right.
//
// `{answer}` and `{pick}` are an item's name in the drill's own words, from
// its own messages: `{answer}` the right one, `{pick}` the one the singer
// gave. Where `{answer}` opens a sentence or stands alone (after "Yes.",
// on a round's mark on the plate) it is the drill's standing form ("The
// first, Ti leaning to Do′"); inside a sentence it is the drill's in-line
// form ("the first, Ti leaning to Do′"), as `{pick}` always is.
// `{drill}` is the drill's name, kept as the app names its drills.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The verdict, said over the stage ──
  // Named right: `{answer}` in its standing form.
  right: 'Yes. {answer}.',
  // Named wrong: what it was, in line, and what to do.
  wrong: 'That was {answer}. Listen again.',
  // In a practice of two items, under a wrong verdict: what the singer
  // gave, by how it was given (named on the pads, tapped or sung back).
  // No screen draws the last two today: a drill whose answer is tapped or
  // sung back offers no such practice.
  answered: select({
    named: 'You named {pick}',
    tapped: 'You tapped {pick}',
    sang: 'You sang {pick}',
  }),

  // ── The Begin pad, at rest ──
  // Under it: the run's rounds. A plate counts the rounds a run had with
  // the same words, and a run closed early can have one.
  rounds: plural({ one: '{n} round', other: '{n} rounds' }),
  // A lesson's set of some of the drill's items: the rounds, then what
  // the set asks in a few words, from the lesson ("P4, TT, P5 and P8").
  roundsAsking: plural({ other: '{n} rounds · {asks}' }),

  // ── The plate after a run ──
  // Where the rating lives, under its number: the drill's, by its name. Home
  // leads its faculty, and its rating has the faculty's name: "Function
  // rating".
  ratingSource: '{drill} rating',
  // A lesson's set rates apart from the drill's own rating.
  ratingSourceSet: '{drill} rating on this set',
  // A round's mark, missed: what it was in its standing form, and the
  // singer's answer in line.
  missed: '{answer} (answered {pick})',
} as const

export type IdentificationDrillMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px: the slot's width over
 * the wider of an English and a Spanish sample's average character, in the
 * slot's font.
 *
 *   rounds, roundsAsking
 *                 the line beside Begin on its pad at rest, on one row with
 *                 it: 36 of Inter 500 at 14 px (6.97 px a character) beside
 *                 Begin's 7 (ear-stage.messages.ts). The pad is 358 px on
 *                 the Desk's Critique in a store-contents build and on
 *                 Leap's lesson set in the web build, as the calibration's
 *                 Begin is
 *
 * `{n}` is 2 characters as drawn ("12"), and `{asks}` 22, the longest set a
 * lesson asks ("major and dominant 7th", Stack's). Each budget gets back
 * what its placeholders count over that as written, or gives up what they
 * draw over it: rounds 37, roundsAsking 21, and 22 for French's "questions",
 * whose longest line, "12 questions · majeur et septième", is 223.5 px of the
 * 251.
 */
const BUDGETS = {
  rounds: 37,
  roundsAsking: 22,
} as const

export const IDENTIFICATION_DRILL = /* @__PURE__ */ defineCopy(
  'i18n:ear-identification-drill',
  EN,
  {
    es: () => import('./identification-drill.messages.es'),
    de: () => import('./identification-drill.messages.de'),
    fr: () => import('./identification-drill.messages.fr'),
    it: () => import('./identification-drill.messages.it'),
    hr: () => import('./identification-drill.messages.hr'),
  },
  { budgets: BUDGETS },
)
