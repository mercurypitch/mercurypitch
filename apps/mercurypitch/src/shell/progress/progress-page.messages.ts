// ============================================================
// The phone's Progress page, the messages: what stands around the record
// ============================================================
//
// TRANSLATOR NOTE. The Progress page shows a singer what their practice has
// come to, one card under another. What the record says inside the cards is
// in src/features/progress/progress-record.messages.ts. These are the page's
// own words around it: what each card, sheet and button is called, what a
// card says while it has nothing to show, and what the page says before
// there is a record, or where it could not be read. Keep the record's plain,
// careful tone.
//
//   run, attempt  one go at singing that the app scored and kept
//   moment        one thing from the record worth a look, in the card at the
//                 top. There are up to four, a swipe apart
//   thread        the scores of one exercise or one song over time, drawn as
//                 a line
//   voiceprint    the measure of a voice, saved: its range, and from the
//                 website's Voice Mirror its accuracy and its steadiness too
//   path          a kind of practice the singer has done, one of the stops
//                 on the line that card draws
//   milestone, mark
//                 a badge or an achievement the singer earned
//   loaded        what the page has read of the history so far. A long
//                 history is read in part, and the page says so
//
// `{name}` is what a badge or an achievement is called in your language
// (src/lib/badges.messages.ts, achievements.messages.ts), `{singer}` a famous
// singer's name, `{dates}` a week's first and last days as the record writes
// them ("Aug 3 to Aug 9"), and `{low}`, `{high}`, `{from}` and `{to}` are
// notes' names ("C3"). All of them stay as given. The dates are a line of
// their own on the page (`weekRange` in progress-record.messages.ts), so if
// your language starts that line with a capital, write the two messages that
// hold `{dates}` so that it can stand there: after a period, or first.
//
// Read where they live: the page's title, "Progress", is its tab's
// (shell.messages.ts), and the title of the guide its "?" opens is the
// guide's (src/features/progress/what-counts.messages.ts). The four kinds of
// run are in run-kinds.messages.ts beside it, "Earned" alone is the record's,
// and a sheet's "Close" is the room kit's (room-kit.messages.ts).

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The top of the page ──
  // Two round buttons beside the title, by their names to a screen reader:
  // "?", which opens the guide What counts where, and Share, which opens the
  // moment below as a card to send.
  whatCounts: 'What counts',
  share: 'Share your progress',
  // The periods to choose from, where there are several, by the group's name
  // to a screen reader.
  period: 'Progress period',

  // ── The moments: the card at the top ──
  // To a screen reader, while there are several: the card's name, then what
  // kind of thing it is and what kind of thing each moment in it is. The
  // last two are said after a name, in small letters ("Moments, carousel").
  moments: 'Moments',
  carousel: 'carousel',
  slide: 'slide',
  // The dots under the card, by the group's name, and one dot's: which
  // moment it brings in, of the `{n}` there are, and that moment's title.
  chooseMoment: 'Choose a moment',
  momentDot: plural({ other: 'Moment {index} of {n}: {title}' }),
  // The round button at the card's foot, and the sheet it opens, by name.
  shareMoment: 'Share this moment',

  // ── The rhythm: the last weeks, a bar each ──
  rhythm: 'Rhythm',
  // Beside that heading: a tap on a bar opens its week.
  tapAWeek: 'Tap a week',
  // What the bars draw, to a screen reader, where the record does not say.
  // The app adds ". " and the record's summary of the weeks.
  weeksTrace: 'Practice by week',
  // Under the bars, beside a small pin like the ones over some of them: what
  // the pin means.
  milestonePin: 'Milestone earned that week',

  // One bar, by its name to a screen reader. The app says these one after
  // another, each a sentence of its own, with the record's summary of the
  // week after the first: "Week 12 of 13, Oct 26 to Nov 1. 5 scored attempts
  // across 3 active days. Practice, Exercise. From the loaded history only.
  // Milestone: Steady Return."
  weekBar: plural({ other: 'Week {index} of {n}, {dates}.' }),
  // The kinds of run sung in it: `{kinds}` is a list with commas.
  weekKinds: '{kinds}.',
  weekNoKinds: 'No recorded kind of run.',
  weekLoaded: 'From the loaded history only.',
  weekMilestone: 'Milestone: {name}.',

  // ── A week, in the sheet its bar opens ──
  // The sheet's name to a screen reader.
  weekOf: 'Week of {dates}',
  // Over the sheet's title, which is the week's dates.
  week: plural({ other: 'Week {index} of {n}' }),
  // Two tiles: each is a large number with these words under it, so write
  // them without the number.
  weekDays: plural({ one: 'active day', other: 'active days' }),
  weekAttempts: plural({ one: 'attempt', other: 'attempts' }),
  // The kinds of run sung that week, a list, by its name to a screen reader.
  weekKindsList: 'Kinds of run this week',
  // What was earned that week.
  weekMark: 'Milestone: {name}',
  weekRead: 'This week is read from the loaded history only.',

  // ── The skill threads ──
  threads: 'Skill threads',
  // Beside that heading: two scores stand side by side only where the
  // exercise or the song was sung with the same settings.
  likeWithLike: 'Like compared with like',
  threadsNone: 'No comparable thread yet.',
  threadsNoneText:
    'Repeat the same exercise to begin an earlier and later view.',
  // The points of a thread, a list, by its name to a screen reader: what was
  // sung and what its figures are, "Long Note, Score".
  threadPoints: '{name}, {measure}',
  // One point of a thread, to a screen reader: when it is from and its
  // score, "Aug 9: 82%".
  threadPoint: '{label}: {value}',

  // ── The voice ──
  voice: 'Your voice',
  // Beside that heading, where the date of the voiceprint would be. To map a
  // voice is to measure it.
  notMapped: 'Not mapped yet',
  voiceNone: 'Your voice begins with a voiceprint.',
  voiceNoneText:
    'Map your range once to place your voice beside your practice record.',
  // A drawn keyboard with the measured notes lit, by its name to a screen
  // reader: `{from}` and `{to}` are the keyboard's own ends.
  rangeKeys:
    'Measured range {low} to {high}, on a keyboard from {from} to {to}.',
  // The same range, written under the keys.
  range: '{low} to {high}',
  // Under "Explore constellation", which opens a map of famous singers: the
  // one whose range is nearest to the singer's own.
  closestVoice: 'Closest voice: {singer}',

  // ── The practice paths ──
  paths: 'Practice paths',
  // Said by a screen reader after a stop's name: the practice done last,
  // which the eye sees by its lit lamp.
  mostRecent: 'Most recent.',

  // ── The milestones: the badges and achievements earned ──
  milestones: 'Milestones',
  // Beside that heading.
  earnedNotEstimated: 'Earned, not estimated',
  // While the account cannot be reached.
  marksUnread:
    'Earned marks are unavailable. Reconnect to load your saved badges and achievements. Nothing has been removed.',
  marksNone:
    'Your first earned mark will rest here. Milestones appear only after their real requirement is met.',
  // The shelf they stand on, by its name to a screen reader.
  marksShelf: 'Earned milestones',

  // ── Every badge and achievement there is, in a sheet ──
  // The row that opens the sheet, and the sheet's title.
  cabinet: 'Badges and achievements',
  cabinetUnread:
    'Reconnect to load your badges and achievements. Nothing has been removed.',
  // The two headings in it, each with how many are earned at the other end
  // of its line ("2 / 19").
  badges: 'Badges',
  achievements: 'Achievements',
  // How far an achievement is, by its bar's name to a screen reader: "Ten
  // Thousand Notes: 3204 / 10000".
  goalCount: '{name}: {count}',

  // ── The history: one row a run ──
  history: 'History',
  // The filters over the rows, by the group's name to a screen reader.
  filterHistory: 'Filter history',
  historyNone: 'No recorded practice matches this filter.',
  // The kind of run, said by a screen reader before what the row says of it:
  // "Exercise: 82% score · 80% accuracy".
  runKind: '{kind}:',

  // ── Before there is a record, and without one ──
  // Said by a screen reader while the page reads it.
  opening: 'Opening your progress record.',
  // A first visit: nothing is recorded yet.
  emptyTitle: 'Your progress starts with one run.',
  emptyText: 'Finish a scored run and it lands here, week by week.',
  // The second of its two buttons, which opens the guide What counts where.
  whatCountsAsProgress: 'What counts as progress',
  // Nothing could be read: a heading, then why, or this line where the page
  // does not know. Progress is the page's name, as its tab writes it.
  failedTitle: 'Your saved record is still where you left it.',
  failedText: 'Try opening Progress again.',
  tryAgain: 'Try again',
  // A part of it could not be read: a note over the cards, with the first
  // line in bold and a short button beside it that reads it again.
  partTitle: 'Some updates could not be loaded.',
  partText: 'The last available record is shown.',
  retry: 'Retry',
} as const

export type ProgressPageMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured on the phone's
 * Progress page in a store-contents build: the slot's width over the wider
 * of an English and a Spanish sample's average advance in its font. What is
 * not listed wraps.
 *
 *   rhythm and tapAWeek, threads and likeWithLike, voice and notMapped,
 *   milestones and earnedNotEstimated
 *                 a card's heading and the line across from it, on one row:
 *                 312 px for the two of them. The heading is Inter 600 at
 *                 13 px in capitals (8.73 px a character), the line Inter
 *                 500 at 13 px (6.48). Each pair is a split of its row, not
 *                 each the row less the other's English. `voice` has what
 *                 the record's `voiceMapped` leaves it, which stands across
 *                 from it once there is a voiceprint, and two more for
 *                 German: its "Deine Stimme" is 103.6 px, and beside the gap
 *                 of 8 that leaves 200.4 px, of which German's longest line
 *                 across from it takes 198.6
 *   weekDays, weekAttempts
 *                 the words under a number on a week's tiles: 141.3 px of
 *                 the same as the lines
 *   cabinet       the title of a sheet, beside Close: 289.5 px of Inter 700
 *                 at 22 px (11.14). On its row in the card it wraps past 27
 *   whatCountsAsProgress
 *                 a button on one line: 293.3 px of Inter 600 at 16 px
 *                 (8.04)
 *   tryAgain      a button beside its picture: 266.4 px of Inter 600 at
 *                 15 px (7.53)
 *   retry         a button that takes its room from the note beside it,
 *                 Inter 600 at 14 px (7.03). Twelve characters leave the
 *                 note 174 px of the 288 they share
 */
const BUDGETS = {
  rhythm: 14,
  tapAWeek: 29,
  weekDays: 21,
  weekAttempts: 21,
  threads: 17,
  likeWithLike: 25,
  voice: 12,
  notMapped: 34,
  milestones: 14,
  earnedNotEstimated: 29,
  cabinet: 25,
  whatCountsAsProgress: 36,
  tryAgain: 35,
  retry: 12,
} as const

export const PROGRESS_PAGE = /* @__PURE__ */ defineCopy(
  'i18n:progress-page',
  EN,
  {
    es: () => import('./progress-page.messages.es'),
    de: () => import('./progress-page.messages.de'),
    fr: () => import('./progress-page.messages.fr'),
    it: () => import('./progress-page.messages.it'),
    hr: () => import('./progress-page.messages.hr'),
  },
  { budgets: BUDGETS },
)
