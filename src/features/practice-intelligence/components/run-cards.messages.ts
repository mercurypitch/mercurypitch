// ============================================================
// The cards a run on the Sing page ends with, the messages
// ============================================================
//
// TRANSLATOR NOTE. The website shows a card when a melody has been sung to
// its end, and another when a whole practice session is over. The first says
// how it went and, under that, how the last weeks went.
//
//   a run        one time through a melody, scored
//   the grade    a short word of praise over the score. "Pitch Perfect!" is a
//                play on words: every note in tune
//   a rating     each note is counted under one of five: perfect, excellent,
//                good, okay, off. "Off" is out of tune
//   cents        hundredths of a semitone, written ¢: how far a note was off
//   points       of the score, which goes to 100

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The run ──
  runComplete: 'Run Complete!',
  // By the score: from 90, from 80, from 65, from 50, and under it.
  grade: select({
    perfect: 'Pitch Perfect!',
    excellent: 'Excellent!',
    good: 'Good!',
    okay: 'Okay!',
    needsWork: 'Needs Work',
  }),
  // {n} counts the notes sung, and {cents} is how far off they were on
  // average, "8.4¢".
  notes: plural({
    one: '{n} note · {cents} avg',
    other: '{n} notes · {cents} avg',
  }),
  // Under the number of notes that got each rating.
  rating: select({
    perfect: 'Perfect',
    excellent: 'Excellent',
    good: 'Good',
    okay: 'Okay',
    off: 'Off',
  }),
  // The buttons. The first has its own name for a screen reader.
  again: 'Try Again',
  againName: 'Try again',
  close: 'Close',

  // ── The last weeks, under it ──
  recent: 'Recent Progress',
  // The tip over each of the last scores, drawn as bars. {percent} is "85%".
  score: 'Score: {percent}',
  thisWeek: plural({
    one: '{n} session this week · {percent} avg',
    other: '{n} sessions this week · {percent} avg',
  }),
  // How the score moves from week to week: {arrow} points up, down or ahead,
  // and {points} is a number, "20.0".
  perWeek: '{arrow} {points} pts/week',
  // The tip over a note that is often off, "32.5¢ avg deviation".
  deviation: '{cents} avg deviation',

  // ── The session ──
  sessionComplete: 'Session Complete!',
  // The melodies and rests it was made of.
  items: plural({
    one: '{n} item completed',
    other: '{n} items completed',
  }),
  newSession: 'New Session',
} as const

export type RunCardsMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build. A card is
 * 314 px wide inside on the desktop, less than a phone's 348:
 *
 *   runComplete        Inter 400 at 14.4 px in capitals, 1.44 px apart
 *                      (10.04 px a character)
 *   grade              Inter 800 at 48 px (23.88). The longest English has one
 *                      line on a phone and two on the desktop
 *   rating             five in one row of 282 px, 20 px apart: Inter 400 at
 *                      10.4 px in capitals, 0.52 px apart (6.73). Their
 *                      English fills it, 27 characters for the five together
 *   again, close       side by side, each after a picture: Inter 400 at
 *                      13.6 px (6.52)
 *   newSession         beside `close`, in the same type
 *   thisWeek, perWeek  side by side: Inter 400 and 600 at 11.2 px (5.46), 36
 *                      and 18 characters as they are read. Their placeholders
 *                      are 5 and 9 characters longer than their values
 *   sessionComplete    Inter 700 at 20.8 px (10.24)
 */
const BUDGETS = {
  runComplete: 30,
  grade: 14,
  rating: 9,
  again: 15,
  close: 8,
  thisWeek: 41,
  perWeek: 27,
  sessionComplete: 28,
  newSession: 21,
} as const

export const RUN_CARDS = /* @__PURE__ */ defineCopy(
  'i18n:run-cards',
  EN,
  {},
  { budgets: BUDGETS },
)
