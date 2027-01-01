// ============================================================
// Changing a song's lyrics on the Karaoke stage, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ChangeLyricsMessages } from './change-lyrics.messages'

export const MESSAGES = registerCatalog('i18n:change-lyrics.it', {
  changeLyrics: 'Cambia il testo',
  findLyrics: 'Cerca il testo',
  earlier: 'Testo precedente',
  bringBack: 'Ripristina',
  searching: 'Ricerca…',
  nothingFound:
    'Nessun risultato. Prova solo con il titolo o scegli un\u00a0file.',
  unreachable:
    'LRCLIB non risponde. Controlla la connessione o scegli un\u00a0file.',
  inUse: 'In uso',
  timed: 'Sincronizzato',
  untimed: 'Non sincronizzato',
  sameLength: 'stessa durata',
  longer: '{time} in più',
  shorter: '{time} in meno',
  seconds: '{n}\u00a0s',
  old: 'Precedente',
  keep: 'Usa questo',
  notKept:
    'Non è stato possibile salvare questo testo sul dispositivo.\u00a0Riprova.',
} satisfies Translation<ChangeLyricsMessages>)
