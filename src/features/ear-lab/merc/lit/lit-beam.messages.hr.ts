// ============================================================
// The balance of The Pull, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitBeamMessages } from './lit-beam.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-beam.hr', {
  // ── The instrument's name, to a screen reader ──
  level: 'Vaga s dvije zdjelice, u ravnoteži',
  sounding: select({
    first: 'Vaga s dvije zdjelice: čuješ prvi ton',
    second: 'Vaga s dvije zdjelice: čuješ drugi ton',
  }),
  tipped: select({
    first: 'Vaga nagnuta prema prvom tonu: {leaning}; {other}',
    second: 'Vaga nagnuta prema drugom tonu: {leaning}; {other}',
  }),
  tippedAlone: select({
    first: 'Vaga nagnuta prema prvom tonu: {leaning}',
    second: 'Vaga nagnuta prema drugom tonu: {leaning}',
  }),

  // ── Under each pan ──
  pan: select({ first: 'Prvi', second: 'Drugi' }),
} satisfies Translation<LitBeamMessages>)
