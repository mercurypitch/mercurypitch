// ============================================================
// The Pull's leanings, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// A degree is its number alone, and no article stands before it: `7 tende a 8`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarTendencyMessages } from './tendency.messages'

export const MESSAGES = registerCatalog('i18n:ear-tendency.it', {
  leaning: '{degree}\u00a0tende a\u00a0{home}',
  atRest: '{degree}\u00a0è stabile',
  pair: '{a} e {b}',
  pairShort: '{a} o {b}',
} satisfies Translation<EarTendencyMessages>)
