// ============================================================
// The plus on the karaoke stage, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { TonightMessages } from './tonight.messages'

export const MESSAGES = registerCatalog('i18n:tonight.it', {
  add: 'Aggiungi una canzone',
  close: 'Chiudi',
  sheet: 'Aggiungi una canzone e guida la serata',
  addTab: 'Aggiungi',
  nextTab: 'A seguire',
  find: 'Cerca una canzone',
  noMatch: 'Nessuna canzone con questo\u00a0nome',
  gone: 'Questa canzone non c’è\u00a0più',
  noSongs:
    'Qui non ci sono ancora canzoni. Torna indietro per aggiungerne\u00a0una.',
  playlists: 'Le tue playlist',
  inList: 'In lista',
  onStage: 'Sul palco',
  empty: 'Dopo questa ancora\u00a0niente',
  next: 'Prossima canzone',
  back: 'Indietro',
  who: 'Chi canta?',
  name: 'Nome',
  addToList: 'Aggiungi alla lista',
  singNow: 'Cantala ora',
  moveUp: 'Sposta su',
  takeOff: 'Rimuovi dalla lista',
  lastSong: 'Era l’ultima\u00a0canzone',
  endList: 'Termina la lista',
  leaveTitle: 'Terminare la lista?',
  stillWaiting: plural({
    one: '{n} canzone aspetta ancora.',
    many: '{n}\u00a0di canzoni aspettano ancora.',
    other: '{n} canzoni aspettano ancora.',
  }),
  stay: 'Continua a cantare',
} satisfies Translation<TonightMessages>)
