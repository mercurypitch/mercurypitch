// ============================================================
// The drill room, the messages: what stands around a drill while it runs
// ============================================================
//
// TRANSLATOR NOTE. Every drill of the Ear Lab opens in one room, full screen.
// From the top: a round close button, the drill's name with the kind of run
// under it, and a round "?"; a small pill that says how far the run is; the
// drill's picture; Merc, a small figure, with the question in his bubble; the
// drill's pads, which the singer answers on; and a row under them with "Hear
// it again", "Compare" and "Next".
//
//   a round        one question and its answer. In Pulse it is a call, a bar
//                  of rhythm to tap back, and in The Chart a chart, a written
//                  bar to tap
//   the staircase  how a run finds the smallest difference an ear still
//                  hears: each question is a little harder after a right
//                  answer and a little easier after a miss
//   a track        one of a calibration's three staircases, A, B and C, which
//                  run mixed together. A calibration is the long careful run,
//                  and the reading it ends on is sealed
//   the pick       the pad the singer chose
//
// `{drill}` is a drill's name. The words of Merc's bubble, of Close's question
// and of the sheets over a run are in merc-lines.messages.ts; what a drill
// writes for itself, and its pads' names, are in its own messages.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The head ──
  // Under the drill's name once a calibration has marked the glass, in the
  // place of the kind of run, and said of that run. The badge beside the
  // Mercury Index has its own (`sealed` in mercury-index.messages.ts).
  sealed: 'Sealed',
  // The "?" button's name to a screen reader. Its sheet says what the drill
  // is, and has its sound's volume.
  help: 'About {drill}, and its settings',

  // ── The pill: how far the run is ──
  // Beside a level or a track: how many questions are left, a guess, as a
  // staircase's length is never known.
  left: plural({ other: 'about {n} left' }),
  // Which track of a calibration's three the question is from.
  track: plural({ other: 'Track {index} of {n}' }),
  // Which round it is, of the run's `{n}`.
  round: plural({ other: 'Round {index} of {n}' }),
  call: plural({ other: 'Call {index} of {n}' }),
  chart: plural({ other: 'Chart {index} of {n}' }),
  // Beside it, a dot for each round, filled as they pass: what a screen
  // reader says of them all.
  answered: plural({ other: '{n} of {total} answered' }),
  // Beside a level, a small line drawn of the way the staircase came, to a
  // screen reader: "The staircase so far: 7 answers, 2 turns". The two counts
  // come each with its noun, as on the plate: `answers` in
  // lit/lit-staircase.messages.ts and `turns` in merc-lines.messages.ts.
  staircase: 'The staircase so far: {answers}, {turns}',
  // Before the first answer. No screen draws this today: the line is drawn
  // from the second answer on.
  staircaseStill: 'The staircase has not moved yet',

  // ── The pads ──
  // The name of the part of the screen that holds them, to a screen reader.
  answer: 'Answer',
  // Over a pad once it is judged: the one the singer chose, right or wrong,
  // and the right one where that was another.
  pick: 'Your pick',
  truth: 'The answer',
  // The same pad to a screen reader, after its name.
  judged: select({
    right: '{name}. Your pick, and the answer',
    wrong: '{name}. Your pick, not the answer',
    truth: '{name}. The answer',
  }),
  // The written signs ♭ and ♯ on a pad's name, as a screen reader says them:
  // "♭3" is "flat 3".
  flat: 'flat {degree}',
  sharp: 'sharp {degree}',
  // The strip over a ladder of pads, while it is empty: whose notes it will
  // hold. The second is Bassline's, where the notes are the roots it walks.
  yourPhrase: 'Your phrase',
  yourRoots: 'Your roots',

  // ── Under the mic, where an answer is sung ──
  // Before the singer's turn, while the sound plays; when the mic could open;
  // and once the answer is in. The turn itself is "Your turn"
  // (src/components/room-kit/room-kit.messages.ts).
  mic: select({ wait: 'Listen first', ready: 'Ready', done: 'Closed' }),

  // ── The row under the pads ──
  // Plays the question's sound once more. After the answer there is no limit;
  // before it, a practice run says how many times are left.
  again: 'Hear it again',
  againLeft: plural({ other: 'Hear it again · {n} left' }),
  // After a miss: the right answer, then the singer's, one after the other.
  // The button stands in one row with `again` and `next`, and the three share
  // the room: a long word in one asks for short ones in the others.
  compare: 'Compare',
  // Beside those two, a word on what the room waits for: the sound, the
  // singer's answer, and what follows a verdict. That is the next question or,
  // after a run's last one, its plate: so the line names neither.
  listening: 'Listening',
  yourCall: 'Your call',
  nextSoon: 'Next in a moment',
  // The button in that place, where the next question waits for a tap.
  next: 'Next',

  // ── On the plate a run ends on ──
  // The name of its buttons as a group, to a screen reader.
  whatNext: 'What next',

  // ── The "?" sheet: a heading over each part of it ──
  // What the drill measures and what it is.
  instrument: 'The instrument',
  // The volume, and the click for the drills that play one.
  sound: 'Sound',
  click: 'The click',
  // For the drills answered with taps: how late a tap arrives through the
  // speaker and the microphone, and what is done about it. Under the heading
  // stands the next line, or, once it is measured, "Round trip 48 ms comes off
  // every tap." (`roundTrip` in ../rhythm-drills.messages.ts).
  roundTrip: 'Round trip',
  roundTripUnknown: 'Not measured yet: taps are taken raw.',
  // Why the Ear Lab gives no score in percent.
  whyNoPercent: 'Why no percent',

  // ── The sheet over a run whose sound was taken away ──
  // Its large button, beside the one that ends the run.
  resume: 'Resume',

  // ── The sheet before a calibration ──
  // The name of its list of five terms, to a screen reader.
  calibrationTerms: 'How calibration works',
} as const

export type DrillRoomMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   sealed        under the drill's name: 248 px of Inter 500 at 13 px (6.48
 *                 px a character)
 *   left          in the pill, which has 330 px inside its padding and border:
 *                 the English's own length, 78.7 px of the same, as the level
 *                 before it is given the rest (`runLevel` in
 *                 threshold-drill.messages.ts). French's "encore env. 50" is
 *                 92.4 px, of the 108.3 its widest level leaves, and Italian's
 *                 "restano circa 50" 100.7 of the same
 *   track         before it in a calibration's pill: 243.3 px of Inter 600 at
 *                 13 px (6.53), 37 drawn
 *   round, call, chart
 *                 before a run's twelve dots, 105 px, and what a drill says
 *                 after them, as Pulse and The Chart do the tempo: 151 px of
 *                 the same, 23 drawn
 *   pick, truth   over the name on one of four pads side by side, on one line:
 *                 81 px between the pad's edges at 390, and 73.5 on a phone
 *                 360 px wide, where the English just fits (Inter 600 at 13
 *                 px)
 *   yourPhrase, yourRoots
 *                 in the strip over the pads, before its count (`phraseCount`
 *                 in ear-stage.messages.ts): 278.4 px of Inter 500 at 13 px
 *   mic           on a line of its own: 358 px of the same
 *   again, compare, next
 *                 the row under the pads after a miss: three buttons in 358
 *                 px, with 200 between them for their words once their icons,
 *                 their padding and two gaps of 6 are off, and 195 on a phone
 *                 385 px wide, which has the least (Inter 600 at 14 px, 7.03,
 *                 for the first two and at 15 px, 7.53, for the third). A
 *                 language shares the 195 out as its words need, so each
 *                 budget is what one word may take where the other two are
 *                 short, and no test adds the three up: measure them together.
 *                 Over the 195 Next drops to a second row, and the pads move
 *                 up by 52 px as the verdict comes. German's "Noch mal",
 *                 "Vergleichen" (80.9 px) and "Weiter" are 191.9 px together
 *   againLeft, listening, yourCall
 *                 the same row before the answer, a button and a line beside
 *                 it: 222.2 px of Inter 600 at 14 px, 31 drawn, and 77.8 of
 *                 Inter 500 at 13 px
 *   nextSoon      beside Hear it again: 208.6 px of the same
 *   resume        one of two buttons side by side: 137 px of Inter 600 at 16
 *                 px (8.04)
 *
 * `{index}` and `{n}` are 2 characters each as drawn in a round, 1 in a track,
 * and `{n}` is 2 in `left` and 1 in `againLeft`. Each budget gets back what
 * its placeholders count over that as written: left 14, track 45, round, call
 * and chart 29, againLeft 33.
 *
 * The rest are the headings and paragraphs of the "?" sheet, which wrap, or
 * only a screen reader says them.
 */
const BUDGETS = {
  sealed: 38,
  left: 17,
  track: 45,
  round: 29,
  call: 29,
  chart: 29,
  pick: 11,
  truth: 11,
  yourPhrase: 42,
  yourRoots: 42,
  mic: 55,
  again: 13,
  againLeft: 33,
  compare: 11,
  listening: 12,
  yourCall: 12,
  nextSoon: 32,
  next: 9,
  resume: 17,
} as const

export const DRILL_ROOM = /* @__PURE__ */ defineCopy(
  'i18n:ear-drill-room',
  EN,
  {
    es: () => import('./drill-room.messages.es'),
    de: () => import('./drill-room.messages.de'),
    fr: () => import('./drill-room.messages.fr'),
    it: () => import('./drill-room.messages.it'),
    hr: () => import('./drill-room.messages.hr'),
  },
  { budgets: BUDGETS },
)
