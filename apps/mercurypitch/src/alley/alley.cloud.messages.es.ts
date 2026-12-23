// ============================================================
// The alley with Cloud, in Spanish (es-ES): the Karaoke door's line
// ============================================================

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AlleyCloudMessages } from './alley.cloud.messages'

export const MESSAGES = registerCatalog('i18n:alley-cloud.es', {
  karaokeLine: 'Canta tus canciones favoritas.',
} satisfies Translation<AlleyCloudMessages>)
