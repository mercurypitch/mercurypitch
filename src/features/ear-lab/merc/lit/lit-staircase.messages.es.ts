// ============================================================
// The staircases' words, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A turn is a `cambio`, from merc-lines.messages.es.ts.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitStaircaseMessages } from './lit-staircase.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-staircase.es', {
  oneRun: 'La escalera: {answers}, {turns}, {misses}',
  answers: plural({
    one: '{n} respuesta',
    many: '{n} de respuestas',
    other: '{n} respuestas',
  }),
  misses: plural({
    one: '{n} sin acertar',
    many: '{n} sin acertar',
    other: '{n} sin acertar',
  }),

  threeTracks: 'Las tres pistas: {readings}',
} satisfies Translation<LitStaircaseMessages>)
