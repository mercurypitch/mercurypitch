// ============================================================
// The lit tune's words, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LitTuneMessages } from './lit-tune.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-tune.es', {
  // ── The drawing's name, to a screen reader ──
  atRest: plural({
    one: 'Una melodía de {n} nota en dos filas, una por cada vez que suena',
    many: 'Una melodía de {n} de notas en dos filas, una por cada vez que suena',
    other: 'Una melodía de {n} notas en dos filas, una por cada vez que suena',
  }),
  soundingFirst: plural({
    one: 'Una melodía de {n} nota, la primera vez: suena la nota {note}',
    many: 'Una melodía de {n} de notas, la primera vez: suena la nota {note}',
    other: 'Una melodía de {n} notas, la primera vez: suena la nota {note}',
  }),
  soundingSecond: plural({
    one: 'Una melodía de {n} nota, la segunda vez: suena la nota {note}',
    many: 'Una melodía de {n} de notas, la segunda vez: suena la nota {note}',
    other: 'Una melodía de {n} notas, la segunda vez: suena la nota {note}',
  }),
  movedUp: plural({
    one: 'La melodía de {n} nota: la nota {note} ha subido',
    many: 'La melodía de {n} de notas: la nota {note} ha subido',
    other: 'La melodía de {n} notas: la nota {note} ha subido',
  }),
  movedDown: plural({
    one: 'La melodía de {n} nota: la nota {note} ha bajado',
    many: 'La melodía de {n} de notas: la nota {note} ha bajado',
    other: 'La melodía de {n} notas: la nota {note} ha bajado',
  }),

  // ── Drawn ──
  playing: select({ first: 'Primera vez', second: 'Segunda vez' }),
  moved: select({ up: 'ha subido', down: 'ha bajado' }),
} satisfies Translation<LitTuneMessages>)
