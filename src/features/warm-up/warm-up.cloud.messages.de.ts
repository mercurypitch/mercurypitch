// ============================================================
// The Warm-up with Cloud, in German (de-DE): its padlock
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WarmUpCloudMessages } from './warm-up.cloud.messages'

export const MESSAGES = registerCatalog('i18n:warm-up-cloud.de', {
  premium: 'Mit Premium einsingen',
  freeUsed: 'Du hast dein kostenloses Einsingen genutzt.',
} satisfies Translation<WarmUpCloudMessages>)
