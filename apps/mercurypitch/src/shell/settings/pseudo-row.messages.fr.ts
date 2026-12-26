// ============================================================
// The pseudo-language's row, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Only the people testing a build read these. The Developer screen is in
// English in every language, so it keeps its name.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PseudoRowMessages } from './pseudo-row.messages'

export const MESSAGES = registerCatalog('i18n:pseudo-row.fr', {
  name: 'Pseudo-langue',
  chosen: 'Choisie sur l’écran Developer',
} satisfies Translation<PseudoRowMessages>)
