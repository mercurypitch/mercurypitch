// ============================================================
// One song's way back on Home, in French (fr-FR)
// ============================================================

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { OneSongBackMessages } from './one-song-back.messages'

export const MESSAGES = registerCatalog('i18n:one-song-back.fr', {
  line: 'Joue une chanson',
  short: 'Une chanson',
} satisfies Translation<OneSongBackMessages>)
