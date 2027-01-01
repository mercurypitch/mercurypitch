// ============================================================
// The Sing room's takes, in Spanish (es-ES): the card, and the list
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// `Margen` under a number of cents is how close to the note the singer
// stayed, which the line under it says whole: `a menos de {cents} de la nota`.
// The counts of takes and of cents have 11 characters, so their forms for
// millions leave out the `de` the grammar asks for: no session holds a
// million takes, and no note is a million cents off.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SingTakeMessages } from './sing-take.messages'

export const MESSAGES = registerCatalog(
  'i18n:sing-take.es',
  {
    // ── The card after a take ──
    title: 'Tu toma',
    caption: 'Canto · {room} · {date}, de {start} a {end}',
    captionOneTime: 'Canto · {room} · {when}',
    duration: 'Duración',
    thisSession: 'Esta sesión',
    rangeTouched: 'Rango alcanzado',
    heldWithin: 'Margen',
    takes: plural({ one: '{n} toma', many: '{n} tomas', other: '{n} tomas' }),
    range: '{low}-{high}',
    cents: plural({
      one: '{n}\u00a0cent',
      many: '{n}\u00a0cents',
      other: '{n}\u00a0cents',
    }),
    sentence:
      '{duration} · {takes} · de {low} a {high} · a menos de {cents} de la nota',
    sentenceNoRange: '{duration} · {takes} · a menos de {cents} de la nota',
    history:
      'Frente a tu propio historial: el {date} cantaste de {low} a {high} y te mantuviste a menos de {cents} de la nota.',
    historyNoRange:
      'Frente a tu propio historial: el {date} te mantuviste a menos de {cents} de la nota.',
    discard: 'Descartar',
    keep: 'Guardar',
    keepWhere: select({
      phone: 'Si la guardas, se queda en este teléfono.',
      iPad: 'Si la guardas, se queda en este iPad.',
      tablet: 'Si la guardas, se queda en esta tableta.',
    }),

    // ── Your takes ──
    listTitle: 'Tus tomas',
    empty: 'Aún no has guardado ninguna toma.',
    when: '{date}, {time}',
    rowStats: '{duration} · {range} · a menos de {cents}',
    rowSpoken:
      '{when}, {duration}, de {low} a {high}, a menos de {cents} de la nota',
    rowSpokenNoRange: '{when}, {duration}, a menos de {cents} de la nota',
    remove: 'Eliminar',
    removeTake: 'Eliminar la toma del {when}',
  } satisfies Translation<SingTakeMessages>,
  { sameAsEnglish: ['cents'] },
)
