// ============================================================
// The rods' words, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// A click that is off is `fuori tempo`, `in anticipo` or `in ritardo`; its rod
// is `fuori posto`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitRodsMessages } from './lit-rods.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-rods.it', {
  // ── Drawn ──
  oneIsOff: 'gli ultimi quattro: uno fuori tempo',
  howFar: select({
    early: '{offset} in anticipo',
    late: '{offset} in ritardo',
  }),

  // ── The instrument's name, to a screen reader ──
  atRest: 'Sei aste su una griglia; una delle ultime quattro è fuori posto',
  told: select({
    'third-early':
      'Sei aste su una griglia: il terzo clic era in anticipo di {offset}',
    'third-late':
      'Sei aste su una griglia: il terzo clic era in ritardo di {offset}',
    'fourth-early':
      'Sei aste su una griglia: il quarto clic era in anticipo di {offset}',
    'fourth-late':
      'Sei aste su una griglia: il quarto clic era in ritardo di {offset}',
    'fifth-early':
      'Sei aste su una griglia: il quinto clic era in anticipo di {offset}',
    'fifth-late':
      'Sei aste su una griglia: il quinto clic era in ritardo di {offset}',
    'sixth-early':
      'Sei aste su una griglia: il sesto clic era in anticipo di {offset}',
    'sixth-late':
      'Sei aste su una griglia: il sesto clic era in ritardo di {offset}',
  }),
} satisfies Translation<LitRodsMessages>)
