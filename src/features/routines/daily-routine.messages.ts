// ============================================================
// The daily routine's panel, the messages
// ============================================================
//
// TRANSLATOR NOTE. A narrow panel at the side of Home, Path and Exercises,
// 240 px wide, that opens under its heading. It holds today's routine: a few
// segments to sing one after another, a warm-up, drills, and a cool-down.
// Home draws the same routine in a card of its own, and calls it a session
// (src/pages/home-page.messages.ts).
//
//   segment   one part of the routine: a row with its kind, its drill, and
//             how long it takes
//   drill     one exercise, sung and scored
//   run       one go at a drill. A segment may ask for several
//
// The drills' names are in segment-labels.messages.ts, and the routines' own
// in routine-names.messages.ts.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The heading ──
  title: 'Daily Practice',
  // In a small badge beside it, once every segment is done. Before that it
  // counts them ("2/4").
  done: 'Done',

  // ── Before there is a routine ──
  none: 'No routine for today yet.',
  // Two menus, each after its name, which has 44 px: what the routine is for,
  // and how long it takes.
  focus: 'Focus',
  length: 'Length',
  // The first two of the focus menu, before the routines by name. The first is
  // `auto` and `autoMore` with a dash between them: the website picks what the
  // singer misses most. The second leaves it to chance.
  auto: 'Auto',
  autoMore: 'target my weak spots',
  surprise: 'Surprise me',
  lengthOption: select({
    short: 'Short (~5 min)',
    standard: 'Standard (~8 min)',
    long: 'Long (~12 min)',
  }),
  // The button that makes one.
  generate: "Generate Today's Routine",

  // ── The routine ──
  // Beside its name: about how long all of it takes.
  aboutMinutes: plural({ other: '~{n} min' }),
  // A segment's kind, alone on its row. The third is a run up to one of the
  // website's challenges, which are drills sung against a target.
  segment: select({
    warmup: 'Warmup',
    exercise: 'Exercise',
    'challenge-prep': 'Challenge Prep',
    cooldown: 'Cool-down',
  }),
  // Its kind with the drill's name after it: "Exercise: Long Note".
  segmentDrill: '{segment}: {exercise}',
  // In small print on the row: how many runs the segment asks for, and, on
  // the segment in hand, which of them comes next.
  runs: plural({ other: '{n} x' }),
  runOf: plural({ other: '{run} of {n}' }),
  // And how long it takes: "m" is short for minutes.
  minutes: plural({ other: '{n}m' }),
  // Tips over the round button that starts the segment in hand. The first is
  // for a run up to a challenge, and opens the Challenges page. A drill's name
  // is `exerciseInLine` in segment-labels.messages.ts.
  toChallenges: 'Go to Challenges',
  startWarmup: 'Start guided warmup',
  startCooldown: 'Start guided cool-down',
  startDrill: 'Start {exercise}',
  // Tips over the tick beside it, which marks the segment done by hand: for a
  // guided segment, which has no score, and for one that would have been
  // scored. The second asks first (manual-complete.messages.ts).
  markComplete: 'Mark complete',
  markCompleteUnsung: 'Mark complete without singing',
  // Under the rows, once every segment is done.
  complete: 'Routine complete! Great work today.',
  // Beside a box to tick.
  autoContinue: 'Continue to the next segment automatically',

  // ── At the foot ──
  // Two buttons: the first puts this routine away and offers another. The
  // second copies a link to it, for somebody else, and has a tip.
  another: 'New Routine',
  share: 'Share',
  shareTip: 'Copy shareable routine link',
  // While the link is made, beside a ring that fills, and once it is copied.
  // When it could not be, a notice says `notCopied` from
  // src/features/routing/shared-links.messages.ts.
  linking: 'Generating Link...',
  linkCopied: 'Copied to clipboard!',
} as const

export type DailyRoutineMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build. The
 * panel is 240 px wide on every screen. What is not listed wraps.
 *
 *   title, done   one line between them, 168 px, Inter 600 at 13 px (6.5 px
 *                 a character) and at 11 (5.6)
 *   focus, length 44 px before a menu, Inter 400 at 11.52 px (6.2)
 *   auto, autoMore, surprise, lengthOption
 *                 a line of a menu, 153 px, Inter 500 at 11.52 px (6.1). The
 *                 first two are one line, with three characters between
 *                 them, and the English fills it
 *   generate      one line of a button, 187 px, Inter 600 at 12 px (6.2)
 *   segment       in the row of a warm-up in hand it shares 105 px with its
 *                 frame (`pattern` in segment-labels.messages.ts) and the
 *                 minutes, Inter 400 at 12 px (6.2). It may wrap, as
 *                 "Cool-down" does there, so a word of more than 8 letters
 *                 wants a soft hyphen (\u00ad) where it may part
 *   runs, runOf, minutes
 *                 at the end of a row, Inter 400 at 11 px (5.7). Each takes
 *                 its room from the drill's name. `{run}` and `{n}` are one
 *                 digit
 *   another, share
 *                 two buttons side by side, 151 px for the two texts, Inter
 *                 600 at 12 px (6.6)
 */
const BUDGETS = {
  title: 18,
  done: 7,
  focus: 7,
  length: 7,
  auto: 4,
  autoMore: 20,
  surprise: 24,
  lengthOption: 24,
  generate: 30,
  segment: 14,
  runs: 6,
  runOf: 13,
  minutes: 5,
  another: 14,
  share: 9,
} as const

export const DAILY_ROUTINE = /* @__PURE__ */ defineCopy(
  'i18n:daily-routine',
  EN,
  {},
  { budgets: BUDGETS },
)
