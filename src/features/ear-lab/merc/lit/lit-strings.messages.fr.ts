// ============================================================
// The two strings' words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitStringsMessages } from './lit-strings.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-strings.fr', {
  // ── Drawn on the two panels ──
  pair: select({ first: 'Paire 1', second: 'Paire 2' }),
  // The rate after it counts them: `5,6 par seconde`, `un toutes les 1,4 s`.
  beating: 'Battements · {rate}',
  inTune: 'Juste',

  // ── The instrument's name, to a screen reader ──
  atRest: 'Deux cordes de lumière, immobiles',
  sounding: select({
    first: 'Deux cordes de lumière\u00a0: tu entends la première paire',
    second: 'Deux cordes de lumière\u00a0: tu entends la seconde paire',
  }),
  told: select({
    first:
      'Deux cordes de lumière\u00a0: la première paire avait des battements, {rate}',
    second:
      'Deux cordes de lumière\u00a0: la seconde paire avait des battements, {rate}',
  }),
} satisfies Translation<LitStringsMessages>)
