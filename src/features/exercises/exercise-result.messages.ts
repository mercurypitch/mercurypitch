// ============================================================
// How a run of a drill went, the messages
// ============================================================
//
// TRANSLATOR NOTE. A drill of the website's Exercises page is sung in runs,
// and this is what it says of them: a word as each note is done, a card when
// the run is over, and the last scores in a corner. The frame around the
// drill has messages of its own (exercise-shell.messages.ts).
//
//   run      one time through a drill. It is scored from 0 to 100
//   Manual   a run without a timer, which the singer ends
//   hold     a note held, in a drill that a check of the voice asked for.
//            Such a drill has no scores
//   replay   the recording of a run, for the singer to hear. It stays on
//            their device
//   cents    a hundredth of a semitone, written with its sign: "¢"

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── As each note is done ──
  // A word that flashes over the drill, from 90, from 75, from 50 and under
  // it. Behind it stands how many notes in a row went well, "x3".
  tier: select({
    perfect: 'Perfect',
    great: 'Great',
    close: 'Close',
    missed: 'Missed',
  }),
  combo: plural({ other: 'x{n}' }),

  // ── The card: a score ──
  // Behind the score, "72%": that it is the best so far, or how far it is from
  // the last one, "+8 vs last".
  newBest: 'New best!',
  vsLast: '{change} vs last',

  // ── The card: no score ──
  // In the score's place, where the singer ended the run before its time, or
  // a Manual run has less singing in it than {n} seconds.
  stoppedEarly: 'You stopped before the end, so this run was not scored.',
  tooShort: plural({
    other:
      'Sing for at least {n} seconds for a score. This run counts as practice.',
  }),

  // ── The card: a hold ──
  // Its heading: all of it was sung, next to nothing was heard, the singer
  // ended it, or they ended it because it felt wrong.
  hold: select({
    complete: 'Hold complete',
    again: 'Hold needs another try',
    paused: 'Hold paused',
    comfort: 'Stopped for comfort',
  }),
  // Under the second and the last of them.
  tooQuiet:
    'We did not hear enough sustained voice to count this hold. Check the microphone, then try the same hold again.',
  endForToday: 'End this dose for today. No further hold is suggested.',

  // ── The card: the line that was sung ──
  // Under a small drawing of it: whose line it is, and the moment that was
  // furthest from its note. {cents} is "41¢" in bold, {note} a note's name,
  // "A3", written the same in every language, and {time} a number of seconds
  // into the run, "1.3".
  yourRun: 'Your run',
  noTarget: 'No target to compare to',
  furthestOff: select({
    sharp: 'Furthest off: {cents} sharp of {note} at {time}s',
    flat: 'Furthest off: {cents} flat of {note} at {time}s',
  }),

  // ── The card: no replay ──
  // At its foot, where there is nothing to keep. The first two are for a
  // browser that cannot record, the others for a recording that failed. A run
  // without a score gets the second of each.
  cannotRecord: 'This browser can score the run but cannot record a replay.',
  cannotRecordUnscored: 'This browser cannot record a replay.',
  noReplay: 'No replay was captured. Your score is unchanged.',
  noReplayUnscored: 'No replay was captured.',

  // ── The last scores ──
  // In a corner before a run: the last score, up to two before it, and the
  // best, "Best 84%". A screen reader is told what they are.
  scores: 'Your recent scores',
  lastScore: 'Last score',
  best: 'Best {percent}',
} as const

export type ExerciseResultMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web app. The last
 * scores are one row, 334 px inside at 390 px wide: `lastScore`, Inter 400 at
 * 10.56 px in capitals (7.6 px a letter), up to three scores, and `best`,
 * Inter 400 at 11.52 px (6.1). They hold 11 and 9 letters as they are drawn,
 * and `best` has 14 with its placeholder, which is at most "100%". A longer
 * one takes a second row, as English has at 360 px. All else here wraps.
 */
const BUDGETS = {
  lastScore: 11,
  best: 14,
} as const

export const EXERCISE_RESULT = /* @__PURE__ */ defineCopy(
  'i18n:exercise-result',
  EN,
  {},
  { budgets: BUDGETS },
)
