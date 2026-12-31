// ============================================================
// The six stations, the messages: a card's title, its cast and the one
// number that stands for it
// ============================================================
//
// TRANSLATOR NOTE. The Ear Lab's bench shows six stations, a card each,
// two to a row: Resolution, Function, Shape, Color, Time and Wild. A card
// holds a title, a line naming its drills ("Leap + 3"), and one number
// with where it comes from beside it and which way is better under it:
//
//   Time             Function
//   The Grid + 4     Home + 2
//   34 ms sealed     1240 from Home
//   lower is finer   higher is stronger
//
//   sealed       read by a calibration, the lab's long careful run
//   practice     read by an ordinary short run
//   settling     a rating still too new to trust
//   Wild         the station that asks the same questions about the songs
//                the singer sings. Its drills open on the Field Book: a
//                page for each song, as a naturalist keeps notes on what
//                lives outside. The other five stations' titles are in
//                src/lib/ear/drills.messages.ts, with the drills' names.
//
// `sealed`, `practice` and `settling` describe the number beside them: a
// reading, or a rating. A screen reader says a card in one line, its title
// and its drills first: "Resolution: Hairline, Beat Hunt. 9.4 ¢, sealed.
// lower is finer."

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── A card's title and its cast ──
  // The sixth station.
  wild: 'Wild',
  // The drill a station leads with, by its name, and how many more it has.
  cast: plural({ other: '{lead} + {n}' }),
  // Wild's cast: the page its drills open on. The card has little room: a
  // short name for it will do here. Each song on Wild's sheet has it too,
  // under its name.
  fieldBook: 'The Field Book',

  // ── Beside the number ──
  sealed: 'sealed',
  practice: 'practice',
  // Also under the number on a row of a station's sheet.
  settling: 'settling',
  // Where a rating comes from: the one drill played, by its name, or how
  // many of the station's drills its mean is of (two or more).
  fromDrill: 'from {drill}',
  fromDrills: plural({ other: 'from {n} drills' }),
  // Wild's: it comes from the Field Book.
  fromFieldBook: 'Field Book',

  // ── In the number's place, before there is one ──
  // On a row of a station's sheet.
  unmeasured: 'Unmeasured',

  // ── Under the number: which way is better ──
  // A difference the ear still hears, in cents or milliseconds: a smaller
  // one is a finer ear.
  lowerIsFiner: 'lower is finer',
  // A rating: a higher one is a stronger ear.
  higherIsStronger: 'higher is stronger',
  // Wild's: its drills run on one song at a time, and rate that song.
  ratedPerSong: 'rated per song',

  // ── Wild, before it has a number ──
  noSongs: 'No songs yet',
  // Songs with a page in the Field Book.
  songsRead: plural({ one: '{n} song read', other: '{n} songs read' }),

  // ── Where the number comes from, on its own ──
  // No screen draws these today.
  drills: plural({ other: '{n} drills' }),
  theFieldBook: 'the Field Book',
} as const

export type EarStationsMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font. A card is
 * 174 px wide and holds 144 px inside its padding and border.
 *
 *   wild          the card's title, beside its icon: 98 px of Inter 600 at
 *                 15 px (7.53 px a character)
 *   cast, fieldBook
 *                 the line under it, which is cut with "…": 98 px of Inter
 *                 500 at 13 px (6.48), 15 drawn
 *   sealed, practice, settling
 *                 beside the widest reading, "200.0 ¢": 62.9 px of Inter
 *                 500 at 13 px. German's "versiegelt", of 10 characters, is
 *                 61.4 px, and French's "provisoire" 61.7
 *   fromDrill, fromDrills, fromFieldBook
 *                 beside a rating, or on a line of its own under it when it
 *                 is too long to stand there: 144 px of the same, 22 drawn
 *   lowerIsFiner, higherIsStronger, ratedPerSong
 *                 the card's last line: 144 px of the same. Croatian's "veći
 *                 broj, sigurniji sluh", of 25, is 138.7 px, and its "manji
 *                 broj, finiji sluh", of 23, 123.3
 *   unmeasured    a row of the station's sheet, beside a drill's name as
 *                 long as it may be (14 characters of Inter 600 at 16 px):
 *                 107 px of Inter 500 at 13 px. The card has 144 px of Inter
 *                 500 at 14 px for it
 *   noSongs, songsRead
 *                 in the number's place: 144 px of Inter 500 at 14 px (6.97)
 *
 * `{lead}` draws up to 11 characters and `{drill}` up to 14, the drills' own
 * budgets (src/lib/ear/drills.messages.ts), and a station has five drills at
 * the most, so `{n}` draws 1 of them; of songs it draws up to 3. Each budget
 * gets back what its placeholders count over that as written, or gives up
 * what they draw over it: cast 12, fromDrill 15, fromDrills 24.
 */
const BUDGETS = {
  wild: 13,
  cast: 12,
  fieldBook: 15,
  sealed: 10,
  practice: 9,
  settling: 10,
  fromDrill: 15,
  fromDrills: 24,
  fromFieldBook: 22,
  lowerIsFiner: 23,
  higherIsStronger: 25,
  ratedPerSong: 22,
  unmeasured: 16,
  noSongs: 20,
  songsRead: 20,
} as const

export const EAR_STATIONS = /* @__PURE__ */ defineCopy(
  'i18n:ear-stations',
  EN,
  {
    es: () => import('./stations.messages.es'),
    de: () => import('./stations.messages.de'),
    fr: () => import('./stations.messages.fr'),
    it: () => import('./stations.messages.it'),
    hr: () => import('./stations.messages.hr'),
  },
  { budgets: BUDGETS },
)
