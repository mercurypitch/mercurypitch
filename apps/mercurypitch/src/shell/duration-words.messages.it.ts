// ============================================================
// Duration words, in Italian (it-IT): the time left until something
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// Each is read after `tra`: "Termina tra 3 giorni".

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { DurationMessages } from './duration-words.messages'

export const MESSAGES = registerCatalog('i18n:duration-words.it', {
  days: plural({
    one: '{n}\u00a0giorno',
    many: '{n}\u00a0di giorni',
    other: '{n}\u00a0giorni',
  }),
  aDay: 'un giorno',
  hours: plural({
    one: '{n}\u00a0ora',
    many: '{n}\u00a0di ore',
    other: '{n}\u00a0ore',
  }),
  anHour: 'un’ora',
  underAnHour: 'meno di un’ora',
} satisfies Translation<DurationMessages>)
