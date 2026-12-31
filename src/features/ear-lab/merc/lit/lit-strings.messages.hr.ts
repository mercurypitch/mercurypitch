// ============================================================
// The two strings of Beat Hunt, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitStringsMessages } from './lit-strings.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-strings.hr', {
  // ── Drawn on the two panels ──
  pair: select({ first: 'Prvi par', second: 'Drugi par' }),
  beating: 'Treperi · {rate}',
  inTune: 'Čisto',

  // ── The instrument's name, to a screen reader ──
  atRest: 'Dvije svjetlosne žice, nepomične',
  sounding: select({
    first: 'Dvije svjetlosne žice: čuješ prvi par',
    second: 'Dvije svjetlosne žice: čuješ drugi par',
  }),
  told: select({
    first: 'Dvije svjetlosne žice: prvi par treperi {rate}',
    second: 'Dvije svjetlosne žice: drugi par treperi {rate}',
  }),
} satisfies Translation<LitStringsMessages>)
