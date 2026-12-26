// ============================================================
// The alley with Cloud, in Italian (it-IT): the Karaoke door's line
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AlleyCloudMessages } from './alley.cloud.messages'

export const MESSAGES = registerCatalog('i18n:alley-cloud.it', {
  karaokeLine: 'Canta le tue canzoni preferite.',
} satisfies Translation<AlleyCloudMessages>)
