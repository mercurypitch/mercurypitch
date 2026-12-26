// ============================================================
// How large the lyrics are, in French (fr-FR): three sizes
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Each is said of `la taille`, so it is feminine.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LyricsSizeMessages } from './lyrics-size.messages'

export const MESSAGES = registerCatalog('i18n:lyrics-size.fr', {
  name: select({ smaller: 'Petite', current: 'Moyenne', bigger: 'Grande' }),
} satisfies Translation<LyricsSizeMessages>)
