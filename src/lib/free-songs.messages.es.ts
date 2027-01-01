// ============================================================
// Free songs: what an account with credits is told, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { FreeSongsMessages } from './free-songs.messages'

export const MESSAGES = registerCatalog('i18n:free-songs.es', {
  waiting: select({
    '1': 'Te espera una canción gratis',
    '2': 'Te esperan dos canciones gratis',
    '3': 'Te esperan tres canciones gratis',
    '4': 'Te esperan cuatro canciones gratis',
    '5': 'Te esperan cinco canciones gratis',
    '6': 'Te esperan seis canciones gratis',
    '7': 'Te esperan siete canciones gratis',
    '8': 'Te esperan ocho canciones gratis',
    '9': 'Te esperan nueve canciones gratis',
    '10': 'Te esperan diez canciones gratis',
  }),
  waitingMany: plural({
    one: 'Te espera {n}\u00a0canción gratis',
    many: 'Te esperan {n} de canciones gratis',
    other: 'Te esperan {n}\u00a0canciones gratis',
  }),
  ownSongs: 'Canta tus canciones',
  addSong: 'Añadir una canción',
  noThanks: 'No, gracias',
} satisfies Translation<FreeSongsMessages>)
