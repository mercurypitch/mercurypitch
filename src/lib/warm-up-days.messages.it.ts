// ============================================================
// The Warm-up's week in words, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WarmUpDaysMessages } from './warm-up-days.messages'

export const MESSAGES = registerCatalog('i18n:warm-up-days.it', {
  week: 'Voce scaldata questa settimana: {days}',
  today: 'oggi',
} satisfies Translation<WarmUpDaysMessages>)
