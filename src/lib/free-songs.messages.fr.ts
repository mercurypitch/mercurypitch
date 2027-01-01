// ============================================================
// Free songs: what an account with credits is told, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { FreeSongsMessages } from './free-songs.messages'

export const MESSAGES = registerCatalog('i18n:free-songs.fr', {
  waiting: select({
    '1': 'Une chanson gratuite t’attend',
    '2': 'Deux chansons gratuites t’attendent',
    '3': 'Trois chansons gratuites t’attendent',
    '4': 'Quatre chansons gratuites t’attendent',
    '5': 'Cinq chansons gratuites t’attendent',
    '6': 'Six chansons gratuites t’attendent',
    '7': 'Sept chansons gratuites t’attendent',
    '8': 'Huit chansons gratuites t’attendent',
    '9': 'Neuf chansons gratuites t’attendent',
    '10': 'Dix chansons gratuites t’attendent',
  }),
  waitingMany: plural({
    one: '{n}\u00a0chanson gratuite t’attend',
    many: '{n} de chansons gratuites t’attendent',
    other: '{n}\u00a0chansons gratuites t’attendent',
  }),
  ownSongs: 'Chante tes chansons',
  addSong: 'Ajouter une chanson',
  noThanks: 'Non merci',
} satisfies Translation<FreeSongsMessages>)
