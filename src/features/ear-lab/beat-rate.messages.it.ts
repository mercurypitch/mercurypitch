// ============================================================
// How fast two tones beat, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// Both places that say a rate have just said `Battimenti`, so it leaves the
// noun out: `Battimenti · 5,6 al secondo`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { BeatRateMessages } from './beat-rate.messages'

export const MESSAGES = registerCatalog('i18n:ear-beat-rate.it', {
  second: plural({
    one: '{n}\u00a0al\u00a0secondo',
    many: '{n}\u00a0al\u00a0secondo',
    other: '{n}\u00a0al\u00a0secondo',
  }),
  every: 'uno ogni {seconds}\u00a0s',
  none: 'nessun battimento',
} satisfies Translation<BeatRateMessages>)
