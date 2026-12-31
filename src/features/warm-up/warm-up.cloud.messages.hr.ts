// ============================================================
// The Warm-up with Cloud, in Croatian (hr-HR): its padlock
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WarmUpCloudMessages } from './warm-up.cloud.messages'

export const MESSAGES = registerCatalog('i18n:warm-up-cloud.hr', {
  // The button in place of Start warm-up, beside its padlock.
  premium: 'Upjevaj se uz Premium',
  // The line under the chip.
  freeUsed: 'Besplatno upjevavanje je iskorišteno.',
} satisfies Translation<WarmUpCloudMessages>)
