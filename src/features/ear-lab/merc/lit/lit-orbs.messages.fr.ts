// ============================================================
// The lit orbs' words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
//
// An orb is a `lumière`, as every lamp the app lights.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitOrbsMessages } from './lit-orbs.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-orbs.fr', {
  // ── The instrument's name, to a screen reader ──
  atRest: plural({
    one: '{n} lumière, immobile',
    many: '{n} de lumières, une par accord, immobiles',
    other: '{n} lumières, une par accord, immobiles',
  }),
  sounding: plural({
    one: '{n} lumière\u00a0: tu entends l’accord {chord}',
    many: '{n} de lumières, une par accord\u00a0: tu entends l’accord {chord}',
    other: '{n} lumières, une par accord\u00a0: tu entends l’accord {chord}',
  }),
  told: plural({
    one: '{n} lumière, à la hauteur de sa fondamentale\u00a0: {progression}',
    many: '{n} de lumières, chacune à la hauteur de sa fondamentale\u00a0: {progression}',
    other:
      '{n} lumières, chacune à la hauteur de sa fondamentale\u00a0: {progression}',
  }),
} satisfies Translation<LitOrbsMessages>)
