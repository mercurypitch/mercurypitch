// ============================================================
// The karaoke studio's Sing view, the messages: listening, and what it found
// ============================================================
//
// TRANSLATOR NOTE. In the karaoke studio, "Sing" finds a song from a bit the
// singer sings or hums. The view listens while a big round button is on, and
// then lists the songs that fit, the closest first, each with how sure it is
// of it in percent. Its heading is Mercury Sing
// (karaoke-song-card.messages.ts).
//
//   match         a song that fits what was sung, and to look for one
//   melody        a tune: the singer's, or one from the app's own collection
//   stems         a song taken apart into its voice and its instruments, one
//                 sound file for each; here, the songs kept that way
//   threshold     how sure it must be of a song to open it by itself
//
// The app writes each placeholder, so it stays as it is. `{song}` is a
// song's title, `{percent}` a percentage with its sign ("85%"), and `{n}` a
// whole number.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Listening ──
  // The round button with a microphone on it, to a screen reader.
  start: 'Start singing',
  // The line under it, by what the view is doing: at rest, while the singer
  // sings, and while it looks for the song, which a card over the view says
  // too.
  tapToStart: 'Tap to start singing or humming',
  singing: 'Singing...',
  matching: 'Matching your melody...',
  // The two buttons at the foot: this one ends the singing and looks for the
  // song. Its name to a screen reader and its tip, then its label. The other
  // is Cancel (karaoke-song-card.messages.ts).
  stopAndMatch: 'Stop and match',
  stopAndMatchLabel: 'Stop & Match',

  // ── What it may do, and where it looks ──
  // Three small boxes to tick. This one opens the closest song by itself, and
  // the line under it says from how sure it must be: `{percent}` is drawn in
  // bold, over a slider that sets it.
  openBest: 'Auto-select best match',
  threshold: 'Threshold: {percent}',
  // The other two: what is looked through.
  melodies: 'Melodies',
  stems: 'Stems',

  // ── The songs that fit so far, while the singer sings ──
  // Over the list: the number of notes heard. Then what a tap on a song does,
  // on its tip.
  liveMatches: plural({ other: 'Live Matches ({n} notes)' }),
  openSong: 'Open {song} in stem mixer',

  // ── Why it stopped: a card over the view ──
  // It may not use the microphone; it heard no notes; something went wrong
  // as it looked; and no song fits.
  trouble: select({
    microphone:
      'Microphone access required. Please allow mic access in your browser settings and try again.',
    melody: 'No melody detected. Try singing a few notes!',
    matching: 'An error occurred while matching. Try singing a shorter phrase.',
    match: 'No matches found. Try singing more clearly or a different melody.',
  }),
  // The card's first button, and the one under the songs it found: back to
  // listening. On the card its name to a screen reader is the stage's "Try
  // again" (karaoke-stage.messages.ts), so say both the same way.
  tryAgain: 'Try Again',

  // ── The songs it found ──
  results: 'Matches for your singing',
  noResults: 'No matches found. Try again!',
  // How sure it is of a song, beside the percentage: one word on a small
  // mark, from the surest down.
  certain: 'Auto-accept',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  weak: 'Weak',
  // Where a song is from, on another small mark. The singer's own songs and
  // the examples have theirs (karaoke-song-card.messages.ts); this one is a
  // melody from the app's own collection, and the button opens it in the room
  // where melodies are practiced.
  library: 'Library',
  practice: 'Load & Practice',
} as const

export type KaraokeSingMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and a
 * Spanish sample's average character, in the slot's font, and one less where
 * a sample that long broke the slot. Two slots that share a row split it.
 *
 *   stopAndMatchLabel
 *                 beside Cancel, which has 10 characters
 *                 (karaoke-song-card.messages.ts): 151 px of Inter 500 at
 *                 14 px (6.97 px a character)
 *   openBest      the small box's label on one line: 337 px of Inter 400 at
 *                 13 px (6.42)
 *   melodies, stems
 *                 two such boxes side by side: 300 px for the two labels, in
 *                 the same font
 *   liveMatches   a line of its own: 332 px of Inter 600 at 12 px in
 *                 capitals, 0.6 px apart (7.94)
 *   tryAgain      on the card, beside Cancel's 10: 149 px of Inter 400 at
 *                 14 px (6.91) for the two. In a longer pair the second goes
 *                 under the first. Under the songs it found it stands alone
 *   results       291 px of Inter 600 at 18 px (9.04), beside a chip that
 *                 only a test build draws
 *   certain to weak, and library
 *                 two marks in one row beside the percentage: 209 px for the
 *                 two, of Inter 700 at 9 px in capitals, 0.5 px apart (6.01),
 *                 and Inter 600 at 10 px in capitals (6.61). On a tablet the
 *                 song's name is in that row too and gives way, so the shorter
 *                 the better: with both full it keeps 113 px. The songs' own
 *                 marks have 10 (`yourSong`, karaoke-song-card.messages.ts)
 *   practice      a button alone in its card: 292 px of Inter 500 at 13 px
 *                 (6.48)
 *
 * The line under the round button, the threshold and the card's sentence
 * wrap. A button's name to a screen reader and a tip have no slot on a phone.
 */
const BUDGETS = {
  stopAndMatchLabel: 21,
  openBest: 52,
  melodies: 22,
  stems: 22,
  liveMatches: 41,
  tryAgain: 11,
  results: 32,
  certain: 18,
  high: 18,
  medium: 18,
  low: 18,
  weak: 18,
  library: 14,
  practice: 45,
} as const

export const KARAOKE_SING = /* @__PURE__ */ defineCopy(
  'i18n:karaoke-sing',
  EN,
  { es: () => import('./karaoke-sing.messages.es') },
  { budgets: BUDGETS },
)
