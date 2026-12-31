// ============================================================
// The alley with Cloud, in Croatian (hr-HR): the Karaoke door's line
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AlleyCloudMessages } from './alley.cloud.messages'

export const MESSAGES = registerCatalog('i18n:alley-cloud.hr', {
  karaokeLine: 'Pjevaj svoje omiljene pjesme.',
} satisfies Translation<AlleyCloudMessages>)
