// ============================================================
// Interval Trainer, the messages
// ============================================================
//
// TRANSLATOR NOTE. Interval Trainer is a drill of the website's Exercises
// page. The website plays two notes, one after the other, and the singer
// sings them back. An interval is the distance between two notes, and each
// has a name, such as "Perfect 5th". Alone, the names come from the Ear Lab
// (src/lib/ear/banks.messages.ts); inside a sentence they stand below, with
// what the sentence needs around them. What such drills share is in
// drill-words.messages.ts.
//
// A note's name, "E3", is written the same in every language.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Before a run ──
  brief:
    'Hear two notes, then sing them back. Train your ear to recognize intervals.',
  // Under it, small, what a run is made of: "6 rounds · Major 2nd through
  // Octave".
  facts: plural({ other: '{n} rounds · {intervals}' }),
  // {intervals} where a run has four or more of them, from the narrowest to
  // the widest. Three or fewer are a list: "Perfect 4th and Perfect 5th".
  // The names have the capital that they have where they stand alone.
  range: '{from} through {to}',
  // Merc's line while he plays an example. {interval} is one of the last
  // names in this file.
  example: 'Listen: {low}, then {high}. That is {interval}.',

  // ── A run ──
  // In Merc's bubble: while the first and the second of the two notes play,
  // and for each of them when it is the singer's turn. {n} is 1 or 2.
  listen: 'Listen: note {n} of 2...',
  sing: 'Sing note {n} of 2',
  // After a note the singer missed: the two play again, and Merc says what
  // they were. {low} was the first note and {high} the second.
  answer: 'That was {high}, {interval} above {low}. Listen.',

  // ── An interval in those two sentences ──
  // The unison is the same note twice, which the drill does not ask for
  // today; the octave is the same note one octave up.
  anInterval: select({
    unison: 'a Unison',
    minorSecond: 'a Minor 2nd',
    majorSecond: 'a Major 2nd',
    minorThird: 'a Minor 3rd',
    majorThird: 'a Major 3rd',
    perfectFourth: 'a Perfect 4th',
    tritone: 'a Tritone',
    perfectFifth: 'a Perfect 5th',
    minorSixth: 'a Minor 6th',
    majorSixth: 'a Major 6th',
    minorSeventh: 'a Minor 7th',
    majorSeventh: 'a Major 7th',
    octave: 'an Octave',
  }),
} as const

export type IntervalTrainerMessages = typeof EN

export const INTERVAL_TRAINER = /* @__PURE__ */ defineCopy(
  'i18n:interval-trainer',
  EN,
)
