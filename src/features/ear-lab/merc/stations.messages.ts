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
  // short name for it will do here.
  fieldBook: 'The Field Book',

  // ── Beside the number ──
  sealed: 'sealed',
  practice: 'practice',
  settling: 'settling',
  // Where a rating comes from: the one drill played, by its name, or how
  // many of the station's drills its mean is of (two or more).
  fromDrill: 'from {drill}',
  fromDrills: plural({ other: 'from {n} drills' }),
  // Wild's: it comes from the Field Book.
  fromFieldBook: 'Field Book',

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

export const EAR_STATIONS = /* @__PURE__ */ defineCopy('i18n:ear-stations', EN)
