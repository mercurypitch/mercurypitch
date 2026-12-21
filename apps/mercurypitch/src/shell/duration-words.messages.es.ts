// ============================================================
// Duration words, in Spanish (es-ES): the time left until something
// ============================================================
//
// Each is read after `en` or `dentro de`, which change none of them:
// "Termina en 3 días", "El corte es dentro de una hora".

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { DurationMessages } from './duration-words.messages'

export const MESSAGES = registerCatalog('i18n:duration-words.es', {
  days: plural({
    one: '{n} día',
    many: '{n} de días',
    other: '{n} días',
  }),
  aDay: 'un día',
  hours: plural({
    one: '{n} hora',
    many: '{n} de horas',
    other: '{n} horas',
  }),
  anHour: 'una hora',
  underAnHour: 'menos de una hora',
} satisfies Translation<DurationMessages>)
