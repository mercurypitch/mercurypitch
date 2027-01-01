// ============================================================
// Adding a song's lyrics, in Italian (it-IT): the search and your own words
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The lyrics are `il testo`, one song's whole words, and never `i testi`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { AddLyricsMessages } from './add-lyrics.messages'

export const MESSAGES = registerCatalog(
  'i18n:add-lyrics.it',
  {
    // ── The search ──
    searchHint: 'Artista - Titolo',
    searchName: 'Cerca il testo per artista e titolo',
    search: 'Cerca',
    searchTip: 'Cerca su LRCLIB',
    matches: plural({
      one: '{n}\u00a0canzone trovata',
      many: '{n}\u00a0di canzoni trovate',
      other: '{n}\u00a0canzoni trovate',
    }),
    // Which song the file is, by its name: a guess, and `la più simile` would
    // be said of a melody.
    closest: 'La più probabile',
    timed: 'LRC',

    // ── Your own words ──
    chooseFile: 'Scegli un file .lrc o\u00a0.txt',
    chooseFileHint: 'Testo sincronizzato (.lrc) · solo testo\u00a0(.txt)',
    readingFile: 'Lettura del file…',
    paste: 'Incolla il testo',
    openLrclib: 'Apri LRCLIB',

    // ── The box to paste into ──
    pasteTitle: 'Incolla il testo',
    // What the button does with them: `Leggi gli appunti` would be an order to
    // read one's notes.
    readClipboard: 'Incolla dagli appunti',
    readClipboardTip: 'Incolla il contenuto degli appunti',
    pasteHint: 'Incolla o scrivi qui il testo…',
    cancel: 'Annulla',
    useLyrics: 'Usa questo testo',

    // ── What went wrong, in red under them ──
    badType:
      'Questo tipo di file non si può aprire qui. Scegli un .txt o un\u00a0.lrc.',
    emptyFile: 'In questo file non c’è testo. Scegline un\u00a0altro.',
    unreadableFile: 'Questo file non si è aperto. Prova con un\u00a0altro.',
    emptyBox: 'Prima incolla o scrivi il\u00a0testo.',
    noClipboard:
      'Non è stato possibile leggere gli appunti. Tieni premuto il riquadro per\u00a0incollare.',
  } satisfies Translation<AddLyricsMessages>,
  { sameAsEnglish: ['timed'] },
)
