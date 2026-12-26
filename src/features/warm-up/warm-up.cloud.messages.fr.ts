// ============================================================
// The Warm-up with Cloud, in French (fr-FR): its padlock
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Read only where PREMIUM_GATE is on (path-view.ts), as the English is.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WarmUpCloudMessages } from './warm-up.cloud.messages'

export const MESSAGES = registerCatalog('i18n:warm-up-cloud.fr', {
  premium: 'S’échauffer avec Premium',
  freeUsed: 'Tu as utilisé ton échauffement\u00a0gratuit.',
} satisfies Translation<WarmUpCloudMessages>)
