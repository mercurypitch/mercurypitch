// ============================================================
// The Chart's words: a bar of rhythm is written, and the singer taps it at
// sight
// ============================================================
//
// TRANSLATOR NOTE. The Chart is an Ear Lab drill about rhythm read. A bar of
// rhythm is written in notes over one big pad (a chart is a page of written
// music), four clicks count it in, and the singer taps it at sight. What it
// shares with Pulse, which sounds the bar instead, is in
// rhythm-drills.messages.ts, where the note says what an onset is.
//
// A lesson can open The Chart on only some of its fifteen charts. Before the
// run, the pad that begins it says which notes the set is written in, and the
// console says how many charts it has and which notes it leaves out:
//
//   "Only eight of the fifteen charts this time, none with triplets or
//   sixteenths. Rated on their own: your Chart rating stays as it is."
//
// `{values}` is those notes, from instruments.messages.ts (`clearedValue`),
// joined as a list by subsets.messages.ts, where the last sentence is too:
// "quarters and eighths", "triplets or sixteenths". They stand as they are
// there, so where your language would bend them after "with", a colon before
// the list is as good.
//
// The two counts are words, and both are in the one sentence. Each case is
// named by the two, the set's first: "8/15" is eight of the fifteen. Write
// each case whole, the numbers in words as your language agrees them with
// "chart". The `...Many` forms are for any other count, which is written in
// digits: `{n}` is the set's and `{whole}` the drill's.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── On its "?" sheet ──
  // What it trains: the faculty, by its own name (Time), and what of it.
  measures: '{faculty} · reading',
  // "The drum" is the sheet over the pad that the rhythm is written on. The
  // last sentence sets it beside Pulse, where the bar is heard: dictation is
  // writing down, or giving back, what one hears.
  description:
    'The pattern is written on the drum. Nothing sounds but the beat. Four clicks count the tempo in, then it waits: nothing plays until your first tap, which is the first written onset, wherever you place it. From there the beat keeps you company and the bar fills left to right. Tap the rest of the chart at the same tempo, every onset in order, nothing extra. Reading, where Pulse is dictation.',

  // ── Before the first chart ──
  // What it asks, said by Merc.
  prompt: 'A written bar over the click. Tap it at sight.',
  // On the pad that begins a run, after Begin: how many it asks, and for a
  // lesson's set what they are written in, from `asks`.
  charts: plural({ other: '{n} charts' }),
  chartsAsking: plural({ other: '{n} charts · {asks}' }),
  asks: '{values} only',

  // Under it, what a set asks. With all of eighths, triplets and sixteenths
  // in it, from three charts to fourteen:
  setLine: select({
    '3/15': 'Only three of the fifteen charts this time.',
    '4/15': 'Only four of the fifteen charts this time.',
    '5/15': 'Only five of the fifteen charts this time.',
    '6/15': 'Only six of the fifteen charts this time.',
    '7/15': 'Only seven of the fifteen charts this time.',
    '8/15': 'Only eight of the fifteen charts this time.',
    '9/15': 'Only nine of the fifteen charts this time.',
    '10/15': 'Only ten of the fifteen charts this time.',
    '11/15': 'Only eleven of the fifteen charts this time.',
    '12/15': 'Only twelve of the fifteen charts this time.',
    '13/15': 'Only thirteen of the fifteen charts this time.',
    '14/15': 'Only fourteen of the fifteen charts this time.',
  }),
  setLineMany: plural({
    other: 'Only {n} of the {whole} charts this time.',
  }),
  // Without one of the three, or two or all of them, from two charts to
  // twelve:
  setLineWithout: select({
    '2/15': 'Only two of the fifteen charts this time, none with {values}.',
    '3/15': 'Only three of the fifteen charts this time, none with {values}.',
    '4/15': 'Only four of the fifteen charts this time, none with {values}.',
    '5/15': 'Only five of the fifteen charts this time, none with {values}.',
    '6/15': 'Only six of the fifteen charts this time, none with {values}.',
    '7/15': 'Only seven of the fifteen charts this time, none with {values}.',
    '8/15': 'Only eight of the fifteen charts this time, none with {values}.',
    '9/15': 'Only nine of the fifteen charts this time, none with {values}.',
    '10/15': 'Only ten of the fifteen charts this time, none with {values}.',
    '11/15': 'Only eleven of the fifteen charts this time, none with {values}.',
    '12/15': 'Only twelve of the fifteen charts this time, none with {values}.',
  }),
  setLineWithoutMany: plural({
    other: 'Only {n} of the {whole} charts this time, none with {values}.',
  }),

  // ── Its rating ──
  // The drill's name as it stands in its rating's: "Chart rating", "your
  // Chart rating" (`{drill}` in identification-drill.messages.ts and
  // subsets.messages.ts). English leaves the article of "The Chart" out there;
  // give the form those sentences need in your language.
  ratingName: 'Chart',

  // ── On the pad, while the clicks count in and after the verdict ──
  // Its word: read the bar, nothing to tap yet.
  padRead: 'Read',
  // The line under a verdict, in lower case.
  padNextChart: 'next chart coming',
} as const

export type ChartDrillMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   charts, chartsAsking, asks
 *                 the line beside Begin on its pad, 36 of Inter 500 at 14 px,
 *                 as every drill's is (`roundsAsking` in
 *                 identification-drill.messages.ts). The longest set a lesson
 *                 asks takes all of it: "12 charts · quarters and eighths
 *                 only", 243 of its 251 px. A longer line goes under Begin
 *   ratingName    as long as a drill's name may be
 *                 (src/lib/ear/drills.messages.ts): the lines it stands in
 *                 count on that
 *   padRead       the big pad's word, and
 *   padNextChart  the line under it: 23 and 48, as in
 *                 rhythm-drills.messages.ts
 *
 * `{n}` is 2 characters as drawn ("12"), `{values}` 20 ("quarters and
 * eighths") and `{asks}` 25. charts gets back what `{n}` counts over that as
 * written, 37. The other two give up what theirs draw over it. asks is held
 * to the English, 13, and chartsAsking to the Spanish, 22: "12 partituras:
 * solo negras y corcheas" is 246 px. Measure a set drawn whole.
 */
const BUDGETS = {
  charts: 37,
  chartsAsking: 22,
  asks: 13,
  ratingName: 14,
  padRead: 23,
  padNextChart: 48,
} as const

export const CHART_DRILL = /* @__PURE__ */ defineCopy(
  'i18n:ear-chart-drill',
  EN,
  {
    es: () => import('./chart-drill.messages.es'),
    de: () => import('./chart-drill.messages.de'),
    fr: () => import('./chart-drill.messages.fr'),
    it: () => import('./chart-drill.messages.it'),
    hr: () => import('./chart-drill.messages.hr'),
  },
  { budgets: BUDGETS },
)

/** The English itself, for ChartDrill.tsx: the counts a set's line has in
 *  words. */
export const CHART_DRILL_ENGLISH: ChartDrillMessages = EN
