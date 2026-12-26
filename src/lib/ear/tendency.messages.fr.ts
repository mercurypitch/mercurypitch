// ============================================================
// The Pull's leanings, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The degrees are numbers in French: `7 tend vers 8`, `3 est stable`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarTendencyMessages } from './tendency.messages'

export const MESSAGES = registerCatalog('i18n:ear-tendency.fr', {
  leaning: '{degree}\u00a0tend vers\u00a0{home}',
  atRest: '{degree}\u00a0est stable',
  pair: '{a} contre {b}',
  pairShort: '{a} ou {b}',
} satisfies Translation<EarTendencyMessages>)
