// ============================================================
// The staircases' words, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The staircase is `la scalinata`; a miss, counted, is `un errore`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitStaircaseMessages } from './lit-staircase.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-staircase.it', {
  oneRun: 'La scalinata: {answers}, {turns}, {misses}',
  answers: plural({
    one: '{n}\u00a0risposta',
    many: '{n}\u00a0di risposte',
    other: '{n}\u00a0risposte',
  }),
  misses: plural({
    one: '{n}\u00a0errore',
    many: '{n}\u00a0di errori',
    other: '{n}\u00a0errori',
  }),
  threeTracks: 'Le tre tracce: {readings}',
} satisfies Translation<LitStaircaseMessages>)
