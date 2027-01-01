// ============================================================
// Adding a song's lyrics, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). The
// search counts songs, since `rezultat` is the singer's score.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { AddLyricsMessages } from './add-lyrics.messages'

export const MESSAGES = registerCatalog(
  'i18n:add-lyrics.hr',
  {
    // ── The search ──
    searchHint: 'Izvođač - Naslov',
    searchName: 'Traži tekst po izvođaču i naslovu',
    search: 'Traži',
    searchTip: 'Traži na stranici LRCLIB',
    matches: plural({
      one: '{n}\u00a0pjesma',
      few: '{n}\u00a0pjesme',
      other: '{n}\u00a0pjesama',
    }),
    closest: 'Najvjerojatnije',
    timed: 'LRC',

    // ── Your own words ──
    chooseFile: 'Odaberi datoteku .lrc ili\u00a0.txt',
    chooseFileHint: 'Sinkronizirani tekst (.lrc) · samo tekst\u00a0(.txt)',
    readingFile: 'Učitavanje datoteke…',
    paste: 'Zalijepi tekst',
    openLrclib: 'Otvori LRCLIB',

    // ── The box to paste into ──
    pasteTitle: 'Zalijepi svoj tekst',
    readClipboard: 'Zalijepi kopirano',
    readClipboardTip: 'Zalijepi iz međuspremnika',
    pasteHint: 'Ovdje zalijepi ili upiši tekst…',
    cancel: 'Odustani',
    useLyrics: 'Upotrijebi ovaj tekst',

    // ── What went wrong, in red under them ──
    badType:
      'Ta vrsta datoteke se ovdje ne može otvoriti. Odaberi .txt ili\u00a0.lrc.',
    emptyFile: 'U toj datoteci nema teksta. Odaberi\u00a0drugu.',
    unreadableFile: 'Ta datoteka se nije otvorila. Probaj s\u00a0drugom.',
    emptyBox: 'Prvo zalijepi ili upiši\u00a0tekst.',
    noClipboard:
      'Međuspremnik nije dostupan. Dodirni okvir i zadrži da zalijepiš\u00a0tekst.',
  } satisfies Translation<AddLyricsMessages>,
  { sameAsEnglish: ['timed'] },
)
