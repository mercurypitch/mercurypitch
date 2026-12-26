// ============================================================
// The beam's words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The beam is a `balance` with two `plateaux`. A pan's name is short for the
// note it holds: `Première` is `première note`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitBeamMessages } from './lit-beam.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-beam.fr', {
  // ── The instrument's name, to a screen reader ──
  level: 'Une balance à deux plateaux, en équilibre',
  sounding: select({
    first: 'Une balance à deux plateaux\u00a0: tu entends la première note',
    second: 'Une balance à deux plateaux\u00a0: tu entends la seconde note',
  }),
  tipped: select({
    first:
      'Une balance qui penche vers la première note\u00a0: {leaning}\u00a0; {other}',
    second:
      'Une balance qui penche vers la seconde note\u00a0: {leaning}\u00a0; {other}',
  }),
  tippedAlone: select({
    first: 'Une balance qui penche vers la première note\u00a0: {leaning}',
    second: 'Une balance qui penche vers la seconde note\u00a0: {leaning}',
  }),

  // ── Under each pan ──
  pan: select({ first: 'Première', second: 'Seconde' }),
} satisfies Translation<LitBeamMessages>)
