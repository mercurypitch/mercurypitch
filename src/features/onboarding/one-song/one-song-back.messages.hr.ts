// ============================================================
// One song's way back on Home, in Croatian (hr-HR)
// ============================================================

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { OneSongBackMessages } from './one-song-back.messages'

export const MESSAGES = registerCatalog('i18n:one-song-back.hr', {
  line: 'Zasviraj jednu pjesmu',
  short: 'Jednu pjesmu',
} satisfies Translation<OneSongBackMessages>)
