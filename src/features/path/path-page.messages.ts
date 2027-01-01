// ============================================================
// The Path page, the messages
// ============================================================
//
// TRANSLATOR NOTE. The Path page draws the Ascent, the website's guided path:
// seven weeks of practice, each of seven days. It has two views, and a switch
// between them:
//
//   the trail   a night sky. Each week is an orb on a trail of light, week 1
//               at the foot and week 7 at the summit. Seven segments make a
//               ring around an orb, and one lights up for each day on which
//               the singer met their daily goal
//   the list    the same weeks, one under another, each with a row of its
//               seven days
//
// "The Ascent" is the path's name: a climb, as up a mountain. It has one in
// every language already: `ascent` in
// src/features/progress/progress-record.messages.ts ("Open Ascent") says it.
// The page's own name, Path, is `path` in src/lib/tab-names.messages.ts.
// MercuryPitch is the website's name, and stays as it is.
//
// A day is a practice day, and need not be the next on the calendar: a day
// left out costs nothing. What each week is called and asks is in
// path-weeks.messages.ts, and its card in path-week-guide.messages.ts.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── In both views ──
  // In small capitals over the page's title.
  eyebrow: 'MercuryPitch · Guided Path',
  // How a week stands: every day of it done, next to be begun, or not open
  // yet. In the trail it stands under the week's name, and in the list at the
  // end of the week's row. The week in hand says `dayOf` or `daysOf` instead.
  state: select({
    complete: 'Complete',
    available: 'Ready to begin',
    locked: 'Locked',
  }),

  // ── The switch between the views ──
  // The word before it, on a wide window alone, and its name to a screen
  // reader.
  view: 'View',
  chooseView: 'Choose Path view',
  // The first of its two buttons, beside a small drawing: the trail goes by
  // the path's name. The list goes by the page's, which is `path` in
  // src/lib/tab-names.messages.ts.
  toTrail: 'Ascent',

  // ── The trail ──
  // The title, large. `{ascent}` is `ascent` under it, in a brighter color:
  // together they are the path's name.
  title: 'The {ascent}',
  ascent: 'Ascent',
  // Under the title are these two, with a dash between them.
  tagline: 'Seven weeks through the craft of singing',
  taglineMore:
    'one luminous week at a time. Practice ~5 minutes a day and watch each orb fill.',
  // Once the singer has begun: the week in hand, of seven, and the days
  // practiced so far in all of them.
  progress: plural({
    one: 'Week {week} of {weeks} · {n} practice day so far',
    other: 'Week {week} of {weeks} · {n} practice days so far',
  }),
  // Beside an orb, over the week's theme.
  week: 'Week {week}',
  // Under the theme of the week in hand: `{day}` of its seven days are done.
  dayOf: plural({ other: 'Day {day} of {n}' }),
  // An orb's name to a screen reader, before a dash and how the week stands.
  // `{title}` is the week's own.
  orb: 'Week {week}: {title}',
  // At the foot of the page are these two, with a dash between them. A
  // segment is a part of the ring around an orb. Freeform singing is singing
  // what one likes, outside the path.
  foot: 'Any practice that meets your daily goal lights a segment',
  footMore: 'freeform singing counts too. Missing a day never empties a ring.',
  // At the end of the seventh week: a heading, then two sentences and a half
  // with a dash before the last half.
  finished: 'The Ascent, complete.',
  finishedText: 'Seven weeks, every orb radiant. Your voice has climbed',
  finishedMore:
    'keep it aloft with the daily session, or replay any week below.',

  // ── The list ──
  yourPath: 'Your Path',
  // The next control is the button of the next day, in a row of seven.
  listTagline:
    'Seven focused weeks. Each daily goal illuminates the next control from left to right.',
  // Once the singer has begun, beside the title: the week in hand, of seven,
  // then a dot, then the days practiced so far in all of them.
  weekOf: plural({ other: 'Week {week} of {n}' }),
  practiceDays: plural({
    one: '{n} practice day',
    other: '{n} practice days',
  }),
  // In very small capitals over the week's number, in a narrow column of its
  // own: a short form will do where the word has more than six letters.
  weekLabel: 'Week',
  // At the end of the row of the week in hand: `{done}` of its seven days.
  daysOf: plural({ other: '{done} of {n} days' }),
  // The row of a week's days, by its name to a screen reader.
  weekDays: 'Week {week}: seven practice days',
  // Under a day's button, and the button's name to a screen reader, by how
  // the day stands: done, today's, open but not begun, or not open yet. The
  // button opens the week's card.
  day: 'Day {day}',
  dayButton: select({
    complete: 'Week {week}, day {day}, completed. Open week details',
    current: 'Week {week}, day {day}, current. Open week details',
    available: 'Week {week}, day {day}, ready. Open week details',
    locked: 'Week {week}, day {day}, locked',
  }),
  // At the foot of the list.
  listFoot:
    'Completed days stay open. The next day unlocks when your daily practice goal is met; missing a day never erases progress.',
  // At the end of the seventh week, beside a mark that says 7/7.
  listFinished: 'The Ascent, complete',
  listFinishedText: 'Every week remains open for replay and review.',
} as const

export type PathPageMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build. What is
 * not listed wraps.
 *
 *   toTrail     a button of the switch, beside its drawing, 95 px at every
 *               width of a phone, Inter 600 at 12 px (6.8 px a letter)
 *   weekLabel   a column of 39 px, Inter 700 at 8 px in capitals (6.5)
 *   day         under a day's button, 53 px from the next one, Inter 600 at
 *               8.5 px (4.9): 9 characters as it is drawn, and `{day}` is
 *               one of them
 */
const BUDGETS = {
  toTrail: 14,
  weekLabel: 6,
  day: 13,
} as const

export const PATH_PAGE = /* @__PURE__ */ defineCopy(
  'i18n:path-page',
  EN,
  {},
  { budgets: BUDGETS },
)
