// ============================================================
// First note's songs, the messages: the pill over the mic and its sheet
// ============================================================
//
// TRANSLATOR NOTE. Where a run's songs come from: the examples that come
// with the app, the singer's own songs (ones they split into voice and
// band in the Karaoke room), or a mix of both. The pill over the mic names
// the choice; the sheet holds the three and lists the singer's own songs,
// with what the device found in each.
//
//   an entry     a place in a song where the singer comes in, which the
//                room can stop the band at
//   to read      to listen through a song for its entries
//   split        a song split into its voice and its band
//   Karaoke      the Karaoke room's name, kept as it is
//
// `{title}` is a song's title, as it is. `{progress}` is how far a read
// has got, a whole number from 0 to 100, before its percent sign: write
// the sign the way your language does ("42 %" in French).
//
// The lines under "Why a song sits out" count the song's lines: "{n}
// starts with no clear note" is "{n} of its lines start with no clear
// note".

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The three choices, by name, on the pill and in the sheet ──
  examples: 'The examples',
  yours: 'Your songs',
  mix: 'A mix',
  // Under each choice. `{n}` is the songs that come with the app, three.
  examplesLine: plural({ other: '{n} songs that come with the app' }),
  mixLine: 'The examples and your songs, together',
  // Under "Your songs" while a song of the singer's own is being read.
  readingYours: 'Reading your songs: {progress}%',
  // Under "Your songs": the singer's songs that can play.
  ready: plural({ one: '{n} song ready', other: '{n} songs ready' }),

  // ── The pill over the mic, to a screen reader ──
  // `{source}` is a choice's name, above: "The examples", "Your songs" or
  // "A mix".
  pill: 'Songs: {source}',
  // With "Show the words" on.
  pillWords: 'Songs: {source}. The words show',
  // While a song of the singer's own is being read.
  pillReading: 'Songs: {source}. Reading {title}: {progress}%',
  pillWordsReading:
    'Songs: {source}. The words show. Reading {title}: {progress}%',
  // On the pill with "Show the words" on.
  pillWordsMark: 'Words',
  // How far a read has got, on the pill and on the song's row.
  progress: '{progress}%',

  // ── The sheet ──
  title: 'Songs',
  lead: 'Where the band leads in from. Each run is up to six entries.',
  close: 'Close',
  // The three choices, to a screen reader.
  sources: 'Sing from',
  // The list of the singer's own songs, with how many are split.
  yourSongs: 'Your songs',
  split: plural({ other: '{n} split' }),
  whileYouSing: 'While you sing',
  showWords: 'Show the words',
  showWordsLine: 'Shows the lyrics you sing when the music stops.',

  // ── A song of the singer's own, on its row ──
  notRead: 'Not read yet',
  reading: 'Reading the song',
  // The progress bar, to a screen reader.
  readingTitle: 'Reading {title}',
  // Read, and ready: the entries found.
  entries: plural({ one: '{n} entry', other: '{n} entries' }),
  // Read, and left out: too few clear entries. `{min}` is the entries a
  // song needs, two.
  noClearEntries: 'Left out: no clear entries in it',
  fewEntries: plural({
    one: 'Left out: only {n} clear entry, it needs {min}',
    other: 'Left out: only {n} clear entries, it needs {min}',
  }),
  // Not read: too long for the device in hand to read.
  tooLong: select({
    phone: 'Left out: too long for this phone to read',
    iPad: 'Left out: too long for this iPad to read',
    tablet: 'Left out: too long for this tablet to read',
  }),
  noVoice: 'Left out: there is no voice in it to read',
  unreadable: 'Could not read this song',
  // The row's buttons, to a screen reader.
  why: 'Why {title} sits out',
  readAgain: 'Read {title} again',

  // ── Why a song sits out, under its row ──
  // What makes a song work.
  whyTip:
    'Songs with a pause before their lines, and a clear note to start each one, work best.',
  // No notes found in the song's voice at all.
  whyNoNotes: 'We found no notes in its voice to read.',
  // The song's lines, counted: only after "Of its" below.
  lines: plural({ one: '{n} line', other: '{n} lines' }),
  // What was found, against what a song needs. `{lines}` is the song's
  // lines, counted, above ("58 lines"); `{n}` the clear places found; `{min}`
  // the places a song needs, two.
  whyNone:
    'Of its {lines}, none is a clear place to come in. A song needs at least {min}.',
  whySome: plural({
    one: 'Of its {lines}, only {n} is a clear place to come in. A song needs at least {min}.',
    other:
      'Of its {lines}, only {n} are a clear place to come in. A song needs at least {min}.',
  }),
  // What kept the other lines out, each counted: `{n}` lines.
  breathless: plural({
    one: '{n} comes straight after the line before, with no pause where the band plays alone.',
    other:
      '{n} come straight after the line before, with no pause where the band plays alone.',
  }),
  unsteady: plural({
    one: '{n} starts with no clear note: the voice slides, rasps or wavers into it.',
    other:
      '{n} start with no clear note: the voice slides, rasps or wavers into it.',
  }),
  late: plural({
    one: '{n} settles on its note too late after the voice comes in.',
    other: '{n} settle on their note too late after the voice comes in.',
  }),
  disagree: plural({
    one: '{n} has a first note we could not pin down: two ways of hearing it disagree.',
    other:
      '{n} have a first note we could not pin down: two ways of hearing it disagree.',
  }),
  offKey: plural({
    one: '{n} is sung a little out of tune.',
    other: '{n} are sung a little out of tune.',
  }),
  farOff: plural({
    one: "{n} starts far from the rest of the song's notes.",
    other: "{n} start far from the rest of the song's notes.",
  }),
} as const

export type FirstNoteSongsMessages = typeof EN

export const FIRST_NOTE_SONGS_COPY = /* @__PURE__ */ defineCopy(
  'i18n:first-note-songs',
  EN,
  {
    es: () => import('./first-note-songs.messages.es'),
    de: () => import('./first-note-songs.messages.de'),
    fr: () => import('./first-note-songs.messages.fr'),
    it: () => import('./first-note-songs.messages.it'),
    hr: () => import('./first-note-songs.messages.hr'),
  },
)
