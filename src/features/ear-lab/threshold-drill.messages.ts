// ============================================================
// The threshold drills' shell, the messages: a run, its level and the
// calibration
// ============================================================
//
// TRANSLATOR NOTE. A threshold drill (Hairline, The Grid, Span and the
// others) finds the smallest difference an ear still hears. It asks on a
// staircase: each trial is a little harder after a right answer and a
// little easier after a miss, and the run ends once the staircase has
// turned round enough times to read where it settles. That place is the
// reading.
//
//   practice run   one staircase, about a minute. It marks nothing.
//   calibration    three staircases at once, the tracks A, B and C,
//                  shuffled trial by trial and pooled into one sealed
//                  reading of about 50 questions
//   the glass      the drill's record of sealed readings, drawn as marks
//                  etched on a measuring glass. Only a calibration marks it.
//
// `{caption}` is the drill's name for the level its staircase moves
// ("Gap", "Offset", "Length"), from the drill's own messages; a drill
// names it as a heading names a quantity. `{level}`, `{from}` and `{to}`
// are a level with its unit, as the drill writes it ("12.0¢", "40 ms",
// "5 notes"). `{track}` is a track's letter, A, B or C, kept as written.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The calibration ──
  // Its name, a coined name: the glossary says whether a language
  // translates it or keeps it. The room's title in the calibration on its
  // own, and the pad that starts one beside the practice run's.
  calibration: 'Calibration',
  // What a calibration is, said as it opens and over its Begin pad.
  ritualStatus:
    'Three separate measurements run at once, shuffled trial by trial and pooled. Only this reading marks the glass.',
  // Under its Begin pad: how long it takes, and what it does.
  ritualSub: 'about 50 questions · marks the glass',
  // Under that: the protocol's terms. "The staircase" is the run's
  // adaptive ladder of trials; nothing else adapts.
  ritualNote:
    'No hints, no retries, no adaptation beyond the staircase itself. Stopping it marks nothing.',

  // ── The pads at rest: a practice run, or a calibration ──
  practice: 'Practice run',
  practiceSub: 'about a minute',
  calibrationSub: 'about 50 questions',

  // ── After a verdict: where the staircase goes next ──
  // The level stays where it is.
  levelHolds: '{caption} holds at {level}',
  // The level moves, from the level just asked to the next.
  levelMoves: '{caption} {from} → {to}',
  // The same in a calibration, which names the track the trial was on.
  trackLevelHolds: 'Track {track} · {caption} holds at {level}',
  trackLevelMoves: 'Track {track} · {caption} {from} → {to}',

  // The run line over the stage: the level being asked.
  runLevel: '{caption} {level}',
  // While a trial of two tones (or two parts) sounds: which is playing,
  // `{step}` of the trial's `{n}`.
  playing: plural({ other: 'Playing {step} of {n}' }),

  // ── A run stopped before it could read anything ──
  stoppedTracks:
    'Stopped before the tracks could finish. A calibration only counts when all three run to the end, so nothing was marked.',
  stoppedStaircase:
    'Stopped before the staircase turned. Nothing to read yet, and nothing marked.',

  // ── The three tracks' pendulums, to a screen reader ──
  // `{tracks}` is each track's `pendulumTrack`, joined by code with ", ".
  pendulums: 'Three track pendulums: {tracks}',
  // A track: its letter, and how many times its staircase has turned,
  // `{count}` of the `{n}` it needs.
  pendulumTrack: plural({ other: '{track} {count} of {n}' }),
} as const

export type ThresholdDrillMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 * A lead pad's name and its line share one row: the pad is 358 px, its row
 * 322 px inside its padding, less 6 between the two and 8 for the line's
 * "· ". The calibration's Begin is that pad, and so is the one a room shows
 * at rest: the Desk's drills and the Path's open so, and a sung run waits
 * there for the microphone. The outlined pad has a 1.5 px border and its
 * own fonts.
 *
 *   practice, practiceSub
 *                 the practice run's pad: 17 of Inter 600 at 16 px (8.04 px
 *                 a character) and 24 of Inter 500 at 14 px (6.97)
 *   calibration, calibrationSub
 *                 the calibration's outlined pad under it: 319 px less 6
 *                 and 7.4, 14 of Inter 600 at 15 px (7.53) and 30 of Inter
 *                 500 at 13 px (6.48). The name is also the room's title in
 *                 the calibration on its own: 245.9 px of Inter 600 at 17 px
 *                 (8.54), 28, so the pad is the tighter
 *   ritualSub     the line beside Begin (7, ear-stage.messages.ts): 36 of
 *                 Inter 500 at 14 px
 *   runLevel      the run line's pill over the stage. The pill has 330 px
 *                 inside its padding and border, and after the second
 *                 answer it also holds the staircase's trace, 72 px: with
 *                 that, "about 88 left" (78.6 px) and the 8 px gaps, 163.4
 *                 px of Inter 600 at 13 px (6.53) are left, 25 drawn: a
 *                 caption has 16 of them beside a level of 8
 *   playing       the row under the pads: 167.8 px of Inter 500 at 13 px
 *                 (6.48), 25 drawn
 *
 * `{caption}` is 6 characters as drawn ("Offset", "Length"), `{level}` 8
 * ("12 notes"), and `{step}` and `{n}` 1. Each budget gets back what its
 * placeholders count over that as written: runLevel 27, playing 32.
 */
const BUDGETS = {
  practice: 17,
  practiceSub: 24,
  calibration: 14,
  calibrationSub: 30,
  ritualSub: 36,
  runLevel: 27,
  playing: 32,
} as const

export const THRESHOLD_DRILL = /* @__PURE__ */ defineCopy(
  'i18n:ear-threshold-drill',
  EN,
  {
    es: () => import('./threshold-drill.messages.es'),
    de: () => import('./threshold-drill.messages.de'),
    fr: () => import('./threshold-drill.messages.fr'),
    it: () => import('./threshold-drill.messages.it'),
    hr: () => import('./threshold-drill.messages.hr'),
  },
  { budgets: BUDGETS },
)
