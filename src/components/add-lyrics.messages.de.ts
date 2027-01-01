// ============================================================
// Adding a song's lyrics, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { AddLyricsMessages } from './add-lyrics.messages'

export const MESSAGES = registerCatalog(
  'i18n:add-lyrics.de',
  {
    // ── The search ──
    searchHint: 'Interpret - Titel',
    searchName: 'Songtext nach Interpret und Titel suchen',
    search: 'Suchen',
    searchTip: 'Auf LRCLIB suchen',
    matches: plural({ one: '{n} Treffer', other: '{n} Treffer' }),
    closest: 'Bester Treffer',
    timed: 'LRC',

    // ── Your own words ──
    chooseFile: 'Datei wählen (.lrc oder .txt)',
    chooseFileHint: '.lrc läuft im Takt mit · .txt zeigt nur den Text',
    readingFile: 'Datei wird gelesen\u00a0…',
    paste: 'Text einfügen',
    openLrclib: 'Zu LRCLIB',

    // ── The box to paste into ──
    pasteTitle: 'Songtext einfügen',
    readClipboard: 'Zwischenablage lesen',
    readClipboardTip: 'Aus der Zwischenablage einfügen',
    pasteHint: 'Songtext hier einfügen oder eintippen\u00a0…',
    cancel: 'Abbrechen',
    useLyrics: 'Text verwenden',

    // ── What went wrong, in red under them ──
    badType:
      'Dieser Dateityp wird nicht unterstützt. Wähle eine .txt- oder .lrc-Datei.',
    emptyFile: 'In dieser Datei steht kein Text. Wähle eine andere.',
    unreadableFile:
      'Diese Datei konnte nicht gelesen werden. Versuch es mit einer anderen.',
    emptyBox: 'Füge zuerst einen Songtext ein oder tippe ihn ein.',
    noClipboard:
      'Die Zwischenablage konnte nicht gelesen werden. Halte das Feld gedrückt, um den Text einzufügen.',
  } satisfies Translation<AddLyricsMessages>,
  { sameAsEnglish: ['timed'] },
)
