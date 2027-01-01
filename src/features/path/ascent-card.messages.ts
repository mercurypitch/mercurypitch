// ============================================================
// The Ascent's card on Home, the messages
// ============================================================
//
// TRANSLATOR NOTE. A card on Home that leads to the Ascent, the website's
// guided path of seven weeks: a small orb, two or three lines beside it, and
// an arrow. The whole card is one button. "The Ascent" is the path's name, a
// climb as up a mountain, and has one in every language already: `ascent` in
// src/features/progress/progress-record.messages.ts ("Open Ascent") says it.
// An orb stands for a week, and lights up day by day.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // The card's name to a screen reader. `path` in the `full` names of
  // src/lib/tab-names.messages.ts says the same of the page it opens: say it
  // alike.
  open: 'Open The Ascent guided path',
  // Over the card's heading, in small capitals: the path's name.
  ascent: 'The Ascent',

  // ── Before the singer has begun ──
  begin: 'Begin your guided path',
  // Under it are these two, with a dash between them. `{n}` is seven.
  weeks: plural({ other: '{n} weeks, one orb at a time' }),
  lights: 'your daily practice lights the way.',

  // ── On the way ──
  // The heading: the week in hand and its title, which is `title` in
  // path-weeks.messages.ts.
  week: 'Week {week} · {title}',
  // Under it: `{done}` of the week's seven days.
  days: plural({ other: '{done} / {n} days this week' }),

  // ── At the end ──
  finished: 'The Ascent, complete',
  finishedText: 'Every orb radiant. Replay any week.',
} as const

export type AscentCardMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build. What is
 * not listed wraps.
 *
 *   begin, finished
 *           the card's heading, Inter 650 at 15 px (7.8 px a character): one
 *           line of 227 px at 390 px. It has two rows at 320 px, one at 360
 *   week    the same line: 29 characters as it is drawn, with the longest
 *           `title` of path-weeks.messages.ts in it. What the word for the
 *           week takes more than "Week", the titles have less
 */
const BUDGETS = {
  begin: 29,
  week: 23,
  finished: 29,
} as const

export const ASCENT_CARD = /* @__PURE__ */ defineCopy(
  'i18n:ascent-card',
  EN,
  {},
  { budgets: BUDGETS },
)
