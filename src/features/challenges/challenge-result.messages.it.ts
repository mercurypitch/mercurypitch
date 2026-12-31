// ============================================================
// A Legend's result, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// Legend and Founder are names, with no article. No percent stands behind an
// article either, which would change with its number (`il 70%`, `l’80%`).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ChallengeResultMessages } from './challenge-result.messages'

export const MESSAGES = registerCatalog('i18n:legend-result.it', {
  headline: select({
    'beat-founder': 'Hai superato Founder',
    completed: 'Melodia Legend superata',
    attempted: 'Sarà per la\u00a0prossima',
  }),
  line: select({
    // Others may stand higher still, so nobody is said to be first.
    'beat-founder':
      '{score}% su “{title}”. Ora Founder ha qualcuno da\u00a0inseguire.',
    completed:
      '{score}% su “{title}” (punteggio richiesto: {target}%). Questo tentativo è in\u00a0classifica.',
    attempted:
      'Il tuo punteggio è {score}%, quello richiesto è {target}%. Ogni tentativo ti fa\u00a0migliorare.',
  }),
} satisfies Translation<ChallengeResultMessages>)
