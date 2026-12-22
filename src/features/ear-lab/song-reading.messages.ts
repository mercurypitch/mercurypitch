// ============================================================
// A song being read for the Ear Lab: its steps, what was found, and why
// it could not be read
// ============================================================
//
// TRANSLATOR NOTE. Some Ear Lab drills ask about a song of the singer's own,
// one that Karaoke split into its parts, the stems: the vocal (the voice
// alone), the instrumental (the music without it) and, for some songs, the
// bass. Opening the song's page in the Field Book reads it once: the app opens
// each stem, listens to the vocal for its notes, reads the chords, and finds
// what the drills can ask:
//
//   a landing      a note of the voice held long enough to rest on
//   a phrase       a short run of notes the voice sings in one breath
//   a root motion  a place where the chord changes and its root moves
//
// The page's own words are in field-book.messages.ts, the timeline's in
// merc/lit/lit-field-book.messages.ts, and the three drills' in
// wild-drills.messages.ts.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── What the reading is doing now ──
  // Always inside a line that says it is a reading, with how far it is after
  // it: "Reading the song: opening the vocal · 7%". Small letters.
  step: select({
    vocal: 'opening the vocal',
    instrumental: 'opening the instrumental',
    bass: 'opening the bass',
    stems: 'opening the stems',
    notes: 'listening to the vocal',
    chords: 'reading the chords',
  }),

  // ── What it found, counted ──
  // The three together, inside a sentence: "E minor: 12 landings, 6 phrases,
  // 9 root motions." A count can be 0 or 1. A tile that counts one of them
  // alone has its own words, in field-book.messages.ts.
  landings: plural({ other: '{n} landings' }),
  phrases: plural({ other: '{n} phrases' }),
  rootMotions: plural({ other: '{n} root motions' }),

  // ── Why it could not be read ──
  noStems: 'This song has no vocal and instrumental stems yet.',
  unreadable: 'The song could not be read.',

  // ── The song ──
  // A song whose file had no name, by the first six characters of its id.
  unnamed: 'Song {id}',
} as const

export type SongReadingMessages = typeof EN

export const SONG_READING = /* @__PURE__ */ defineCopy(
  'i18n:ear-song-reading',
  EN,
)
