// ============================================================
// The Warm-up's week in words, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WarmUpDaysMessages } from './warm-up-days.messages'

export const MESSAGES = registerCatalog('i18n:warm-up-days.de', {
  week: 'Diese Woche eingesungen: {days}',
  today: 'heute',
} satisfies Translation<WarmUpDaysMessages>)
