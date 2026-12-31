// ============================================================
// The free taste, in Croatian (hr-HR): a room's free runs, on its card
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { FreeTasteMessages } from './free-taste.cloud.messages'

export const MESSAGES = registerCatalog('i18n:free-taste-cloud.hr', {
  runs: plural({
    one: '{n}\u00a0besplatan krug',
    few: '{n}\u00a0besplatna kruga',
    other: '{n}\u00a0besplatnih krugova',
  }),
  // The chip counts down with the noun alone, 3, 2, 1, 0:
  // `Još {n} besplatnih krugova` is over its 23 characters.
  runsLeft: plural({
    one: '{n}\u00a0besplatan krug',
    few: '{n}\u00a0besplatna kruga',
    other: '{n}\u00a0besplatnih krugova',
  }),
  runsUsed: '0\u00a0besplatnih krugova',

  // The Warm-up's card.
  warmUp: 'Tvoje besplatno upjevavanje',
  warmUpUsed: 'Besplatno upjevavanje je iskorišteno',
} satisfies Translation<FreeTasteMessages>)
