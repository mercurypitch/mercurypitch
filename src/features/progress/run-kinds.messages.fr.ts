// ============================================================
// Run kinds, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { RunKindMessages } from './run-kinds.messages'

export const MESSAGES = registerCatalog('i18n:run-kinds.fr', {
  // `Chant libre` has eleven characters, and the pill nine.
  pill: select({
    practice: 'Chant',
    exercise: 'Exercice',
    challenge: 'Défi',
    weekly: 'Legend',
  }),

  run: select({
    practice: 'Chant libre',
    exercise: 'Exercice',
    challenge: 'Défi',
    weekly: 'Tentative Legend',
  }),

  group: select({
    practice: 'Chant',
    exercise: 'Exercices',
    challenge: 'Défis',
    weekly: 'Tentative Legend',
  }),

  blurb: select({
    practice:
      'Du chant libre sur une mélodie que tu as choisie. Le score est pour toi, jamais pour un classement\u00a0: la difficulté, c’est toi qui l’as\u00a0choisie.',
    exercise:
      'Un exercice de la bibliothèque. Son contenu est fixe, donc tes séances peuvent se comparer entre elles au fil du\u00a0temps.',
    challenge:
      'Une consigne et un objectif fixes. Tout le monde chante la même chose, donc il y a un\u00a0classement.',
    weekly:
      'Une mélodie Legend, la même pour tout le monde. Il y a un classement, remis à zéro à chaque nouvelle\u00a0mélodie.',
  }),
} satisfies Translation<RunKindMessages>)
