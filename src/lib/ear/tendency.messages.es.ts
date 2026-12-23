// ============================================================
// The Pull's leanings, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The degrees are numbers in Spanish: `7 tira hacia 8`, `3 en reposo`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarTendencyMessages } from './tendency.messages'

export const MESSAGES = registerCatalog('i18n:ear-tendency.es', {
  leaning: '{degree} tira hacia {home}',
  atRest: '{degree} en reposo',
  pair: '{a} frente a {b}',
  pairShort: '{a} o {b}',
} satisfies Translation<EarTendencyMessages>)
