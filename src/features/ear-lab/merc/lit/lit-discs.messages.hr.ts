// ============================================================
// The discs of Stack, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitDiscsMessages } from './lit-discs.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-discs.hr', {
  // For `temeljni ton`, which has no room beside the lowest disc.
  root: 'temeljni',
  semitones: 'polutonovi',

  // ── The instrument's name, to a screen reader ──
  atRest: 'Hrpa diskova, nepomična',
  sounding: 'Hrpa diskova: čuješ akord',
  told: plural({
    one: 'Hrpa od {n}\u00a0diska: {chord}',
    few: 'Hrpa od {n}\u00a0diska: {chord}',
    other: 'Hrpa od {n}\u00a0diskova: {chord}',
  }),
} satisfies Translation<LitDiscsMessages>)
