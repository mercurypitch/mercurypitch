// ============================================================
// The pseudo-language's row, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// Only the people testing a build read these. The Developer screen is in
// English in every language, so it keeps its name.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PseudoRowMessages } from './pseudo-row.messages'

export const MESSAGES = registerCatalog('i18n:pseudo-row.es', {
  name: 'Pseudoidioma',
  chosen: 'Se elige en la pantalla Developer',
} satisfies Translation<PseudoRowMessages>)
