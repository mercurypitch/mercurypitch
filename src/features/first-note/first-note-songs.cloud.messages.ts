// ============================================================
// First note's songs with Cloud, the messages: how a song of one's own
// comes to be here
// ============================================================
//
// TRANSLATOR NOTE. Only a build with Mercury Pitch Cloud shows these: a
// singer with no song of their own split yet is told how one comes to be
// in First note. "Our servers" are Mercury Pitch Cloud's, which split a
// song into its voice and its band; "Files" is the device's own Files app;
// "Karaoke" is the Karaoke room's name, kept as it is.
//
// Read only where KARAOKE_IMPORT is on (FirstNoteSongs.tsx), so a build
// without Cloud carries none of these words, in any language.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // Under "Your songs" with none split yet.
  splitFirst: 'Split a song in the Karaoke room first',
  // In the sheet, with none split yet: how one comes to be here.
  noSongs: 'No songs of your own yet',
  noSongsLine:
    'First note plays a song you have split into its voice and its band, and stops where its singer comes in.',
  // The three steps, numbered on screen.
  stepPick: 'Pick a song from Files',
  stepSplit: 'Our servers take the voice out',
  stepSing: 'Come in on its first note, here',
  // The way to the Karaoke room's songs, where a song is split.
  ownSongs: 'Sing your own songs',
} as const

export type FirstNoteSongsCloudMessages = typeof EN

export const FIRST_NOTE_SONGS_CLOUD = /* @__PURE__ */ defineCopy(
  'i18n:first-note-songs-cloud',
  EN,
  {
    es: () => import('./first-note-songs.cloud.messages.es'),
    de: () => import('./first-note-songs.cloud.messages.de'),
    fr: () => import('./first-note-songs.cloud.messages.fr'),
    it: () => import('./first-note-songs.cloud.messages.it'),
    hr: () => import('./first-note-songs.cloud.messages.hr'),
  },
)
