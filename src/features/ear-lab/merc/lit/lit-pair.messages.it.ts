// ============================================================
// The lit pair's words, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The name says the strings (`la corda`), the mark the tone (`il suono`), as
// the quiz's question does.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitPairMessages } from './lit-pair.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-pair.it', {
  atRest: 'Due corde sotto una lente',
  sounding: select({
    first: 'Due corde sotto una lente: senti la prima',
    second: 'Due corde sotto una lente: senti la seconda',
  }),
  answer: select({
    first: 'Due corde sotto una lente: la prima è più acuta',
    second: 'Due corde sotto una lente: la seconda è più acuta',
  }),
  higher: 'più acuto',
} satisfies Translation<LitPairMessages>)
