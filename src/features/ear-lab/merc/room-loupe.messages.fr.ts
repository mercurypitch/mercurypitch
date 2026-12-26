// ============================================================
// The loupe, Hairline's instrument, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { RoomLoupeMessages } from './room-loupe.messages'

export const MESSAGES = registerCatalog('i18n:ear-room-loupe.fr', {
  higher: select({
    first: 'Le premier, plus aigu',
    second: 'Le second, plus aigu',
  }),

  // ── The instrument's name, to a screen reader ──
  apart:
    'Une échelle verticale sous une loupe\u00a0: deux traits fins, à {gap} d’écart',
  firstHigher: plural({
    one: 'Une échelle verticale sous une loupe\u00a0: deux traits fins, à {gap} d’écart, grossis {n} fois\u00a0; le premier son est plus aigu',
    many: 'Une échelle verticale sous une loupe\u00a0: deux traits fins, à {gap} d’écart, grossis {n} de fois\u00a0; le premier son est plus aigu',
    other:
      'Une échelle verticale sous une loupe\u00a0: deux traits fins, à {gap} d’écart, grossis {n} fois\u00a0; le premier son est plus aigu',
  }),
  secondHigher: plural({
    one: 'Une échelle verticale sous une loupe\u00a0: deux traits fins, à {gap} d’écart, grossis {n} fois\u00a0; le second son est plus aigu',
    many: 'Une échelle verticale sous une loupe\u00a0: deux traits fins, à {gap} d’écart, grossis {n} de fois\u00a0; le second son est plus aigu',
    other:
      'Une échelle verticale sous une loupe\u00a0: deux traits fins, à {gap} d’écart, grossis {n} fois\u00a0; le second son est plus aigu',
  }),
} satisfies Translation<RoomLoupeMessages>)
