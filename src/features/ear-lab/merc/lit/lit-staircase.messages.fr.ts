// ============================================================
// The staircases' words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A turn is an `inversion`, from merc-lines.messages.fr.ts.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitStaircaseMessages } from './lit-staircase.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-staircase.fr', {
  oneRun: 'L’escalier\u00a0: {answers}, {turns}, {misses}',
  answers: plural({
    one: '{n} réponse',
    many: '{n} de réponses',
    other: '{n} réponses',
  }),
  misses: plural({
    one: '{n} à côté',
    many: '{n} à côté',
    other: '{n} à côté',
  }),

  threeTracks: 'Les trois pistes\u00a0: {readings}',
} satisfies Translation<LitStaircaseMessages>)
