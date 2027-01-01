// ============================================================
// One song's way back on Home, in Italian (it-IT)
// ============================================================

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { OneSongBackMessages } from './one-song-back.messages'

export const MESSAGES = registerCatalog('i18n:one-song-back.it', {
  line: 'Suona una canzone',
  short: 'Una canzone',
} satisfies Translation<OneSongBackMessages>)
