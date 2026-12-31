// ============================================================
// The plates of the Ear Lab, the messages: what a finished run reads, and
// what next
// ============================================================
//
// TRANSLATOR NOTE. A run ends on a plate: a card with its number large, what
// the number is over it, and what the run was in a badge beside that. The
// buttons under it say what next. There are four:
//
//   a reading    the smallest difference the ear still hears ("9.4 ¢"), or the
//                longest phrase it holds. `provisional` is one from a run too
//                short to be sure of it
//   a rating     a number that rises as harder questions are answered right,
//                after a rated run
//   a practice   on the two sounds that one slip mixed up: "9 of 12" were
//                right, and the drill's rating stays where it was
//   a seal       the Mercury Index a calibration marked, the lab's one long
//                careful run. Its number stays until the next one
//
// "Today" is the bench's card of the day's three short drills, and a short run
// is one of those. `{expected}` is what a question was and `{answered}` what
// was given for it, `{first}` and `{second}` two of a drill's answers, all in
// the drill's own words as they stand alone in a list ("Minor 6th", "4 Fa").
// `{reading}` is a number with its unit, written by code ("9.4 ¢").
//
// The lines that count a run, compare its number with the last one and say
// what it means are in merc-lines.messages.ts, with Merc's own over the plate.
// The Index's name, its badge and Calibrate are in mercury-index.messages.ts,
// and Done in src/components/room-kit/room-kit.messages.ts.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The head: what the number is ──
  // Also the plate's name to a screen reader.
  reading: 'Reading',
  // In its place, when the run was stopped before it had a number.
  stopped: 'Stopped',
  // A practice's, whose number is a count of right answers. Also the plate's
  // name to a screen reader.
  practice: 'Practice',
  // A seal's name to a screen reader; its head is the Index's name.
  sealedReading: 'The sealed reading',

  // ── The badge beside it: what the run was ──
  // For a reading: a calibration's that marked nothing, a run of one of
  // today's three, one too short to be sure of, or any other practice run.
  // For a rating: one of today's three (`today`), or any other rated run.
  // `pair` is a practice's, which leaves every rating as it was.
  run: select({
    sealed: 'Sealed calibration',
    short: 'Provisional · short run',
    provisional: 'Practice · provisional',
    practice: 'Practice',
    today: "Today's short run",
    rated: 'Rated run',
    pair: 'Nothing rated',
  }),

  // ── Under the number ──
  // A rating's: after whose it is and " · " ("Leap rating · higher is
  // surer"). The ear is surer of its answers the higher it is.
  higherIsSurer: 'higher is surer',
  // Beside a practice's large number, how many answers were right: "9" and
  // then "of 12".
  ofRounds: plural({ other: 'of {n}' }),
  // Under it: the two sounds it was on.
  against: '{first} against {second}',
  // Under a seal's: the faculty it was measured by, and that reading.
  facultySealed: '{faculty}, sealed: {reading}',
  // In a seal's small print, before " · 48 questions": its three runs, A, B
  // and C, each by its letter with its own reading ("A 9.4 ¢ · B 10.2 ¢ ·
  // C 9.9 ¢").
  tracks: 'Tracks {tracks}',

  // ── The run's answers, a dot each ──
  // The row's name to a screen reader, then each dot's. `{round}` is the
  // drill's name for the round, by what the answer was: "The first, Ti
  // leaning to Do′".
  roundByRound: 'Round by round',
  dot: select({
    right: '{round}: right',
    skipped: '{round}: skipped',
    missed: '{round}: missed',
  }),

  // ── Where it slipped ──
  // The heading, and the start of a line under a reading: "Where it slipped",
  // then "7 misses, none above 10.4 ¢".
  whereItSlipped: 'Where it slipped',
  // One answer given for another. Its two names stand larger than the words
  // between them, and how often it happened follows ("twice").
  heardAs: '{expected} heard as {answered}',

  // ── Lines under the number ──
  // Closed before anything was answered.
  stoppedEarly: 'Stopped before the first answer. Nothing marked.',
  // A new rating is provisional until it has seen enough answers: how many are
  // left. Pulse counts its calls, bars of rhythm to tap back, and The Chart
  // its charts, bars written down.
  settling: plural({
    one: 'Provisional: settling for {n} more answer',
    other: 'Provisional: settling for {n} more answers',
  }),
  settlingCalls: plural({
    one: 'Provisional: settling for {n} more call',
    other: 'Provisional: settling for {n} more calls',
  }),
  settlingCharts: plural({
    one: 'Provisional: settling for {n} more chart',
    other: 'Provisional: settling for {n} more charts',
  }),

  // ── What next: the buttons under the plate ──
  // The large one: the next of today's three, by its name; the day's close,
  // once all three are done; or the same drill once more.
  nextForToday: 'Next for today: {drill}',
  seeTheDay: 'See the day',
  runAgain: 'Run again',
  // Calibrate's name to a screen reader, on the smaller button.
  calibrateName: 'Calibrate: a sealed run, about 50 questions',
  // Under a seal: a sheet that says what the Mercury Index is made of.
  whatIndexCounts: 'What the Index counts',
  // The close button's name to a screen reader, by where it goes: to the
  // card of today's three, to the sheet of the drill's station, or to the
  // Ear Lab's first screen.
  doneBack: select({
    today: 'Done, back to Today',
    station: 'Done, back to the station',
    bench: 'Done, back to the bench',
  }),
} as const

export type EarPlateMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   reading, stopped, practice, run
 *                 one row at the plate's head, 342 px less a gap of 10 and
 *                 the badge's own 26: 117.2 px of Inter 600 at 13 px, in
 *                 capitals spaced out by 1.82 (9.77 px a character), and
 *                 188.8 for `run` in Inter 500 at 13 px (6.48). A longer
 *                 badge goes on to a row of its own
 *   ofRounds      beside a practice's large number, two digits of it: 245.8
 *                 px of Inter 600 at 32 px (16.17), 15 drawn
 *   whereItSlipped
 *                 at the start of a pill, whose count ("11 misses, none above
 *                 126.0 ¢") wraps beside it. The English's own length, 104.5
 *                 px of Inter 600 at 13 px (6.53), leaves the count 178.5,
 *                 two lines of it
 *   nextForToday, seeTheDay
 *                 the large button: 322 px of Inter 600 at 16 px (8.04), 40
 *                 drawn
 *   runAgain      one of three buttons side by side, with Calibrate and Done:
 *                 109.7 px of the same. As the large button it has 322
 *   whatIndexCounts
 *                 a button on a row of its own: 355 px of the same
 *
 * `{drill}` draws up to 14 characters (src/lib/ear/drills.messages.ts) and
 * `{n}` 2. Each budget gets back what its placeholders count over that as
 * written, or gives up what they draw over it: ofRounds 16, nextForToday 33.
 *
 * The rest are paragraphs and rows that wrap, or only a screen reader says
 * them.
 */
const BUDGETS = {
  reading: 12,
  stopped: 12,
  practice: 12,
  run: 29,
  ofRounds: 16,
  whereItSlipped: 16,
  nextForToday: 33,
  seeTheDay: 40,
  runAgain: 13,
  whatIndexCounts: 44,
} as const

export const EAR_PLATE = /* @__PURE__ */ defineCopy(
  'i18n:ear-plate',
  EN,
  {
    es: () => import('./plate.messages.es'),
    de: () => import('./plate.messages.de'),
    fr: () => import('./plate.messages.fr'),
    it: () => import('./plate.messages.it'),
    hr: () => import('./plate.messages.hr'),
  },
  { budgets: BUDGETS },
)
