// ============================================================
// The rods' words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A click that is off is `décalé`, `en avance` or `en retard`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitRodsMessages } from './lit-rods.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-rods.fr', {
  // ── Drawn ──
  oneIsOff: 'un des quatre derniers est décalé',
  howFar: select({ early: '{offset} en avance', late: '{offset} en retard' }),

  // ── The instrument's name, to a screen reader ──
  atRest:
    'Six tiges sur une grille\u00a0; une des quatre dernières est décalée',
  told: select({
    'third-early':
      'Six tiges sur une grille\u00a0: le troisième clic était en avance de {offset}',
    'third-late':
      'Six tiges sur une grille\u00a0: le troisième clic était en retard de {offset}',
    'fourth-early':
      'Six tiges sur une grille\u00a0: le quatrième clic était en avance de {offset}',
    'fourth-late':
      'Six tiges sur une grille\u00a0: le quatrième clic était en retard de {offset}',
    'fifth-early':
      'Six tiges sur une grille\u00a0: le cinquième clic était en avance de {offset}',
    'fifth-late':
      'Six tiges sur une grille\u00a0: le cinquième clic était en retard de {offset}',
    'sixth-early':
      'Six tiges sur une grille\u00a0: le sixième clic était en avance de {offset}',
    'sixth-late':
      'Six tiges sur une grille\u00a0: le sixième clic était en retard de {offset}',
  }),
} satisfies Translation<LitRodsMessages>)
