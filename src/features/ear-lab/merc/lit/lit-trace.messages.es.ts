// ============================================================
// The pen, Contour's instrument, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LitTraceMessages } from './lit-trace.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-trace.es', {
  // ── Drawn on the sheet, in lower case ──
  firstTone: 'primer sonido',
  secondTone: 'el segundo sonido: tú decides',
  went: '{way} · {cents}',

  // ── The instrument's name, to a screen reader ──
  atRest: 'El trazo de una pluma, en reposo',
  sounding: select({
    first: 'El trazo de una pluma: se dibuja el primer sonido',
    second: 'El trazo de una pluma: suena el segundo sonido',
  }),
  waiting: 'El trazo de una pluma, a la espera del segundo sonido',
  toldUp: plural({
    one: 'El trazo de una pluma: el segundo sonido ha subido {n} cent',
    many: 'El trazo de una pluma: el segundo sonido ha subido {n} de cents',
    other: 'El trazo de una pluma: el segundo sonido ha subido {n} cents',
  }),
  toldDown: plural({
    one: 'El trazo de una pluma: el segundo sonido ha bajado {n} cent',
    many: 'El trazo de una pluma: el segundo sonido ha bajado {n} de cents',
    other: 'El trazo de una pluma: el segundo sonido ha bajado {n} cents',
  }),
  toldSame: 'El trazo de una pluma: el segundo sonido era igual',
  toldWay: select({
    up: 'El trazo de una pluma: el segundo sonido ha subido',
    down: 'El trazo de una pluma: el segundo sonido ha bajado',
  }),
} satisfies Translation<LitTraceMessages>)
