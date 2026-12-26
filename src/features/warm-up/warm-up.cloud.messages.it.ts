// ============================================================
// The Warm-up with Cloud, in Italian (it-IT): its padlock
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WarmUpCloudMessages } from './warm-up.cloud.messages'

export const MESSAGES = registerCatalog('i18n:warm-up-cloud.it', {
  premium: 'Scalda la voce con Premium',
  freeUsed: 'Hai usato il tuo riscaldamento\u00a0gratuito.',
} satisfies Translation<WarmUpCloudMessages>)
