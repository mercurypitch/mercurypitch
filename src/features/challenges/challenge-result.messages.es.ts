// ============================================================
// A Legend's result, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// Founder is a name, with no article and no gender.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ChallengeResultMessages } from './challenge-result.messages'

export const MESSAGES = registerCatalog('i18n:legend-result.es', {
  headline: select({
    'beat-founder': 'Has superado a Founder',
    completed: 'Legend completada',
    attempted: 'Esta vez no',
  }),
  line: select({
    'beat-founder':
      '{score}\u00a0% en «{title}». Ahora Founder tiene a quien alcanzar.',
    completed:
      '{score}\u00a0% en «{title}» (Legend te pedía un {target}\u00a0%). Ese intento ya está en la clasificación.',
    attempted:
      'Has llegado al {score}\u00a0%. Legend te pide un {target}\u00a0%. Cada intento te prepara para subir.',
  }),
} satisfies Translation<ChallengeResultMessages>)
