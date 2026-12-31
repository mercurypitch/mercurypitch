// ============================================================
// Span's words: how long a phrase can the ear hold?
// ============================================================
//
// TRANSLATOR NOTE. Span is a drill of the Ear Lab about memory. A cadence
// plants a key, a phrase sounds, and the singer taps it back in order, or
// sings or plays it back into the microphone. The phrase grows by a note once
// two in a row came back whole and shortens when one does not, and where it
// settles is the reading: the longest phrase the singer holds, in notes.
//
// The answer is tapped on the ladder, a row of pads that carry the degrees of
// the scale from the lowest to the highest. The lines Span shares with Echo
// are in phrase-answer.messages.ts, the words of the microphone's button
// ("Done") among them.
//
// `{phrase}` is the phrase that sounded and `{answer}` what came back, in
// degrees, written by code: "Do Mi Sol", or "1 3 5" in a language that calls
// the notes themselves Do, Re, Mi. A sentence must read right around a row of
// bare numbers.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── On its "?" sheet ──
  // What it trains: the faculty, by its own name (Shape), and what of it: how
  // much of a phrase the ear holds.
  measures: '{faculty} · span',
  // The staircase is the run itself, which steps up and down with the answers.
  description:
    'A cadence plants the key, then a phrase sounds: as many notes as the staircase says. Tap it back in order on the ladder; you can take a note back before the last one lands. Hold two phrases in a row and the next one grows by a note, slip and it shortens. The reading is notes held: the longest phrase your ear carries whole.',

  // ── Before the first question ──
  // What it asks, said by Merc: how many notes the first phrase has, three.
  prompt: plural({
    other:
      'A phrase of {n} notes to start. Give it all back, and it grows while you keep up.',
  }),
  // Under the pad that begins a run, where the singer chose to answer by
  // voice. "The strip" is the row over the microphone that writes each note
  // heard. A run answered by voice keeps a reading of its own ("track"), and
  // Calibration, the run that marks the Mercury Index, is always tapped.
  singNote:
    "Sing or play the phrase back at your own pace once it has sounded: the strip shows each note the mic hears, and the answer closes itself after a moment's silence, or on Done. A sung run is practice only and reads on its own voice track; Calibration always taps.",

  // ── The staircase's level ──
  // What moves, as a heading names a quantity (`{caption}` in
  // threshold-drill.messages.ts): "Length 5 notes".
  caption: 'Length',

  // ── The verdict, said over the stage ──
  // Nothing of the next phrase: it grows after two in a row and never gets
  // shorter than two notes, and the line under this says what it does
  // (`levelHolds`, `levelMoves` in threshold-drill.messages.ts).
  //
  // The phrase came back whole. `{n}` is how many notes it had, two or more.
  held: plural({ other: 'Held. All {n} notes, {phrase}.' }),
  // It did not: `{note}` is the place of the first note that was wrong or
  // missing, of the phrase's `{n}`. What the phrase was, and what came back,
  // by how it was given: tapped on the ladder, or sung into the microphone (or
  // played).
  slippedTapped: plural({
    other:
      'Slipped at note {note} of {n}. It was {phrase}, you tapped {answer}.',
  }),
  slippedSang: plural({
    other: 'Slipped at note {note} of {n}. It was {phrase}, you sang {answer}.',
  }),
  // The same where the microphone heard no note at all.
  slippedSilent: plural({
    other: 'Slipped at note {note} of {n}. It was {phrase}.',
  }),
} as const

export type SpanDrillMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   caption       in the run's pill, before the level: 16 beside a level of
 *                 8, "16 notes" (`runLevel` in threshold-drill.messages.ts)
 */
const BUDGETS = {
  caption: 16,
} as const

export const SPAN_DRILL = /* @__PURE__ */ defineCopy(
  'i18n:ear-span-drill',
  EN,
  {
    es: () => import('./span-drill.messages.es'),
    de: () => import('./span-drill.messages.de'),
    fr: () => import('./span-drill.messages.fr'),
    it: () => import('./span-drill.messages.it'),
    hr: () => import('./span-drill.messages.hr'),
  },
  { budgets: BUDGETS },
)
