// ============================================================
// How fast two tones beat, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Both places that say a rate have just said `Battements`, so it leaves the
// noun out: `Battements · 5,6 par seconde`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { BeatRateMessages } from './beat-rate.messages'

export const MESSAGES = registerCatalog('i18n:ear-beat-rate.fr', {
  second: plural({
    one: '{n}\u00a0par\u00a0seconde',
    many: '{n}\u00a0par\u00a0seconde',
    other: '{n}\u00a0par\u00a0seconde',
  }),
  every: 'un toutes les {seconds}\u00a0s',
  none: 'aucun battement',
} satisfies Translation<BeatRateMessages>)
