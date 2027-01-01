// ============================================================
// The card of a week of the Ascent, the messages
// ============================================================
//
// TRANSLATOR NOTE. On the Path page a week opens into a card: what the week
// is for, the drills that serve it, one large button, and links to videos by
// other people. The week's own words (its theme, its title, its goals) are in
// path-weeks.messages.ts; these stand around them.
//
// "The Ascent" is the path's name, a climb as up a mountain. It has one in
// every language already: `ascent` in
// src/features/progress/progress-record.messages.ts ("Open Ascent") says it.
// Ear Lab and Zen are names of rooms, and stay in English: in the Ear Lab one
// trains one's hearing, and Zen is a quiet stage to sing a pattern on. A
// video's title and its maker's name stay as they were given.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The head of the card ──
  // In small capitals over its title: the week and its theme, which is
  // `theme` in path-weeks.messages.ts. The second is for the week in hand,
  // and adds the day, of seven, that the singer is on or has tapped.
  kicker: 'Week {week} · {theme}',
  kickerDay: plural({ other: 'Week {week} · {theme} · Day {day} of {n}' }),

  // ── A week that is not open yet ──
  // All its card says. `{week}` is the number of the week before.
  unlocks:
    'Unlocks after Week {week}. One day opens at a time, each as your practice goal is met.',

  // ── What the week holds ──
  // Beside a bar that fills: `{done}` of the week's seven days are done.
  days: plural({ other: '{done} / {n} days' }),
  // The tip over a button that opens a drill. The button says the drill's
  // name alone, and both take it from `exerciseInLine` in
  // src/features/routines/segment-labels.messages.ts.
  practiceDrill: 'Practice {exercise} now',
  // A button that opens a drill of the Ear Lab, and the tip over it.
  // `{drill}` is that drill's name.
  earDrill: 'Ear Lab · {drill}',
  earDrillTip: 'Measure this in the Ear Lab: {drill}',
  // A button that opens a pattern to sing in Zen, and the tip over it.
  // `{exercise}` is the pattern's title. The last one is the tip where the
  // pattern's title is not known.
  zen: 'Zen · {exercise}',
  zenTip: 'Open {exercise} in Zen practice',
  zenTipUnnamed: 'Open guided pattern in Zen practice',

  // ── The large button ──
  // Before the singer has begun the path.
  begin: 'Begin The Ascent',
  // In the week in hand: it starts today's session, or the same one once more
  // when it is done. `{n}` is about how many minutes that takes.
  practiceToday: plural({ other: 'Practice today · ~{n} min' }),
  practiceAgain: plural({ other: 'Practice again · ~{n} min' }),
  // A notice, when it starts a session that is done already: these two, with
  // a dash between them.
  routineDone: "Today's routine is done",
  runningAgain: 'running it again.',

  // ── In place of the button ──
  // On a week that is open but not in hand, and on one that is done. A
  // drill is one of the buttons over this line.
  preview:
    'Preview this week through any drill above. Your daily progress continues on Week {week}.',
  revisit:
    'Complete. These drills stay open whenever you want to revisit them.',

  // ── The links ──
  // Over them, in small capitals: more on the week's theme.
  goDeeper: 'Go deeper',
  // Under a video's title: who made it, and how long it is.
  byline: plural({ other: '{author} · {n} min' }),
} as const

export type PathWeekGuideMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in the web
 * build. What is not listed wraps.
 *
 *   begin, practiceToday, practiceAgain
 *             one line of the card's large button, 283 px, Inter 650 at
 *             14.5 px (7.5 px a character)
 */
const BUDGETS = {
  begin: 37,
  practiceToday: 37,
  practiceAgain: 37,
} as const

export const PATH_WEEK_GUIDE = /* @__PURE__ */ defineCopy(
  'i18n:path-week-guide',
  EN,
  {},
  { budgets: BUDGETS },
)
