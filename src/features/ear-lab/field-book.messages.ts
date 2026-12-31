// ============================================================
// The Field Book's page: one song, and the three drills it offers
// ============================================================
//
// TRANSLATOR NOTE. The Field Book is the Ear Lab's sixth station, Wild: a
// page for each song the singer has split into its stems, as a naturalist
// keeps notes on what lives outside. Opening a page reads the song once (its
// steps are in song-reading.messages.ts), and then the page offers three
// drills on it, a tile each: Home in the Wild asks about the notes the voice
// lands on, Echo in the Wild about its phrases, Bassline in the Wild about the
// chords' roots.
//
// `{rating}` is a drill's rating as `rated` or `unrated` below writes it.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The page's head ──
  // The title is the song's name. Before a song is open it is the page's own
  // name, as the glossary has it. The station's card has a message of its own
  // for the same name (merc/stations.messages.ts), short where a card is
  // narrow; here it has the whole width of a title.
  name: 'The Field Book',
  // Under the title, small: the same name inside a line, with a small letter
  // where your language writes one.
  underTitle: 'the Field Book',
  // The chip under it: the key the song is in ("Key" "E minor"), and in the
  // key's place while the song is still being read.
  key: 'Key',
  keyReading: 'reading',

  // ── What Merc says of the song ──
  noSong: 'No song is open. Choose one from the Field Book on the bench.',
  opening: 'Opening the song…',
  // `{step}` is what the reading is doing and `{pct}` how much is done:
  // "Reading the song: opening the vocal · 7%".
  reading: 'Reading the song: {step} · {pct}%',
  // Read: the key, then what was found, each counted with its noun
  // (song-reading.messages.ts): "E minor: 12 landings, 6 phrases, 9 root
  // motions."
  found: '{key}: {landings}, {phrases}, {rootMotions}.',
  // No screen draws this today: a song that was read has its counts.
  read: 'Read.',

  // ── The three drills' tiles ──
  // Under a drill's name: what there is to ask, and the drill's rating.
  landingsTile: plural({
    one: '{n} landing · {rating}',
    other: '{n} landings · {rating}',
  }),
  phrasesTile: plural({
    one: '{n} phrase · {rating}',
    other: '{n} phrases · {rating}',
  }),
  rootMotionsTile: plural({
    one: '{n} root motion · {rating}',
    other: '{n} root motions · {rating}',
  }),
  // The song has none of what this drill asks about: its tile is off.
  noneTile: 'none found · {rating}',
  // The song is still being read, or could not be.
  unreadTile: 'once the song is read',
  // The drill's rating, a number near 1000, and a drill not played yet.
  rated: 'rating {rating}',
  unrated: 'unrated',
} as const

export type FieldBookMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   name          the page's title, before it wraps as a song's name does:
 *                 245.9 px of Inter 600 at 17 px (8.54 px a character)
 *   underTitle    the line under it: 248 px of Inter 500 at 13 px (6.48)
 *   key, keyReading
 *                 the chip's two words side by side, or the first beside a
 *                 key (20, src/lib/ear/wild.messages.ts): 322 px of Inter 500
 *                 and 600 at 13 px (6.53), 49 drawn for the two
 *   landingsTile, phrasesTile, rootMotionsTile, noneTile, unreadTile
 *                 under a tile's name: 239.3 px of Inter 500 at 14 px (6.97),
 *                 34 drawn, the drill's rating in it
 *   rated, unrated
 *                 the end of that line: 12 of the 34, and 16 of them for
 *                 `rated`: Italian's "24 note lunghe · valutazione 1012", of
 *                 33, is 222.3 px
 *
 * `{n}` draws 2 characters at the most, as a song gives a drill 24 questions
 * and no more. `{rating}` draws 4 in `rated` ("1012") and the 12 of `rated`
 * in a tile's line. Each budget gets back what its placeholders count over
 * that as written, or gives up what they draw over it.
 */
const BUDGETS = {
  name: 28,
  underTitle: 38,
  key: 24,
  keyReading: 24,
  landingsTile: 31,
  phrasesTile: 31,
  rootMotionsTile: 31,
  noneTile: 30,
  unreadTile: 34,
  rated: 20,
  unrated: 12,
} as const

export const FIELD_BOOK = /* @__PURE__ */ defineCopy(
  'i18n:ear-field-book',
  EN,
  {
    es: () => import('./field-book.messages.es'),
    de: () => import('./field-book.messages.de'),
    fr: () => import('./field-book.messages.fr'),
    it: () => import('./field-book.messages.it'),
    hr: () => import('./field-book.messages.hr'),
  },
  { budgets: BUDGETS },
)
