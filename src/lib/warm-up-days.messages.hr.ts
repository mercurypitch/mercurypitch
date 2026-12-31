// ============================================================
// The Warm-up's week in words, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WarmUpDaysMessages } from './warm-up-days.messages'

export const MESSAGES = registerCatalog('i18n:warm-up-days.hr', {
  // The days come in the nominative, so they stand behind a colon.
  week: 'Upjevavanje ovaj tjedan: {days}',
  today: 'danas',
} satisfies Translation<WarmUpDaysMessages>)
