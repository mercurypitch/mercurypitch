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
  landings: plural({ one: '{n} landing', other: '{n} landings' }),
  phrases: plural({ one: '{n} phrase', other: '{n} phrases' }),
  rootMotions: plural({
    one: '{n} root motion',
    other: '{n} root motions',
  }),

  // ── Why it could not be read ──
  noStems: 'This song has no vocal and instrumental stems yet.',
  // Its files are served, and did not come. The page tries again each time it
  // opens.
  unreachable:
    'The song could not be loaded. Check your connection, then open this page again.',
  // Anything else: a file that is damaged, or in a form the device cannot play.
  unreadable: 'The song could not be read.',

  // ── The song ──
  // A song whose file had no name, by the first six characters of its id.
  unnamed: 'Song {id}',
} as const

export type SongReadingMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   step          in the heading over the song's timeline, one line that
 *                 ends before "100%": 282 px of Inter 500 at 12 px (5.98 px a
 *                 character), 47 drawn. The heading's own words have 12 of
 *                 them (`reading` in merc/lit/lit-field-book.messages.ts)
 *
 * The rest stand in Merc's bubble, which wraps, or are a title, which wraps
 * as a long song's name does.
 */
const BUDGETS = {
  step: 35,
} as const

export const SONG_READING = /* @__PURE__ */ defineCopy(
  'i18n:ear-song-reading',
  EN,
  {
    es: () => import('./song-reading.messages.es'),
    de: () => import('./song-reading.messages.de'),
    fr: () => import('./song-reading.messages.fr'),
    it: () => import('./song-reading.messages.it'),
    hr: () => import('./song-reading.messages.hr'),
  },
  { budgets: BUDGETS },
)
