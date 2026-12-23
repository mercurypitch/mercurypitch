// ============================================================
// Stack's discs of light, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitDiscsMessages } from './lit-discs.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-discs.de', {
  root: 'Grundton',
  semitones: 'Halbtöne',

  // ── The instrument's name, to a screen reader ──
  atRest: 'Ein Stapel Scheiben, unbewegt',
  sounding: 'Ein Stapel Scheiben, der Akkord klingt',
  told: plural({
    one: 'Ein Stapel aus {n} Scheibe: {chord}',
    other: 'Ein Stapel aus {n} Scheiben: {chord}',
  }),
} satisfies Translation<LitDiscsMessages>)
