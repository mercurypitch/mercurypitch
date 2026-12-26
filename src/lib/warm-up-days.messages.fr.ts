// ============================================================
// The Warm-up's week in words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WarmUpDaysMessages } from './warm-up-days.messages'

export const MESSAGES = registerCatalog('i18n:warm-up-days.fr', {
  week: 'Échauffement fait cette semaine\u00a0: {days}',
  today: 'aujourd’hui',
} satisfies Translation<WarmUpDaysMessages>)
