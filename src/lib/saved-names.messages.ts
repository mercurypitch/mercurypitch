// ============================================================
// The names the app gives and saves, the messages
// ============================================================
//
// TRANSLATOR NOTE. A singer's library is not empty on the first day: it holds
// ten scales to sing, each whole and in three shorter lengths, and a group of
// example songs. The app names them, and a song that came with no name of its
// own is called Unknown. They stand in lists beside the names singers give,
// and in the bar that says which song is open, so write each as a name: no
// full stop, short, as a songbook would print it.
//
// `{tonic}` is the note a scale starts from and `{note}` that note with its
// octave ("C", "C4"). Both are letters in every language: do not write Do for
// C. Put them where your language puts them.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The scales ──
  // "C Major Scale", and "C Major Scale (C4)" where the same scale is there
  // in more than one octave.
  majorScale: '{tonic} Major Scale',
  majorScaleAt: '{tonic} Major Scale ({note})',
  minorScale: '{tonic} Minor Scale',
  // Every semitone in turn.
  chromaticScale: 'Chromatic Scale',
  // English leaves the word "scale" out of these two: a scale of five notes,
  // and one of the old modes.
  pentatonic: '{tonic} Pentatonic',
  dorian: '{tonic} Dorian',
  // A shorter one: `{scale}` is one of the names above, as it stands there,
  // and `{n}` how many beats it lasts (8, 12 or 16).
  ofBeats: plural({ other: '{scale} ({n} beats)' }),

  // ── In Karaoke ──
  // The group the example songs are put in. The Karaoke room heads its own
  // list of them with the same word (`examples` in karaoke-room.messages.ts):
  // say it alike.
  examples: 'Examples',
  // A song without a name.
  unknown: 'Unknown',
} as const

export type SavedNamesMessages = typeof EN

export const SAVED_NAMES = /* @__PURE__ */ defineCopy('i18n:saved-names', EN)
