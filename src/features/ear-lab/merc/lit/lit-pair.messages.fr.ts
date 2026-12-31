// ============================================================
// The lit pair's words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Drawn, the mark is said of the tone (`le son`), as the quiz's question is.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitPairMessages } from './lit-pair.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-pair.fr', {
  // ── The drawing's name, to a screen reader ──
  atRest: 'Deux cordes sous une loupe',
  sounding: select({
    first: 'Deux cordes sous une loupe\u00a0: tu entends la première',
    second: 'Deux cordes sous une loupe\u00a0: tu entends la seconde',
  }),
  answer: select({
    first: 'Deux cordes sous une loupe\u00a0: la première est plus aiguë',
    second: 'Deux cordes sous une loupe\u00a0: la seconde est plus aiguë',
  }),

  // ── Drawn ──
  higher: 'plus aigu',
} satisfies Translation<LitPairMessages>)
