// ============================================================
// Free songs: what an account with credits is told, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { FreeSongsMessages } from './free-songs.messages'

export const MESSAGES = registerCatalog('i18n:free-songs.it', {
  waiting: select({
    '1': 'Una canzone gratis ti aspetta',
    '2': 'Due canzoni gratis ti aspettano',
    '3': 'Tre canzoni gratis ti aspettano',
    '4': 'Quattro canzoni gratis ti aspettano',
    '5': 'Cinque canzoni gratis ti aspettano',
    '6': 'Sei canzoni gratis ti aspettano',
    '7': 'Sette canzoni gratis ti aspettano',
    '8': 'Otto canzoni gratis ti aspettano',
    '9': 'Nove canzoni gratis ti aspettano',
    '10': 'Dieci canzoni gratis ti aspettano',
  }),
  waitingMany: plural({
    one: '{n}\u00a0canzone gratis ti aspetta',
    many: '{n} di canzoni gratis ti aspettano',
    other: '{n}\u00a0canzoni gratis ti aspettano',
  }),
  ownSongs: 'Canta le tue canzoni',
  addSong: 'Aggiungi una canzone',
  noThanks: 'No, grazie',
} satisfies Translation<FreeSongsMessages>)
