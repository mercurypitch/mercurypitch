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
  landingsTile: plural({ other: '{n} landings · {rating}' }),
  phrasesTile: plural({ other: '{n} phrases · {rating}' }),
  rootMotionsTile: plural({ other: '{n} root motions · {rating}' }),
  // The song has none of what this drill asks about: its tile is off.
  noneTile: 'none found · {rating}',
  // The song is still being read, or could not be.
  unreadTile: 'once the song is read',
  // The drill's rating, a number near 1000, and a drill not played yet.
  rated: 'rating {rating}',
  unrated: 'unrated',
} as const

export type FieldBookMessages = typeof EN

export const FIELD_BOOK = /* @__PURE__ */ defineCopy('i18n:ear-field-book', EN)
