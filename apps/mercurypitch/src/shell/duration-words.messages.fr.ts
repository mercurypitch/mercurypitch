// ============================================================
// Duration words, in French (fr-FR): the time left until something
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Each is read after `dans`: "Se termine dans 3 jours".

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { DurationMessages } from './duration-words.messages'

export const MESSAGES = registerCatalog('i18n:duration-words.fr', {
  days: plural({ one: '{n} jour', many: '{n} de jours', other: '{n} jours' }),
  aDay: 'un jour',
  hours: plural({
    one: '{n} heure',
    many: '{n} d’heures',
    other: '{n} heures',
  }),
  anHour: 'une heure',
  underAnHour: 'moins d’une heure',
} satisfies Translation<DurationMessages>)
