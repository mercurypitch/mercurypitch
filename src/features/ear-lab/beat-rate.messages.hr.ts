// ============================================================
// How fast two tones beat, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// Each follows the word itself, `treperi`, in both places, so none of them
// says it again.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { BeatRateMessages } from './beat-rate.messages'

export const MESSAGES = registerCatalog('i18n:ear-beat-rate.hr', {
  second: plural({
    one: '{n}×\u00a0u\u00a0sekundi',
    few: '{n}×\u00a0u\u00a0sekundi',
    other: '{n}×\u00a0u\u00a0sekundi',
  }),
  every: 'jednom u\u00a0{seconds}\u00a0s',
  none: 'bez treperenja',
} satisfies Translation<BeatRateMessages>)
