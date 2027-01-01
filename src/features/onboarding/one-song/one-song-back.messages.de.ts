// ============================================================
// One song's way back on Home, in German (de-DE)
// ============================================================

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { OneSongBackMessages } from './one-song-back.messages'

export const MESSAGES = registerCatalog('i18n:one-song-back.de', {
  line: 'Spiel einen Song',
  short: 'Einen Song',
} satisfies Translation<OneSongBackMessages>)
