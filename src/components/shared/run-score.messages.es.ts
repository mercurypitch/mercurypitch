// ============================================================
// The box with a run's score, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { RunScoreMessages } from './run-score.messages'

export const MESSAGES = registerCatalog('i18n:run-score.es', {
  name: 'Puntuación de la ronda',
  complete: 'Completada',
  grade: select({
    perfect: '¡Nota perfecta!',
    excellent: '¡Excelente!',
    good: '¡Bien!',
    okay: '¡No está mal!',
    practice: '¡Sigue practicando!',
  }),
  facts: plural({
    one: '{n} nota · Combo máximo: {combo}',
    many: '{n} de notas · Combo máximo: {combo}',
    other: '{n} notas · Combo máximo: {combo}',
  }),
} satisfies Translation<RunScoreMessages>)
