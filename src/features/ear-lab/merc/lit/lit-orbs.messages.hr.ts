// ============================================================
// The chords' orbs, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitOrbsMessages } from './lit-orbs.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-orbs.hr', {
  // ── The instrument's name, to a screen reader ──
  atRest: plural({
    one: '{n}\u00a0svjetlo, po jedno za svaki akord, nepomično',
    few: '{n}\u00a0svjetla, po jedno za svaki akord, nepomična',
    other: '{n}\u00a0svjetala, po jedno za svaki akord, nepomična',
  }),
  sounding: plural({
    one: '{n}\u00a0svjetlo, po jedno za svaki akord: čuješ {chord}.\u00a0akord',
    few: '{n}\u00a0svjetla, po jedno za svaki akord: čuješ {chord}.\u00a0akord',
    other:
      '{n}\u00a0svjetala, po jedno za svaki akord: čuješ {chord}.\u00a0akord',
  }),
  told: plural({
    one: '{n}\u00a0svjetlo, svako na visini svog temeljnog tona: {progression}',
    few: '{n}\u00a0svjetla, svako na visini svog temeljnog tona: {progression}',
    other:
      '{n}\u00a0svjetala, svako na visini svog temeljnog tona: {progression}',
  }),
} satisfies Translation<LitOrbsMessages>)
