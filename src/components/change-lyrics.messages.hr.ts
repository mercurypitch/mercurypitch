// ============================================================
// Changing a song's lyrics on the Karaoke stage, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ChangeLyricsMessages } from './change-lyrics.messages'

export const MESSAGES = registerCatalog('i18n:change-lyrics.hr', {
  changeLyrics: 'Promijeni tekst',
  findLyrics: 'Pronađi tekst',
  earlier: 'Prethodni tekst',
  bringBack: 'Vrati',
  searching: 'Traženje…',
  nothingFound:
    'Nema rezultata. Pokušaj samo s naslovom ili odaberi\u00a0datoteku.',
  unreachable: 'LRCLIB nije dostupan. Provjeri vezu ili odaberi\u00a0datoteku.',
  inUse: 'U upotrebi',
  timed: 'Sinkronizirano',
  untimed: 'Nije sinkronizirano',
  sameLength: 'jednako trajanje',
  longer: '{time} dulje',
  shorter: '{time} kraće',
  seconds: '{n}\u00a0s',
  old: 'Stari tekst',
  keep: 'Zadrži',
  notKept: 'Ovaj tekst nije spremljen na uređaj. Pokušaj\u00a0ponovo.',
} satisfies Translation<ChangeLyricsMessages>)
