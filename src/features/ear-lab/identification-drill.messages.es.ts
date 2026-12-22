// ============================================================
// The naming drills' shell, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// Beside a lesson's set the rounds are counted as `veces`: the line has 21
// characters, and `{n} preguntas · {asks}` has 22.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { IdentificationDrillMessages } from './identification-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-identification-drill.es', {
  // ── The verdict, said over the stage ──
  right: 'Sí. {answer}.',
  wrong: 'Era {answer}. Escucha otra vez.',
  answered: select({
    named: 'Has elegido {pick}',
    tapped: 'Has tocado {pick}',
    sang: 'Has cantado {pick}',
  }),

  // ── The Begin pad, at rest ──
  rounds: plural({
    one: '{n} pregunta',
    many: '{n} de preguntas',
    other: '{n} preguntas',
  }),
  roundsAsking: plural({
    one: '{n} pregunta: {asks}',
    many: '{n} preguntas: {asks}',
    other: '{n} preguntas: {asks}',
  }),

  // ── The plate after a run ──
  ratingSource: 'Índice de {drill}',
  ratingSourceSet: 'Índice de {drill} en este conjunto',
  missed: '{answer} (tu respuesta: {pick})',
} satisfies Translation<IdentificationDrillMessages>)
