// ============================================================
// A finished run's score, in Italian (it-IT): Piano and Guitar
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { RunScoreMessages } from './run-score.messages'

export const MESSAGES = registerCatalog('i18n:run-score.it', {
  name: 'Punteggio della sessione',
  complete: 'Sessione completata',
  // None of the five agrees with the player.
  grade: select({
    perfect: 'Perfetto!',
    excellent: 'Eccellente!',
    good: 'Bene!',
    okay: 'Niente male!',
    practice: 'Continua a esercitarti!',
  }),
  facts: plural({
    one: '{n}\u00a0nota · Combo max: ×{combo}',
    many: '{n}\u00a0di note · Combo max: ×{combo}',
    other: '{n}\u00a0note · Combo max: ×{combo}',
  }),
} satisfies Translation<RunScoreMessages>)
