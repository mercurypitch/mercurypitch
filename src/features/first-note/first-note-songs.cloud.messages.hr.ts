// ============================================================
// First note's songs with Cloud, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteSongsCloudMessages } from './first-note-songs.cloud.messages'

export const MESSAGES = registerCatalog('i18n:first-note-songs-cloud.hr', {
  splitFirst: 'Prvo razdvoji pjesmu na vokal i matricu u sobi\u00a0Karaoke',
  // In the sheet, with none split yet: how one comes to be here.
  noSongs: 'Još nema tvojih\u00a0pjesama',
  noSongsLine:
    '„Prvi ton” pušta pjesmu razdvojenu na vokal i matricu, a staje gdje ulazi\u00a0vokal.',
  // The three steps, numbered on screen.
  stepPick: 'Odaberi pjesmu iz\u00a0datoteka',
  stepSplit: 'Naši poslužitelji uklanjaju\u00a0vokal',
  stepSing: 'Ovdje uđi na prvi ton\u00a0vokala',
  ownSongs: 'Pjevaj svoje pjesme',
} satisfies Translation<FirstNoteSongsCloudMessages>)
