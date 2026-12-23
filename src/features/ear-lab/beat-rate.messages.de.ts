// ============================================================
// How fast two tones beat, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// Both places that say a rate have just said `Schwebungen`, so it leaves the
// noun out: `Schwebungen · 5,6 pro Sekunde`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { BeatRateMessages } from './beat-rate.messages'

export const MESSAGES = registerCatalog('i18n:ear-beat-rate.de', {
  second: plural({
    one: '{n} pro Sekunde',
    other: '{n} pro Sekunde',
  }),
  every: 'eine alle {seconds}\u00a0s',
  none: 'keine Schwebungen',
} satisfies Translation<BeatRateMessages>)
