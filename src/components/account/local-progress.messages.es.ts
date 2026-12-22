// ============================================================
// The practice left on the device, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// What was counted stands after a colon, so no article or verb has to agree
// with it: both forms of `stayed` are one text.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LocalProgressMessages } from './local-progress.messages'

export const MESSAGES = registerCatalog('i18n:local-progress.es', {
  title: 'Tu práctica anterior se ha quedado aquí',
  stayed: select({
    one: 'Esta cuenta se creó en otro dispositivo, así que empieza con su propio historial. Lo que practicaste aquí sigue en este dispositivo y a la vista: {progress}.',
    more: 'Esta cuenta se creó en otro dispositivo, así que empieza con su propio historial. Lo que practicaste aquí sigue en este dispositivo y a la vista: {progress}.',
  }),
  sessions: plural({
    one: '{n} sesión de práctica',
    many: '{n} de sesiones de práctica',
    other: '{n} sesiones de práctica',
  }),
  days: plural({
    one: '{n} día de El ascenso',
    many: '{n} de días de El ascenso',
    other: '{n} días de El ascenso',
  }),
  both: '{sessions} y {days}',
  nothing: 'tu práctica hasta ahora',
  record:
    'Lo que empieza vacío es el registro de la cuenta: tu racha, tus insignias, tus logros y tu calendario de práctica se guardaron aquí antes de iniciar sesión.',
  nothingDeleted:
    'No se ha eliminado nada. Cierra sesión y todo vuelve, tal como estaba.',
  byHand:
    'Pasar tu práctica a la cuenta es algo que aún hacemos a mano. Escríbenos y nos ocupamos.',
  ok: 'Entendido',
  ask: 'Escribir a Mercury Pitch',
} satisfies Translation<LocalProgressMessages>)
