// ============================================================
// The alley with Cloud, in German (de-DE): the Karaoke door's line
// ============================================================

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AlleyCloudMessages } from './alley.cloud.messages'

export const MESSAGES = registerCatalog('i18n:alley-cloud.de', {
  karaokeLine: 'Sing deine Lieblingssongs.',
} satisfies Translation<AlleyCloudMessages>)
