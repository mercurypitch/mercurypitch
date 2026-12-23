// ============================================================
// The rods' words, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A click goes `a destiempo`, and its `desfase` is `antes` or `después`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitRodsMessages } from './lit-rods.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-rods.es', {
  // ── Drawn ──
  oneIsOff: 'uno de estos cuatro, a destiempo',
  howFar: select({ early: '{offset} antes', late: '{offset} tarde' }),

  // ── The instrument's name, to a screen reader ──
  atRest:
    'Seis varillas en una cuadrícula; una de las cuatro últimas está fuera de su sitio',
  told: select({
    'third-early':
      'Seis varillas en una cuadrícula: el tercer clic se ha adelantado {offset}',
    'third-late':
      'Seis varillas en una cuadrícula: el tercer clic se ha retrasado {offset}',
    'fourth-early':
      'Seis varillas en una cuadrícula: el cuarto clic se ha adelantado {offset}',
    'fourth-late':
      'Seis varillas en una cuadrícula: el cuarto clic se ha retrasado {offset}',
    'fifth-early':
      'Seis varillas en una cuadrícula: el quinto clic se ha adelantado {offset}',
    'fifth-late':
      'Seis varillas en una cuadrícula: el quinto clic se ha retrasado {offset}',
    'sixth-early':
      'Seis varillas en una cuadrícula: el sexto clic se ha adelantado {offset}',
    'sixth-late':
      'Seis varillas en una cuadrícula: el sexto clic se ha retrasado {offset}',
  }),
} satisfies Translation<LitRodsMessages>)
