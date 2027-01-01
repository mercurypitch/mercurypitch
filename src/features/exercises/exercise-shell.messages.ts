// ============================================================
// The frame around one of the website's drills, the messages
// ============================================================
//
// TRANSLATOR NOTE. A drill of the website's Exercises page opens in a frame
// that all of them share, with the drill's name in its head. Before a run the
// singer sets how long it lasts, may hear an example and starts. During it
// there is a button to stop. After it a card says how it went
// (exercise-result.messages.ts) and the same button starts the next run.
//
//   drill, exercise   a short exercise with a score
//   run               one time through it
//   Merc              the website's mascot. He sings before the singer does,
//                     and his name stays
//
// A GUIDED drill is one that a check of the voice asked for. The check is part
// of Hear Yourself, the page that keeps a singer's recordings, and what it
// found is a FOCUS READING. The drill is then a few HOLDS, notes held one
// after the other, in one or more SETS, without a score. How much of it is
// asked for is the DOSE. It is small on purpose, and it ends at once when
// something feels wrong. Say all of it as a teacher does who looks after a
// voice. It is no medical advice.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The head ──
  // Back to the list of drills, with an arrow in front of the word. In a room
  // with Merc it is what a screen reader says for a button that is an arrow.
  back: 'Back',
  // The name of a button that is a question mark.
  whatIsIt: 'What is this exercise?',
  // A small pill: the drill's level, from 1 to 10, or the word for a guided
  // drill. Two lines explain the pill where the pointer rests on it, with a
  // dash between them.
  level: 'Lv {level}',
  guided: 'Guided',
  levelTip: 'Adaptive difficulty level (1-10)',
  levelTipMoves: 'adjusts to your recent scores',

  // ── How long a run lasts ──
  // A row of pills, and its name to a screen reader: the run ends by itself
  // after so many seconds and is scored. Manual has no timer: the singer ends
  // the run. Custom is a length of the singer's own, set with a slider. Manual
  // and Custom say more where the pointer rests on them; Manual's two lines
  // have a dash between them.
  timer: 'Auto-score timer',
  manual: 'Manual',
  manualTip: 'No timer',
  manualTipStop: 'you press Stop',
  custom: 'Custom',
  customTip: 'Pick any length between the presets',
  customSlider: 'Custom run length in seconds',
  // A length, "45s", on its pill, next to the slider and as what is left of a
  // run. From a minute on it is a clock time the program writes, "1:30".
  seconds: '{n}s',

  // ── Before a run ──
  // Under the settings, for a drill that records the singer. The second is
  // for one that gives no score. "Its" is the run's.
  recordsScores:
    'Scores save without audio. After the run, choose whether to keep its temporary local replay.',
  recordsRuns:
    'Runs save without audio. After the run, choose whether to keep its temporary local replay.',
  micRefused:
    'Microphone access denied. Please allow mic access and try again.',
  // The button that opens the microphone and begins, here and on the drill's
  // card. After a run it reads `again`, or in a routine, where the same drill
  // is sung several times, which run is next.
  start: 'Start',
  again: 'Try Again',
  nextRun: 'Start run {n} of {total}',
  // Under it: Merc sings what the drill asks for. While he does the button
  // says so and cannot be pressed.
  hearIt: 'Hear it first',
  listen: 'Listen…',

  // ── A run ──
  // The name of a button that is a square. It ends the run: with a score
  // where there is no timer, and without one before the timer is over.
  stopAndScore: 'Stop & Score',
  stop: 'Stop',

  // ── A guided drill ──
  // Its panel's name to a screen reader, and the small word at its top.
  dose: 'Guided practice dose',
  focus: 'Focus practice',
  // How much is asked for, in up to three parts with a dot between them:
  // "1 set · 2 holds · 5s each". {length} is `seconds` or a clock time.
  sets: plural({ one: '{n} set', other: '{n} sets' }),
  holds: plural({ one: '{n} hold', other: '{n} holds' }),
  each: '{length} each',
  // Where the singer is in it: the hold they are at, then how many of them are
  // done, and the end of it.
  hold: 'Hold {n} of {total}',
  holdAgain: 'Hold {n} of {total} needs another try',
  holdPaused: 'Hold {n} of {total} paused',
  holdsDone: plural({ other: '{done} of {n} holds complete' }),
  doseDone: 'Guided dose complete',
  doseEnded: 'Dose ended',
  // For a dose that says no number: one that was checked beforehand, and that
  // has its limits.
  doseReviewed: 'Reviewed bounded dose',
  // Under it, one of these at all times.
  stopAtOnce: 'Stop immediately if anything feels uncomfortable.',
  stopSet: 'Stop this guided set if anything feels uncomfortable.',
  // Once the singer stopped a hold: a question and its two answers.
  howItFelt: 'How did stopping feel?',
  feltFine: 'It felt fine; I just paused',
  feltWrong: 'It felt uncomfortable',
  // The button to the next hold, or to the same one again, and at the end back
  // to what the check found.
  nextHold: 'Next hold · {n} of {total}',
  sameHold: 'Retry hold · {n} of {total}',
  backToFocus: 'Return to Focus reading',

  // ── A notice ──
  // A device has a volume of its own for while the microphone is on. To a
  // singer who gave a run up at its start, as they may not have heard Merc.
  unheard: select({
    phone:
      'Could not hear Merc? Start again and press volume up while he sings. Your phone keeps a separate volume for when the mic is on.',
    iPad: 'Could not hear Merc? Start again and press volume up while he sings. Your iPad keeps a separate volume for when the mic is on.',
    tablet:
      'Could not hear Merc? Start again and press volume up while he sings. Your tablet keeps a separate volume for when the mic is on.',
  }),
} as const

export type ExerciseShellMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web app at 390 px
 * wide, and at 320 px for a button that never wraps:
 *
 *   the head   `back` behind its arrow, the drill's name and the pill share a
 *              line, and the name is cut where it runs out of room. Beside the
 *              147 px of "Long Note Practice" the two have room for 13 letters
 *              as they are drawn, `back` of Inter 600 at 12.48 px (6.8 px a
 *              letter) and the pill of Inter 700 at 10.88 px (6.4). The phone
 *              app's words for Back, in five languages, fit there beside a
 *              level of seven letters ("Liv. 10"). Only Pitch Hold is guided,
 *              with a name of 79 px, which leaves `guided` its 10
 *   the pills  three in a row, 67 px inside each at 320 px, of Inter 600 at
 *              13.12 px (7.1)
 *   the dose   `focus`, Inter 750 at 10.4 px in capitals, and where the singer
 *              is, Inter 700 at 12.8 px, share a line of 336 px: 16 and 29
 *              letters as they are drawn. The second is cut with "…" beyond
 *              that, as its longest in English is at 320 px
 *
 * A placeholder counts as written. So the holds have the difference back: 29
 * with a digit for each, and 36 or 37 with the names in the braces. The large
 * button, and the ones under it, take a second line.
 */
const BUDGETS = {
  back: 8,
  level: 12,
  guided: 10,
  manual: 9,
  custom: 9,
  seconds: 10,
  focus: 16,
  hold: 37,
  holdAgain: 37,
  holdPaused: 37,
  holdsDone: 36,
  doseDone: 29,
  doseEnded: 29,
  doseReviewed: 29,
} as const

export const EXERCISE_SHELL = /* @__PURE__ */ defineCopy(
  'i18n:exercise-shell',
  EN,
  {},
  { budgets: BUDGETS },
)
