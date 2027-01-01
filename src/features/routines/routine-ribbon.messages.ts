// ============================================================
// The strip over a drill of the daily routine, the messages
// ============================================================
//
// TRANSLATOR NOTE. A drill of today's routine opens as any exercise does, and
// this strip stands over it: where in the routine the singer is, every
// segment of it in a row, and, once the drill is done, a button to the next
// one. A few seconds after a drill the next one opens by itself, unless the
// singer stays. The singer has just sung and looks up for a moment, so every
// word here is short.
//
//   segment   one part of the routine: a warm-up, a drill, a cool-down
//   run       one go at a drill. A segment may ask for several
//
// The segments go by their drills' names (segment-labels.messages.ts), and
// the routine by its own (routine-names.messages.ts). The Warm-up path counts
// down to its next stop in nearly the same words: say `next`, `stay` and
// `continuing` as `next`, `stay` and `countdown` in
// src/features/warm-up/warm-up.messages.ts do in your language.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── At the top ──
  // The segment in hand, of all there are; then, where a segment asks for
  // several runs, which of them it is.
  segmentOf: plural({ other: '{segment} of {n}' }),
  runOf: plural({ other: 'Run {run} of {n}' }),
  // A button to Home, where the routine is listed.
  back: 'Back to routine',

  // ── The segments, in a row ──
  // Two that no drill names: a run up to one of the website's challenges, and
  // one that says nothing more of itself.
  challenge: 'Challenge',
  practice: 'Practice',

  // ── Once the drill is done ──
  // The large button, with an arrow after it and the seconds that are left. It
  // opens the next segment, or starts the next run of the same drill.
  next: 'Next: {segment}',
  startRun: plural({ other: 'Start run {run} of {n}' }),
  // Beside it, while the seconds count down: the next one is not to open.
  stay: 'Stay here',
  // The same to a screen reader, said once. `{stay}` is the button above, by
  // its name.
  continuing: plural({
    other: 'Continuing to {segment} in {n} seconds. Choose {stay} to cancel.',
  }),
  startingRun: plural({
    other: 'Starting the next run in {n} seconds. Choose {stay} to cancel.',
  }),
  // For a singer who stayed twice: nothing opens by itself any more.
  stopCounting: 'Stop counting down',
  // After the last segment are these two, with a dash between them.
  last: 'That was the last one',
  lastMore: 'today’s session is complete.',
} as const

export type RoutineRibbonMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build. What is
 * not listed wraps, or stands in a row that scrolls.
 *
 *   segmentOf, runOf, back
 *            one row on a phone, 252 px for the three at 320 px (322 at 390),
 *            Inter at 11.52 px, 700, 600 and 400 (6.2 px a character, 6.1
 *            and 5.9): 8, 14 and 18 characters as they are drawn, where
 *            `{segment}`, `{run}` and `{n}` are one digit each
 */
const BUDGETS = {
  segmentOf: 18,
  runOf: 20,
  back: 18,
} as const

export const ROUTINE_RIBBON = /* @__PURE__ */ defineCopy(
  'i18n:routine-ribbon',
  EN,
  {},
  { budgets: BUDGETS },
)
