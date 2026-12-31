// ============================================================
// The Ear Report, the messages: what moved, and what the ear mixes up
// ============================================================
//
// TRANSLATOR NOTE. The Ear Report is a page of the Ear Lab, opened from its
// first screen, the bench. From the top: its bar; Merc, a small figure, with a
// line made from the singer's numbers; a switch for how far back the charts
// go; a card for the Mercury Index; "What moved", a card with a line chart for
// each drill that reads a threshold; and "What your ear mixes up", a card with
// a map for each drill that keeps the wrong answers.
//
//   a seal       the number a calibration ends on, the Ear Lab's one long
//                careful run. Only a calibration moves the Mercury Index, and
//                on the bench its glass is filled with mercury up to it
//   a trace      a drill's readings over time, drawn as a line
//   a reading    a number with its unit, written by code ("9.4 ¢"). For these
//                drills a lower one is finer, and the chart is drawn the other
//                way up, so its line climbs as the ear sharpens
//   a mix-up     one answer given for another. The answer that played "slips
//                to" the one the singer gave
//
// `{expected}` is what played and `{answered}` what the singer answered, by
// the drill's own names: an interval ("Minor 3rd"), a chord ("Major"), a
// direction ("Up") or a degree of the scale, which is a bare number in some
// languages. They stand as they do in a list, so put no article before them
// and let no ending lean on them. `{date}` is a day ("Nov 1"), and `{drill}`
// and `{names}` are drills by name.
//
// The page's title is in merc-lines.messages.ts, as the bench has it too; the
// Index's name, its badge and Calibrate in mercury-index.messages.ts; and
// "Sealed {date}." in ear-headline.messages.ts.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The bar ──
  // The back button's name to a screen reader.
  back: 'Back to the Ear Lab',
  // Under the title.
  subtitle: 'What moved, and what your ear mixes up',

  // ── Merc's line ──
  // Two sentences: the seal, then the mix-up. Before anything at all there is
  // one line for both.
  start: 'Nothing sealed yet. One calibration and this page starts to draw.',
  nothingSealed: 'Nothing sealed yet.',
  // After the first seal, the Mercury Index's number.
  sealedAt: 'Sealed at {index}.',
  // From the second on: how far the Index moved, `{by}` a number, and since
  // which day.
  indexMoved: select({
    up: 'Up {by} since {date}.',
    down: 'Down {by} since {date}.',
    level: 'Level with {date}.',
  }),
  noSlips: 'No mix-ups so far.',
  // The mix-up counted the most often of them all. `{answered}` comes as it
  // stands inside a sentence, where the drill has a form of its own for that:
  // "Same slips to up the most."
  slipsMost: '{expected} slips to {answered} the most.',

  // ── The switch: how far back the charts go ──
  // Its name to a screen reader, then its three buttons.
  range: 'Range of the traces',
  rangeOf: select({ '4w': '4 weeks', '12w': '12 weeks', all: 'All' }),

  // ── The Mercury Index's card ──
  // Before the first calibration, the title and the line under it.
  noSeal: 'No seal yet',
  noSealLine:
    'The mercury moves only when a calibration says so: about 50 questions, about three minutes.',
  // After "Sealed Nov 1.": the seal before it, and its number.
  indexWas: 'On {date} it was {index}.',
  // The chart's name, at the start of what a screen reader says of it (the
  // last part below).
  indexTrace: 'The Mercury Index',
  // Under the chart: how many seals the range holds, in words up to twelve,
  // each count with a sentence of its own, and in digits above that. Then
  // `onlyCalibration`.
  sealsFourWeeks: select({
    '0': 'No seals in the last four weeks.',
    '1': 'One seal in four weeks.',
    '2': 'Two seals in four weeks.',
    '3': 'Three seals in four weeks.',
    '4': 'Four seals in four weeks.',
    '5': 'Five seals in four weeks.',
    '6': 'Six seals in four weeks.',
    '7': 'Seven seals in four weeks.',
    '8': 'Eight seals in four weeks.',
    '9': 'Nine seals in four weeks.',
    '10': 'Ten seals in four weeks.',
    '11': 'Eleven seals in four weeks.',
    '12': 'Twelve seals in four weeks.',
  }),
  sealsFourWeeksMany: plural({ other: '{n} seals in four weeks.' }),
  sealsTwelveWeeks: select({
    '0': 'No seals in the last twelve weeks.',
    '1': 'One seal in twelve weeks.',
    '2': 'Two seals in twelve weeks.',
    '3': 'Three seals in twelve weeks.',
    '4': 'Four seals in twelve weeks.',
    '5': 'Five seals in twelve weeks.',
    '6': 'Six seals in twelve weeks.',
    '7': 'Seven seals in twelve weeks.',
    '8': 'Eight seals in twelve weeks.',
    '9': 'Nine seals in twelve weeks.',
    '10': 'Ten seals in twelve weeks.',
    '11': 'Eleven seals in twelve weeks.',
    '12': 'Twelve seals in twelve weeks.',
  }),
  sealsTwelveWeeksMany: plural({ other: '{n} seals in twelve weeks.' }),
  sealsAllTime: select({
    '0': 'No seals yet.',
    '1': 'One seal so far.',
    '2': 'Two seals so far.',
    '3': 'Three seals so far.',
    '4': 'Four seals so far.',
    '5': 'Five seals so far.',
    '6': 'Six seals so far.',
    '7': 'Seven seals so far.',
    '8': 'Eight seals so far.',
    '9': 'Nine seals so far.',
    '10': 'Ten seals so far.',
    '11': 'Eleven seals so far.',
    '12': 'Twelve seals so far.',
  }),
  sealsAllTimeMany: plural({ other: '{n} seals so far.' }),
  // "It" is the Index.
  onlyCalibration: 'Only a calibration moves it.',

  // ── What moved ──
  moved: 'What moved',
  movedLine: "Each instrument's threshold over the range.",
  // On a drill's card, under its latest reading: the finest it ever had.
  best: 'best {reading}',
  // In the chart's place, when the range holds no reading of the drill.
  emptyRange: 'Nothing in this range.',
  // Under the chart.
  finerClimbs: 'Lower is finer, so the line climbs as you sharpen.',
  // The drills never read, on one row after the cards: one drill by name, or
  // two ("Hairline and The Grid").
  noReadings: select({
    one: '{names} has no readings yet. Its first run draws the first mark.',
    more: '{names} have no readings yet. Their first run draws the first mark.',
  }),

  // ── What your ear mixes up ──
  mixUps: 'What your ear mixes up',
  // How to read the maps: a table each, with what played at the start of each
  // row and what was answered at the head of each column.
  mixUpsLine: 'Down the side what played, across the top what you answered.',
  // The drills with no mix-up yet, on one row. All four of them, then one by
  // name, or two or three ("Leap, Stack and Contour").
  noMixUpsAtAll:
    'No mix-ups yet. Play Home, Leap, Stack or Contour and their maps fill in.',
  noMixUps: select({
    one: '{names} has no mix-ups yet. Its map fills in at the first one.',
    more: '{names} have no mix-ups yet. Their maps fill in at the first one.',
  }),
  // On a map's card, after the station's name and " · ": what the map shows.
  // `ways` is Contour's, whose answers are up, down and the same.
  mapOf: select({
    items: 'what you answer as what',
    ways: 'which way it went',
  }),
  // Over a map that leaves out the answers with nothing mixed up.
  onlyMixUps: 'Only the ones with a mix-up.',
  // How often, on the right of the row below: "twice", "3 times"
  // (merc-lines.messages.ts). The two names are drawn in bold.
  youAnswer: 'You answer {expected} as {answered}',

  // ── A map, to a screen reader ──
  map: '{drill}: down the side what played, across the top what you answered',
  // The head of the column that holds the rows' own names.
  whatPlayed: 'What played',
  // A cell: the right answer, a mix-up that never happened, and one that did,
  // `{times}` as in the row above.
  cellRight: '{expected}: the right answer',
  cellNever: '{expected} answered as {answered}: never',
  cell: '{expected} answered as {answered}: {times}',
  // The list under the map.
  slips: '{drill}: what slips most',

  // ── The page's foot ──
  // The first two sentences read the charts, the third the maps.
  foot: 'Bright marks are sealed calibrations; the dashed line is practice. The range moves the traces. Mix-ups count for all time.',

  // ── A chart, to a screen reader ──
  // `{name}` is the drill's, or `indexTrace` above. With one reading on it,
  // that and its day; with more, the first and the last. `finer` is a drill's,
  // drawn the other way up, and `better` the Index's.
  chartOne: select({
    finer: '{name}: {reading} on {date}; drawn so rising means finer.',
    better: '{name}: {reading} on {date}; higher is better.',
  }),
  chart: select({
    finer:
      '{name}: from {first} on {start} to {last} on {end}; drawn so rising means finer.',
    better:
      '{name}: from {first} on {start} to {last} on {end}; higher is better.',
  }),
  // The same where some of its readings are seals, `{sealed}` how many of them
  // (`marksSealed`): "The Mercury Index: from 268 on Nov 1 to 465 on Nov 29, 2
  // sealed; higher is better."
  chartOneSealed: select({
    finer:
      '{name}: {reading} on {date}, {sealed}; drawn so rising means finer.',
    better: '{name}: {reading} on {date}, {sealed}; higher is better.',
  }),
  chartSealed: select({
    finer:
      '{name}: from {first} on {start} to {last} on {end}, {sealed}; drawn so rising means finer.',
    better:
      '{name}: from {first} on {start} to {last} on {end}, {sealed}; higher is better.',
  }),
  marksSealed: plural({ other: '{n} sealed' }),
  // With none. No screen draws this today: the card says `emptyRange` in the
  // chart's place.
  chartNothing: '{name}: nothing in this range.',
} as const

export type EarReportMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   subtitle      beside the back button, under the title: 302 px of Inter 500
 *                 at 13 px (6.48 px a character)
 *   rangeOf       three buttons side by side: 98 px each of Inter 600 at 15 px
 *                 (7.53), as the one that is on is drawn
 *   best          under a reading, at the end of the row that the drill's name
 *                 starts: beside a name as long as it may be (14 characters,
 *                 src/lib/ear/drills.messages.ts), 162.6 px of Inter 500 at
 *                 13 px, 25 drawn
 *
 * `{reading}` is 8 characters at the most as drawn ("12 notes"), so `best`
 * gets back the 1 that it counts over that as written: 26.
 *
 * The rest are paragraphs, titles and rows that wrap, or only a screen reader
 * says them.
 */
const BUDGETS = {
  subtitle: 46,
  rangeOf: 13,
  best: 26,
} as const

export const EAR_REPORT = /* @__PURE__ */ defineCopy(
  'i18n:ear-report',
  EN,
  {
    es: () => import('./report.messages.es'),
    de: () => import('./report.messages.de'),
    fr: () => import('./report.messages.fr'),
    it: () => import('./report.messages.it'),
    hr: () => import('./report.messages.hr'),
  },
  { budgets: BUDGETS },
)

/** The English itself, for report-lines.ts: the counts a caption has in
 *  words. */
export const EAR_REPORT_ENGLISH: EarReportMessages = EN
