// ============================================================
// Changing a song's lyrics on the Karaoke stage, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ChangeLyricsMessages } from './change-lyrics.messages'

export const MESSAGES = registerCatalog('i18n:change-lyrics.de', {
  changeLyrics: 'Songtext ändern',
  findLyrics: 'Songtext suchen',
  earlier: 'Songtext von vorher',
  bringBack: 'Zurückholen',
  searching: 'Suche läuft\u00a0…',
  nothingFound:
    'Nichts gefunden. Such nur nach dem Titel oder wähle eine Datei.',
  unreachable:
    'LRCLIB ist nicht erreichbar. Prüfe deine Verbindung oder wähle eine Datei.',
  inUse: 'Aktuell',
  timed: 'Mit Zeiten',
  untimed: 'Ohne Zeiten',
  sameLength: 'gleich lang',
  longer: '{time} länger',
  shorter: '{time} kürzer',
  seconds: '{n}\u00a0s',
  old: 'Alter Text',
  keep: 'Behalten',
  notKept:
    'Dieser Songtext konnte auf diesem Gerät nicht gespeichert werden. Versuch es noch einmal.',
} satisfies Translation<ChangeLyricsMessages>)
