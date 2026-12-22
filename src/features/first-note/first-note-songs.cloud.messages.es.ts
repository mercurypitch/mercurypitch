// ============================================================
// First note's songs with Cloud, in Spanish (es-ES): splitting a song
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// "Archivos" is the Files app's name on an iPhone set to Spanish.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteSongsCloudMessages } from './first-note-songs.cloud.messages'

export const MESSAGES = registerCatalog('i18n:first-note-songs-cloud.es', {
  splitFirst: 'Primero separa una canción en la sala Karaoke',
  noSongs: 'Aún no tienes canciones propias',
  noSongsLine:
    'Primera nota toca una canción que has separado en su voz y su banda, y para donde entra la voz.',
  stepPick: 'Elige una canción de Archivos',
  stepSplit: 'Nuestros servidores separan la voz',
  stepSing: 'Entra en su primera nota, aquí',
  ownSongs: 'Cantar tus propias canciones',
} satisfies Translation<FirstNoteSongsCloudMessages>)
