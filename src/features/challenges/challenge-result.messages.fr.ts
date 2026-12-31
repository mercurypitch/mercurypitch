// ============================================================
// A Legend's result, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Legend and Founder are names, with no article.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ChallengeResultMessages } from './challenge-result.messages'

export const MESSAGES = registerCatalog('i18n:legend-result.fr', {
  headline: select({
    'beat-founder': 'Tu as dépassé Founder',
    completed: 'Mélodie Legend réussie',
    attempted: 'Pas cette\u00a0fois',
  }),
  line: select({
    // Others may stand higher still, so nobody is said to be first.
    'beat-founder':
      '{score}\u00a0% sur «\u00a0{title}\u00a0». Maintenant, Founder a quelqu’un à\u00a0rattraper.',
    completed:
      '{score}\u00a0% sur «\u00a0{title}\u00a0» (Legend demandait {target}\u00a0%). Cette tentative est au\u00a0classement.',
    attempted:
      'Tu as atteint {score}\u00a0%. Legend demande {target}\u00a0%. Chaque tentative te fait\u00a0progresser.',
  }),
} satisfies Translation<ChallengeResultMessages>)
