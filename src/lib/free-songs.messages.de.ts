// ============================================================
// Free songs: what an account with credits is told, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { FreeSongsMessages } from './free-songs.messages'

export const MESSAGES = registerCatalog('i18n:free-songs.de', {
  waiting: select({
    '1': 'Ein Song wartet, kostenlos',
    '2': 'Zwei Songs warten, kostenlos',
    '3': 'Drei Songs warten, kostenlos',
    '4': 'Vier Songs warten, kostenlos',
    '5': 'Fünf Songs warten, kostenlos',
    '6': 'Sechs Songs warten, kostenlos',
    '7': 'Sieben Songs warten, kostenlos',
    '8': 'Acht Songs warten, kostenlos',
    '9': 'Neun Songs warten, kostenlos',
    '10': 'Zehn Songs warten, kostenlos',
  }),
  waitingMany: plural({
    one: '{n}\u00a0Song wartet, kostenlos',
    other: '{n}\u00a0Songs warten, kostenlos',
  }),
  ownSongs: 'Sing deine Songs',
  addSong: 'Song hinzufügen',
  noThanks: 'Nein danke',
} satisfies Translation<FreeSongsMessages>)
