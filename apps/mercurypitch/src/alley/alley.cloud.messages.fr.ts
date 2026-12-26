// ============================================================
// The alley with Cloud, in French (fr-FR): the Karaoke door's line
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AlleyCloudMessages } from './alley.cloud.messages'

export const MESSAGES = registerCatalog('i18n:alley-cloud.fr', {
  karaokeLine: 'Chante tes chansons préférées.',
} satisfies Translation<AlleyCloudMessages>)
