// ============================================================
// Pulse and The Chart: the words the two rhythm drills share
// ============================================================
//
// TRANSLATOR NOTE. Two drills of the Ear Lab ask the singer to tap a bar of
// rhythm on one big pad: Pulse sounds the bar first (the call), and The Chart
// writes it down (the chart). Four clicks count the bar in, and then nothing
// plays until the singer's first tap, which starts a bar of their own. What is
// judged is where the taps land:
//
//   an onset      where a note of the rhythm begins. Each one needs a tap
//   an extra tap  a tap that meets no onset
//   a take        one go at the bar
//   the round trip
//                 how long a sound takes to leave the device and come back in
//                 by its microphone. Once the singer has measured it, it is
//                 taken off every tap; "raw" taps have nothing taken off
//
// Pulse's own words are in pulse-drill.messages.ts, The Chart's in
// chart-drill.messages.ts, and those of the drawing over the pad in
// merc/lit/lit-rhythm.messages.ts.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The singer's bar, said over the stage ──
  // Before the first tap. "Yours" is the bar.
  yours: 'Yours. Your first tap starts the bar.',
  // The taps so far, counted as they land.
  tapping: plural({ other: 'Tapping: {n} so far.' }),
  // In the row under the pad: the beat the bar has come to, of the four or
  // eight it has.
  beatOf: plural({ other: 'Beat {beat} of {n}' }),

  // ── The verdict, said over the stage ──
  clean: 'Clean. Every onset met.',
  // The first tap never came.
  noTake: 'No take. The bar came and went untapped.',
  // Only onsets missed, or only taps too many:
  missedOnly: plural({
    one: 'Not quite: {n} onset missed.',
    other: 'Not quite: {n} onsets missed.',
  }),
  extraOnly: plural({
    one: 'Not quite: {n} extra tap.',
    other: 'Not quite: {n} extra taps.',
  }),
  // Both: "Not quite: 1 onset missed, 2 extra taps." Its two counts are the
  // next two, which the drawing's name to a screen reader takes as well, where
  // either can be 0.
  missedAndExtra: 'Not quite: {missed}, {extra}.',
  onsetsMissed: plural({
    one: '{n} onset missed',
    other: '{n} onsets missed',
  }),
  extraTaps: plural({ one: '{n} extra tap', other: '{n} extra taps' }),

  // ── On the pad ──
  // Its word once the bar is the singer's: what to do with it. The verb, not
  // the way of answering that ear-stage.messages.ts names (`answerTap`).
  padTap: 'Tap',
  // At the verdict.
  padClean: 'Clean',
  padNotQuite: 'Not quite',
  // The line under the word, in lower case: while the clicks count in, and
  // once the bar is the singer's.
  padCountIn: 'count-in',
  padFirstTap: 'first tap starts your bar',
  // The key that taps too, on the pad as a keycap where there is a keyboard:
  // the key's name as keyboards in your language print it.
  keySpace: 'Space',

  // ── Over the stage, after the round ──
  // How fast the bar goes.
  tempo: '{n} BPM',

  // ── Under the pad that begins a run ──
  // Why a delay between a tap and its sound costs nothing: the bar is timed
  // from the first tap.
  anchorNote:
    'Your first tap anchors the bar, so a steady delay cancels itself out.',
  // In its place, where Pulse knows the round trip. Also on the "?" sheet of
  // both drills, under the heading "Round trip".
  roundTrip: 'Round trip {ms} ms comes off every tap.',

  // ── The plate's small print ──
  // The finest notes the rating says the singer keeps up with: "Clears
  // eighths". `{value}` is one of the four in instruments.messages.ts
  // (`clearedValue`), as it stands there; a colon before it is as good, where
  // your language would bend it.
  clears: 'Clears {value}',
  rawTaps: 'Raw taps, round trip unmeasured',
} as const

export type RhythmDrillsMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   beatOf        in the pinned row, beside Hear it again: 214.5 px of Inter
 *                 500 at 13 px (6.48 px a character), 33 drawn
 *   padTap, padClean, padNotQuite
 *                 the pad's word, on one line: 311.1 px of Inter 700 at 26 px
 *                 (13.17)
 *   padCountIn, padFirstTap
 *                 the line under it: 317.3 px of Inter 500 at 13 px
 *   tempo         at the end of the run's pill, after "Chart 12 of 12" and
 *                 its twelve dots. The two texts share 209 px. The tempo has
 *                 58 of them, 9 of Inter 500 at 13 px, and leaves the count
 *                 before it 23 of Inter 600 (6.53)
 *
 * `{beat}` and `{n}` are 1 character each as drawn in beatOf, and `{n}` is 3
 * in tempo ("100"). Each budget gets back what its placeholders count over
 * that as written: beatOf 40.
 *
 * The rest are paragraphs, rows that wrap, or notes and a keycap that a phone
 * does not show.
 */
const BUDGETS = {
  beatOf: 40,
  padTap: 23,
  padClean: 23,
  padNotQuite: 23,
  padCountIn: 48,
  padFirstTap: 48,
  tempo: 9,
} as const

export const RHYTHM_DRILLS = /* @__PURE__ */ defineCopy(
  'i18n:ear-rhythm-drills',
  EN,
  {
    es: () => import('./rhythm-drills.messages.es'),
    de: () => import('./rhythm-drills.messages.de'),
    fr: () => import('./rhythm-drills.messages.fr'),
    it: () => import('./rhythm-drills.messages.it'),
    hr: () => import('./rhythm-drills.messages.hr'),
  },
  { budgets: BUDGETS },
)
