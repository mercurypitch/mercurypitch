// ============================================================
// A finished run's score, in Croatian (hr-HR): Piano and Guitar
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). The
// grades speak of the run, so none of them agrees with the player.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { RunScoreMessages } from './run-score.messages'

export const MESSAGES = registerCatalog('i18n:run-score.hr', {
  name: 'Rezultat kruga',
  complete: 'Dovršeno',
  grade: select({
    perfect: 'Savršeno!',
    excellent: 'Izvrsno!',
    good: 'Dobro!',
    okay: 'Nije loše!',
    practice: 'Vježbaj dalje!',
  }),
  facts: plural({
    one: '{n}\u00a0nota · Najveći combo: ×{combo}',
    few: '{n}\u00a0note · Najveći combo: ×{combo}',
    other: '{n}\u00a0nota · Najveći combo: ×{combo}',
  }),
} satisfies Translation<RunScoreMessages>)
