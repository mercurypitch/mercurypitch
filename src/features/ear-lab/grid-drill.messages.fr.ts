// ============================================================
// The Grid's words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A click is `décalé`, comes `en avance` or `en retard`, and by how much is its
// `décalage`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GridDrillMessages } from './grid-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-grid-drill.fr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · millisecondes',
  description:
    'Six clics sur une grille parfaitement régulière. Un des quatre derniers arrive un peu en avance ou en retard. Dis lequel. Le décalage se réduit jusqu’au plus petit que ton oreille remarque encore, en millisecondes. Ici, tu écoutes sans jamais taper\u00a0: l’aller-retour du son dans ton appareil n’entre donc pas dans ce nombre.',

  // ── Before the first question ──
  prompt:
    'Six clics sur une grille régulière. Un des quatre derniers est en avance ou en\u00a0retard.',

  // ── The answer is due ──
  question:
    'Quel clic était décalé\u00a0: le troisième, le quatrième, le cinquième ou le\u00a0sixième\u00a0?',
  padsName: 'Quel clic était décalé\u00a0?',
  // The number over the rod: `Sixième` is wider than a pad.
  pad: select({ third: '3e', fourth: '4e', fifth: '5e', sixth: '6e' }),

  // ── The staircase's level ──
  caption: 'Décalage',

  // ── The verdict, said over the stage ──
  right: select({
    'third-early': 'Oui. Le troisième, en avance de {offset}.',
    'third-late': 'Oui. Le troisième, en retard de {offset}.',
    'fourth-early': 'Oui. Le quatrième, en avance de {offset}.',
    'fourth-late': 'Oui. Le quatrième, en retard de {offset}.',
    'fifth-early': 'Oui. Le cinquième, en avance de {offset}.',
    'fifth-late': 'Oui. Le cinquième, en retard de {offset}.',
    'sixth-early': 'Oui. Le sixième, en avance de {offset}.',
    'sixth-late': 'Oui. Le sixième, en retard de {offset}.',
  }),
  wrong: select({
    'third-early':
      'C’était le troisième, en avance de {offset}. Le décalage\u00a0augmente.',
    'third-late':
      'C’était le troisième, en retard de {offset}. Le décalage\u00a0augmente.',
    'fourth-early':
      'C’était le quatrième, en avance de {offset}. Le décalage\u00a0augmente.',
    'fourth-late':
      'C’était le quatrième, en retard de {offset}. Le décalage\u00a0augmente.',
    'fifth-early':
      'C’était le cinquième, en avance de {offset}. Le décalage\u00a0augmente.',
    'fifth-late':
      'C’était le cinquième, en retard de {offset}. Le décalage\u00a0augmente.',
    'sixth-early':
      'C’était le sixième, en avance de {offset}. Le décalage\u00a0augmente.',
    'sixth-late':
      'C’était le sixième, en retard de {offset}. Le décalage\u00a0augmente.',
  }),

  // ── Under the pads that begin a run ──
  clickNow:
    'Clic\u00a0: {voice}, à {volume} (à changer dans les réglages du décor)',
} satisfies Translation<GridDrillMessages>)
