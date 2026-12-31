// ============================================================
// The Ear Lab's bench, the messages: its head, today's three, the stations
// and the path's next orb
// ============================================================
//
// TRANSLATOR NOTE. The bench is the Ear Lab's first screen. From the top: Merc,
// a small figure on a desk, with a line of his own; the Mercury Index and its
// glass; "Today", a card with the day's three short drills and the one filled
// button; six stations, a card each; the Ear Path, a row of small lamps; and
// the Ear Report.
//
//   an instrument   a drill, as the bench counts them
//   a station       the drills that measure one faculty of the ear. Its card
//                   is one button, and what a screen reader says of it is one
//                   line: "Function: Home, Gravity, The Pull. 1240, from Home.
//                   higher is stronger."
//   the mercury     the glass's: it stands at the Mercury Index, and only a
//                   calibration, the long careful run, moves it
//
// Kept in English in every language (sameAsEnglish): `title`. "Merc" stays in
// English inside a line too, and takes no ending.
//
// The rest of the bench's words are in other files, as other screens draw them
// too: Merc's line and the filled button in merc-lines.messages.ts, the
// headline in ear-headline.messages.ts, the Index and the glass in
// mercury-index.messages.ts, a card's own words in stations.messages.ts, and
// the path's title and count in src/lib/ear/path.messages.ts.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The head ──
  title: 'Ear Lab',
  // The "?" button beside it, to a screen reader. It opens a sheet with the
  // next line, and with why the Ear Lab never gives a score in percent.
  help: 'About the bench, and why there is no percent',
  about:
    'Your ear, in units that cannot flatter you. The mercury moves only when a sealed calibration says so.',
  // Merc's picture, to a screen reader. "Today" is the card under him, by the
  // name it has below.
  merc: 'Merc on the desk, pointing down at Today',

  // ── Today ──
  // The card's title.
  today: 'Today',
  // Beside it: how many of the `{total}` drills are done. With none done yet,
  // "0 of 3" and how long the three take; then "1 of 3 done".
  ahead: '{n} of {total} · about 3 min',
  doneOf: plural({ other: '{n} of {total} done' }),
  // Before the name of a drill that is done, to a screen reader.
  done: 'Done:',
  // The button once all three are done. It opens the day's close.
  seeTheDay: 'All three done. See the day',

  // ── The stations ──
  stations: 'Stations',
  // Beside it: how many drills the bench has. Nineteen today.
  instruments: plural({ other: '{n} instruments' }),
  // A station's card, to a screen reader: its title, its drills by name, its
  // number with the unit, where the number comes from, and which way is
  // better. The last two are the card's own words (stations.messages.ts).
  station: '{title}: {drills}. {reading}, {source}. {direction}.',
  stationUnmeasured: '{title}: {drills}. Unmeasured.',
  // The sixth station's, whose drills ask about the singer's own songs. The
  // Field Book keeps a page for each. `{songs}` is "No songs yet" or
  // "3 songs read".
  stationWild: 'Wild: the Field Book. {songs}.',

  // ── The Ear Path ──
  // Under its lamps: the first one still dark, and what lights it, a sentence
  // of its own: "Next milestone: First seal. A Calibration run marks the
  // Column."
  nextMilestone: 'Next milestone: {orb}. {note}',
} as const

export type EarBenchMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   today, ahead, doneOf
 *                 one row at the head of today's card, 324 px with two gaps
 *                 of 8, which ends on the days at the bench (`benchDays` in
 *                 merc-lines.messages.ts, 137.3 px). That leaves these two
 *                 what the English takes: 50.3 px of Inter 600 at 17 px
 *                 (8.54 px a character), and 120.4 of Inter 500 at 13 px
 *                 (6.48), where a count's narrow digits and spaces make 20
 *                 characters. Past that the days go on to a row of their own.
 *                 French's "Aujourd’hui" is 95.3 px, and its row 305.7 with "0
 *                 sur 3 · 3 min" and "88e jour à l’établi", 318.0 with "2
 *                 terminés sur 3"
 *   seeTheDay     the button at the card's foot: 321 px of Inter 600 at 15 px
 *                 (7.53)
 *   stations, instruments
 *                 the head over the stations, one row of 358 px less a gap
 *                 of 10: 136.6 px of Inter 600 at 17 px, and 211.4 of Inter
 *                 500 at 13 px, 32 drawn
 *
 * The day's `{n}` and `{total}` are 1 character each as drawn, and the
 * instruments' `{n}` 2. Each budget gets back what its placeholders count
 * over that as written: ahead and doneOf 28, instruments 33.
 *
 * `nextMilestone` and `about` are paragraphs, and only a screen reader says
 * the rest.
 */
const BUDGETS = {
  today: 11,
  ahead: 28,
  doneOf: 28,
  seeTheDay: 42,
  stations: 16,
  instruments: 33,
} as const

export const EAR_BENCH = /* @__PURE__ */ defineCopy(
  'i18n:ear-bench',
  EN,
  {
    es: () => import('./bench.messages.es'),
    de: () => import('./bench.messages.de'),
    fr: () => import('./bench.messages.fr'),
    it: () => import('./bench.messages.it'),
    hr: () => import('./bench.messages.hr'),
  },
  { budgets: BUDGETS },
)
