// ============================================================
// The lit discs' words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
//
// The lowest disc has room for nine letters: the root is `fond.`, for
// `fondamentale`, beside figures such as `♭3` and `5`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitDiscsMessages } from './lit-discs.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-discs.fr', {
  root: 'fond.',
  semitones: 'demi-tons',

  // ── The instrument's name, to a screen reader ──
  atRest: 'Une pile de disques, immobile',
  sounding: 'Une pile de disques\u00a0: tu entends l’accord',
  told: plural({
    one: 'Une pile de {n} disque\u00a0: {chord}',
    many: 'Une pile de {n} de disques\u00a0: {chord}',
    other: 'Une pile de {n} disques\u00a0: {chord}',
  }),
} satisfies Translation<LitDiscsMessages>)
