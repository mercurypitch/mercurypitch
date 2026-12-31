// ============================================================
// The names the app gives and saves, the messages
// ============================================================
//
// TRANSLATOR NOTE. A singer's library is not empty on the first day: it holds
// ten scales to sing, each whole and in three shorter lengths, and a group of
// example songs. The app names them, and a song that came with no name of its
// own is called Unknown. They stand in lists beside the names singers give,
// and in the bar that says which song is open, so write each as a name: no
// full stop, short, as a songbook would print it. The last two are what the
// app calls a run at an exercise or a challenge.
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
  // An artist nobody named, in a list of lyrics to choose from: it stands
  // before the song's title, in bold.
  unknownArtist: 'Unknown',

  // ── On Progress ──
  // What a singer practiced, in a list, over a chart and inside a sentence
  // ("You completed Exercise: Vibrato."): one of the website's exercises, or a
  // challenge, a task set with a goal. `{name}` is its own name, as it was
  // saved. Merc's exercises never say this: they go by their room's name.
  exerciseRun: 'Exercise: {name}',
  challengeRun: 'Challenge: {name}',
} as const

export type SavedNamesMessages = typeof EN

/**
 * The longest name that keeps to one line in the list a song is picked from,
 * measured in a store-contents build at 390 by 844: 316 px of Inter 500 at
 * 14 px (6.97 px a character), 45 drawn. 29 of them are the scale's and 16
 * its length's (`ofBeats`), and each budget has back what the values save on
 * their names. On a phone 320 px wide 34 fit, and a longer name wraps.
 *
 * The bars that say which song is open have less, 115 px in the Sing room,
 * and cut a name off with "…", "C Major Scale (C4)" with the rest: a short
 * name tells a singer more there.
 *
 *   examples      the open group in the bar of Manage songs, in Inter 600 at
 *                 15 px (7.53 px): it never wraps, and is cut off after 200
 *                 px, or 130 on a phone 320 px wide, where 15 letters stand
 *                 whole
 *   unknown       a song in the list of what another device has, in Inter
 *                 400 at 13.76 px (6.79 px): cut off after 321 px, or 251 on
 *                 a phone 320 px wide, where 37 characters stand whole
 *   unknownArtist a match of lyrics that names neither, in Inter 600 at 14.4
 *                 px (7.38 px): 159 px beside "Unknown" and the mark of timed
 *                 lyrics. Past them both are cut off with "…"
 */
const BUDGETS = {
  majorScale: 35,
  majorScaleAt: 39,
  minorScale: 35,
  chromaticScale: 29,
  pentatonic: 35,
  dorian: 35,
  ofBeats: 24,
  examples: 15,
  unknown: 37,
  unknownArtist: 21,
} as const

export const SAVED_NAMES = /* @__PURE__ */ defineCopy(
  'i18n:saved-names',
  EN,
  {
    es: () => import('./saved-names.messages.es'),
    de: () => import('./saved-names.messages.de'),
    fr: () => import('./saved-names.messages.fr'),
    it: () => import('./saved-names.messages.it'),
    hr: () => import('./saved-names.messages.hr'),
  },
  { budgets: BUDGETS },
)
