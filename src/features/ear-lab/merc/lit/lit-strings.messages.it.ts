// ============================================================
// The two strings' words, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The rate counts the noun before it: `Battimenti · 5,6 al secondo`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitStringsMessages } from './lit-strings.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-strings.it', {
  // ── Drawn on the two panels ──
  pair: select({ first: 'Coppia\u00a01', second: 'Coppia\u00a02' }),
  beating: 'Battimenti · {rate}',
  inTune: 'Intonata',

  // ── The instrument's name, to a screen reader ──
  atRest: 'Due corde di luce, ferme',
  sounding: select({
    first: 'Due corde di luce: senti la prima coppia',
    second: 'Due corde di luce: senti la seconda coppia',
  }),
  told: select({
    first: 'Due corde di luce: la prima coppia aveva battimenti, {rate}',
    second: 'Due corde di luce: la seconda coppia aveva battimenti, {rate}',
  }),
} satisfies Translation<LitStringsMessages>)
