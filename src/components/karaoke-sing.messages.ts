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

export const KARAOKE_SING = /* @__PURE__ */ defineCopy('i18n:karaoke-sing', EN)
