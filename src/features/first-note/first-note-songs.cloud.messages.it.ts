// ============================================================
// First note's songs with Cloud, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// “File” is the iPhone's own app, as its Italian names it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteSongsCloudMessages } from './first-note-songs.cloud.messages'

export const MESSAGES = registerCatalog('i18n:first-note-songs-cloud.it', {
  splitFirst:
    'Prima separa una canzone in voce e base nella stanza\u00a0Karaoke',
  noSongs: 'Ancora nessuna canzone\u00a0tua',
  noSongsLine:
    '“Prima nota” suona una canzone che hai separato in voce e base, e si ferma dove entra il\u00a0canto.',
  stepPick: 'Scegli una canzone da\u00a0“File”',
  stepSplit: 'I nostri server tolgono la\u00a0voce',
  stepSing: 'Qui, entra sulla prima nota del\u00a0canto',
  ownSongs: 'Canta le tue canzoni',
} satisfies Translation<FirstNoteSongsCloudMessages>)
