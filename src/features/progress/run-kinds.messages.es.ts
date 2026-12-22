// ============================================================
// Run kinds, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// One go is a `ronda`, but for Legend, where it is an `intento`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { RunKindMessages } from './run-kinds.messages'

export const MESSAGES = registerCatalog('i18n:run-kinds.es', {
  pill: select({
    practice: 'Práctica',
    exercise: 'Ejercicio',
    challenge: 'Reto',
    weekly: 'Legend',
  }),

  run: select({
    practice: 'Práctica',
    exercise: 'Ejercicio',
    challenge: 'Reto',
    weekly: 'Intento en Legend',
  }),

  group: select({
    practice: 'Canto',
    exercise: 'Ejercicios',
    challenge: 'Retos',
    weekly: 'Intento en Legend',
  }),

  blurb: select({
    practice:
      'Canto libre sobre una melodía que eliges tú. Se puntúa para ti y nunca entra en una clasificación: la dificultad la pones tú.',
    exercise:
      'Un ejercicio de la biblioteca. El material es fijo, así que tus rondas se pueden comparar entre sí a lo largo del tiempo.',
    challenge:
      'Una tarea con un objetivo fijo. Todo el mundo canta lo mismo, así que hay clasificación.',
    weekly:
      'Canta en Legend la misma melodía que todo el mundo. Hay clasificación, y empieza de cero con cada melodía nueva.',
  }),
} satisfies Translation<RunKindMessages>)
