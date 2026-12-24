// ============================================================
// A Legend's result, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// Founder is a name, with no article and no gender.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ChallengeResultMessages } from './challenge-result.messages'

export const MESSAGES = registerCatalog('i18n:legend-result.de', {
  headline: select({
    'beat-founder': 'Du hast Founder übertroffen',
    completed: 'Legend geschafft',
    attempted: 'Diesmal nicht',
  }),
  line: select({
    'beat-founder':
      '{score}\u00a0% bei „{title}“. Den Gipfel hat Founder jetzt nicht mehr für sich allein.',
    completed:
      '{score}\u00a0% bei „{title}“ (verlangt waren {target}\u00a0%). Der Versuch steht auf der Bestenliste.',
    attempted:
      'Du hast {score}\u00a0% erreicht. Legend verlangt {target}\u00a0%. Jeder Versuch ist Übung für den Weg nach oben.',
  }),
} satisfies Translation<ChallengeResultMessages>)
