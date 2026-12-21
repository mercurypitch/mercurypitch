// ============================================================
// The Warm-up with Cloud, in Spanish (es-ES): its padlock
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// Read only where PREMIUM_GATE is on (path-view.ts), as the English is.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WarmUpCloudMessages } from './warm-up.cloud.messages'

export const MESSAGES = registerCatalog('i18n:warm-up-cloud.es', {
  premium: 'Calentar con Premium',
  freeUsed: 'Ya has usado tu calentamiento gratis.',
} satisfies Translation<WarmUpCloudMessages>)
