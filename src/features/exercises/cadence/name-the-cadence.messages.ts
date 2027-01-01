// ============================================================
// Name the Cadence, the messages
// ============================================================
//
// TRANSLATOR NOTE. Name the Cadence is a drill of the website's Exercises
// page. A cadence is the two chords that a phrase of music ends on. The
// website plays the key's own chord and then two more, and the listener says
// which of four cadences they were. Nobody sings here.
//
//   perfect       V to I: the phrase comes home
//   imperfect     any chord, then V: it stops there, unfinished
//   plagal        IV to I: home as well, and softer, the "Amen" of a hymn
//   interrupted   V to vi: the chord that comes is not the one expected
//
// These are the British names. Use the ones a music teacher uses in your
// language. {chords} is always the two chords of a cadence, `chords` below.
// The Roman numerals are written the same in every language.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Before a run ──
  // "Nothing listens here": this drill does not use the microphone.
  brief:
    "A phrase ends on two chords: its cadence. Hear the key's own chord, then the ending, and name it. Nothing listens here.",
  // Under it, small, what a run is made of. {names} is a list of the names
  // below: "8 cadences · Perfect, Imperfect and Plagal".
  facts: plural({ other: '{n} cadences · {names}' }),
  // The four names alone: in that list, and on the buttons of a round. The
  // drill's help says them too (drill-help.messages.ts).
  name: select({
    perfect: 'Perfect',
    imperfect: 'Imperfect',
    plagal: 'Plagal',
    interrupted: 'Interrupted',
  }),
  // A cadence's two chords, one after the other: "V to I". It begins one line
  // below and stands inside the others.
  chords: '{first} to {last}',
  // A picture of three tiles, one for each chord, with a small word under
  // each: the first is the key's own chord, its home, and the other two are
  // the ending.
  home: 'home',
  ending: 'the ending',
  // Under the picture: what a round is, and, once the example has been
  // heard, what it was. The example is always a perfect cadence.
  round: "A round is three chords: the key's own, then the two of an ending.",
  exampleHeard: '{chords}: a perfect cadence.',
  // Merc's line while he plays the example.
  example: 'Listen: home, then {chords}. A perfect cadence: it comes home.',

  // ── A run ──
  // In Merc's bubble: while the chords play, and when it is time to answer.
  listen: 'Listen.',
  question: 'How does it end?',
  // The four buttons together, for a screen reader, and the button under
  // them that plays the round once more.
  answers: 'Name the cadence',
  again: 'Hear it again',
  // In the bubble after an answer: the right one, and one that was wrong,
  // with the name it should have had. Each says what the phrase did.
  right: select({
    perfect: 'Yes, perfect: {chords}, it comes home.',
    imperfect: 'Yes, imperfect: {chords}, it stops there, and waits.',
    plagal: 'Yes, plagal: {chords}, home by the softer road.',
    interrupted: 'Yes, interrupted: {chords}, where I was due.',
  }),
  missed: select({
    perfect: 'That was perfect: {chords}, it comes home.',
    imperfect: 'That was imperfect: {chords}, it stops there, and waits.',
    plagal: 'That was plagal: {chords}, home by the softer road.',
    interrupted: 'That was interrupted: {chords}, where I was due.',
  }),

  // ── After a run ──
  // One line under the score.
  summary: 'Named right: {right} of {all}',
} as const

export type NameTheCadenceMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web app:
 *
 *   name       a button, two in a row: 112 px at a window of 320 px, of Inter
 *              700 at 16 px (8.6 px a letter)
 *   home       one word, which cannot wrap: 66 px at a window of 320 px, in
 *              capitals of Inter 700 at 10.56 px (7.8 px a letter)
 *   ending     86 px at 390 px, in the same capitals. A longer one takes a
 *              second line, which is not centered
 *   again      a button under the four: 231 px at a window of 320 px, of
 *              Inter 600 at 13.76 px (7.1)
 */
const BUDGETS = {
  name: 13,
  home: 9,
  ending: 11,
  again: 32,
} as const

export const NAME_THE_CADENCE = /* @__PURE__ */ defineCopy(
  'i18n:name-the-cadence',
  EN,
  {},
  { budgets: BUDGETS },
)
