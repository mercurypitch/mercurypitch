// ============================================================
// The Warm-up's week in words, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// For a screen reader: the names of the days and the list come from the
// formatter, in lower case as Spanish has them.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WarmUpDaysMessages } from './warm-up-days.messages'

export const MESSAGES = registerCatalog('i18n:warm-up-days.es', {
  week: 'Días de calentamiento esta semana: {days}',
  today: 'hoy',
} satisfies Translation<WarmUpDaysMessages>)
