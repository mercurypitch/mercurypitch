// ============================================================
// The website's Home, the messages: the head of the page, the streak and
// today's session
// ============================================================
//
// TRANSLATOR NOTE. Home is where the website's app opens. From the top: a
// greeting over the day's date, with three links beside it, and then a card
// with the singer's streak, their week in numbers and today's session. What
// stands under it has messages of its own: the Legend
// (legend-hero.messages.ts), the Room Hall and the gallery of rooms.
//
//   streak    days in a row that count. A day counts once five minutes are
//             sung in it
//   freeze    saves a streak: when a day passes without singing, one is spent
//             by itself to cover it. A singer holds three at most, and the
//             card says "banked" of them, as of money put by
//   repair    another way to save one, by hand, once the streak is lost
//   session   four short segments to sing one after another, picked for this
//             singer. The page also calls it a routine and a workout
//   drill     one exercise, sung and scored
//
// The 30 days and 72 hours in the texts are the website's rules. Any other
// number is a placeholder.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The head of the page ──
  // Large, at the top left, by the clock: before noon, before six in the
  // evening, and after. Today's date stands under it.
  greeting: select({
    morning: 'Good morning',
    afternoon: 'Good afternoon',
    evening: 'Good evening',
  }),
  // Three links beside the greeting. The first opens the Room Hall, a drawn
  // hall with a door to every room, and has a tip of its own; the tip over
  // the second is in current-lesson.messages.ts. The third opens the news of
  // each version.
  rooms: 'Rooms',
  roomsTip: 'Open the interactive room hall',
  lessons: 'Lessons',
  whatsNew: "What's new",

  // ── The streak ──
  // Under a large number, the days in a row: write the words without the
  // number. English has one form, as in "a 5 day streak"; a language whose
  // words follow the number adds its own.
  dayStreak: plural({ other: 'day streak' }),
  // The tip over a small number and three snowflakes: how many freezes the
  // singer holds, `{held}`, of the `{n}` there is room for.
  freezesHeld: plural({
    other: '{held} of {n} streak freezes (each covers one missed day)',
  }),
  // Under a bar that fills with the minutes sung today: `{goal}` minutes are
  // enough, five. "min" is short for minutes.
  todayCounts: 'Today counts: {goal} min sung',
  todaySoFar: '{minutes} of {goal} min today keeps the streak',

  // An "i" beside that line, by its name to a screen reader, and the three
  // paragraphs it opens. `{n}` is five, `{start}` two and `{max}` three.
  howStreak: 'How the streak works',
  howADayCounts: plural({
    other:
      'Sing for {n} minutes and the day counts. Anything you practice counts: sessions, exercises and challenges alike.',
  }),
  howFreezes:
    'Miss a day and a banked freeze covers it automatically, the next time you sing. You start with {start} and earn one more every 30 days, up to {max}.',
  // "favour" is spelled the British way here.
  howRepair:
    'If a gap is longer than your freezes can cover, the streak goes back to zero. Then a one-off repair can restore it for free, within 72 hours, once a month. Repair is a separate favour: it never spends a freeze.',

  // Three numbers side by side, each with its words under it in small print:
  // the drills sung in the last seven days, their average score in percent,
  // and the longest streak this singer has had, in days. Write the words
  // without the number.
  drillsThisWeek: plural({ other: 'drills this week' }),
  averageScore: 'avg score',
  bestStreak: 'best streak',

  // A warning, while nothing is sung yet today: the streak goes on if they
  // sing, and if they do not, a freeze covers the day, or nothing does.
  // `{n}` is the streak's days and `{goal}` five.
  openToday: plural({
    other:
      'Your {n}-day streak is open today. Sing {goal} minutes to keep it, or a freeze will cover the gap.',
  }),
  endsToday: plural({
    other:
      'Your {n}-day streak ends today unless you sing. You have no freezes left to cover it.',
  }),
  // The freezes the singer holds, in small print under the numbers.
  freezesBanked: plural({
    one: '{n} freeze banked',
    other: '{n} freezes banked',
  }),

  // A button, after a streak was lost: it brings back the `{n}` days there
  // were, three or more. Then a notice says what came of it.
  repair: plural({ other: 'Repair streak: restore {n} days (free)' }),
  repaired: plural({ other: 'Streak restored: {n} days' }),
  repairTooLate:
    'That streak can no longer be repaired. The 72-hour window has passed.',
  repairFailed:
    'The streak could not be repaired. Nothing was changed; try again in a moment.',

  // ── Today's session, before there is one ──
  // The heading of the card's lower half, over a session as well.
  todaysSession: "Today's session",
  // What a session is made of, four small labels in a row: a warm-up, a drill
  // for what the singer misses most, something they have not done yet, and a
  // phrase from a real song.
  stepWarmUp: 'Warm up',
  stepWeakSpot: 'Weak spot',
  stepNewSkill: 'New skill',
  stepRealPhrase: 'A real phrase',
  // An "i" at the end of that row, by its name to a screen reader, and what
  // it opens.
  howChosen: "How today's session is chosen",
  chosen:
    'Four short segments, picked from your practice history. The weak-spot drill targets whatever you have been missing most. Pick a length and it builds one for you.',
  // A menu of three lengths, by its name to a screen reader, and the three,
  // each with about how many minutes it takes.
  sessionLength: 'Session length',
  length: select({
    short: 'Short (~5 min)',
    standard: 'Standard (~8 min)',
    long: 'Long (~12 min)',
  }),
  // The large button that makes one.
  startSession: "Start today's session",

  // ── The session ──
  // Beside the heading: about how long all of it takes.
  aboutMinutes: '~{minutes} min',
  // Over the list, for a singer who comes back in the middle of a session:
  // `{n}` of its `{all}` segments are done.
  resuming: plural({
    other: 'Picking up where you left off: {n} of {all} done.',
  }),
  // A segment's kind, by its name in the list. The drill's own name follows
  // it, after a dot: "Exercise · Long Note".
  segment: select({
    warmup: 'Warm-up',
    exercise: 'Exercise',
    'challenge-prep': 'Challenge',
    cooldown: 'Cool-down',
  }),
  // In small print on the segment's line: how long it takes.
  segmentMinutes: '{minutes} min',
  // The button on the segment that is next. The second is for a singer who
  // comes back to a session.
  start: 'Start',
  resume: 'Resume',
  // The tip over the tick beside that button, which marks the segment done by
  // hand: for a guided segment, which has no score, and for one that would
  // have been scored. The first is also the button that says yes when the
  // page asks if they are sure.
  markDone: 'Mark done',
  markDoneUnsung: 'Mark done without singing',
  // A link under the list: it puts this session away.
  another: 'Choose a different workout',

  // Once every segment is done, and the three buttons under it: the same
  // session again, a new one, and a link to this one for somebody else.
  complete: 'Session complete. Nice work today.',
  again: 'Practice again',
  newRoutine: 'New routine',
  share: 'Share',
  // Two notices, after Share.
  linkCopied: 'Routine link copied.',
  linkNotCopied: 'Could not copy the link.',

  // ── The offer of an account ──
  // At the foot of the card, for a singer with no account and a streak of
  // `{n}` days, two or more. Under it are two buttons: `createAccount` in
  // src/lib/check-up/then-and-now.messages.ts, and one that puts it off.
  streakLivesHere: plural({
    other:
      '{n} days in a row. Right now that lives only in this browser. An account carries it to your phone, and keeps it if you clear your history.',
  }),
  notNow: 'Not now',
} as const

export type HomePageMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in the web build.
 * What is not listed wraps.
 *
 *   rooms, lessons, whatsNew
 *                three links in one row, Inter 600 at 13.6 px (6.64 px a
 *                character), 32 characters for the three
 *   drillsThisWeek, averageScore, bestStreak
 *                two lines of 101 px, Inter 400 at 12 px (5.76), so a word
 *                has 17 characters at most
 *   startSession one line of a button, 324 px less its sides, Inter 650 at
 *                14.4 px (7.06)
 *   start, resume
 *                a button at the end of the segment's line, Inter 600 at
 *                13.12 px (6.4). It never shrinks, so a longer word takes its
 *                room from the segment's name: past 7 characters "Exercise ·
 *                Long Note" is on two lines, and past 10 on three at 320 px
 *   repair       one line of a button, Inter 600 at 13.6 px (6.64). The
 *                English fills it at 320 px
 *   notNow       a button, Inter 500 at 11.84 px (5.73), in one row with
 *                "Create a free account": 38 characters for the two
 *   markDone     as `delete` in confirm-dialog.messages.ts, whose place it
 *                takes beside `cancel` from there
 */
const BUDGETS = {
  rooms: 7,
  lessons: 10,
  whatsNew: 15,
  drillsThisWeek: 25,
  averageScore: 25,
  bestStreak: 25,
  startSession: 39,
  start: 10,
  resume: 10,
  repair: 43,
  notNow: 11,
  markDone: 20,
} as const

export const HOME_PAGE = /* @__PURE__ */ defineCopy(
  'i18n:home-page',
  EN,
  {},
  { budgets: BUDGETS },
)
