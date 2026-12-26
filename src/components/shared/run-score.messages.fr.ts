// ============================================================
// A finished run's score, in French (fr-FR): Piano and Guitar
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { RunScoreMessages } from './run-score.messages'

export const MESSAGES = registerCatalog('i18n:run-score.fr', {
  name: 'Score de la séance',
  complete: 'Séance terminée',
  grade: select({
    perfect: 'Parfait\u00a0!',
    excellent: 'Excellent\u00a0!',
    good: 'Bien\u00a0!',
    okay: 'Pas mal\u00a0!',
    practice: 'Continue\u00a0!',
  }),
  facts: plural({
    one: '{n}\u00a0note · Combo max\u00a0: ×{combo}',
    many: '{n} de notes · Combo max\u00a0: ×{combo}',
    other: '{n}\u00a0notes · Combo max\u00a0: ×{combo}',
  }),
} satisfies Translation<RunScoreMessages>)
