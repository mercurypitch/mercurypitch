// ============================================================
// First note's songs with Cloud, in German (de-DE): splitting a song
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteSongsCloudMessages } from './first-note-songs.cloud.messages'

export const MESSAGES = registerCatalog('i18n:first-note-songs-cloud.de', {
  splitFirst: 'Trenne zuerst einen Song im Karaoke-Raum',
  noSongs: 'Noch keine eigenen Songs',
  noSongsLine:
    '„Erster Ton“ spielt einen Song, den du in Gesang und Musik getrennt hast, und stoppt dort, wo der Gesang einsetzt.',
  stepPick: 'Wähle einen Song aus „Dateien“',
  stepSplit: 'Unser Server nimmt den Gesang heraus',
  stepSing: 'Setz hier auf dem ersten Ton des Gesangs ein',
  ownSongs: 'Deine Songs singen',
} satisfies Translation<FirstNoteSongsCloudMessages>)
