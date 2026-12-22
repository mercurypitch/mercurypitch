// ============================================================
// How fast two tones beat, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { BeatRateMessages } from './beat-rate.messages'

export const MESSAGES = registerCatalog('i18n:ear-beat-rate.es', {
  second: plural({
    one: '{n} batimiento por segundo',
    many: '{n} de batimientos por segundo',
    other: '{n} batimientos por segundo',
  }),
  every: 'un batimiento cada {seconds}\u00a0s',
  none: 'sin batimientos',
} satisfies Translation<BeatRateMessages>)
