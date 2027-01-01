// ============================================================
// One song's way back on Home, in Spanish (es-ES)
// ============================================================

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { OneSongBackMessages } from './one-song-back.messages'

export const MESSAGES = registerCatalog('i18n:one-song-back.es', {
  line: 'Toca una canción',
  short: 'Una canción',
} satisfies Translation<OneSongBackMessages>)
