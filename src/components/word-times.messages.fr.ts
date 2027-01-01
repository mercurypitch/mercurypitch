// ============================================================
// The switch for word times on the Karaoke stage, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WordTimesMessages } from './word-times.messages'

export const MESSAGES = registerCatalog('i18n:word-times.fr', {
  followVocals: 'Les mots suivent la voix d’origine',
} satisfies Translation<WordTimesMessages>)
