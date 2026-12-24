// ============================================================
// The Pull's leanings, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// The degrees are syllables in German, as in English: `Ti strebt zu Do′`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarTendencyMessages } from './tendency.messages'

export const MESSAGES = registerCatalog('i18n:ear-tendency.de', {
  leaning: '{degree} strebt zu {home}',
  atRest: '{degree} ist stabil',
  pair: '{a} gegen {b}',
  pairShort: '{a} gegen {b}',
} satisfies Translation<EarTendencyMessages>)
