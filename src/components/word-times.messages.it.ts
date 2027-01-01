// ============================================================
// The switch for word times on the Karaoke stage, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WordTimesMessages } from './word-times.messages'

export const MESSAGES = registerCatalog('i18n:word-times.it', {
  followVocals: 'Il testo segue la voce originale',
} satisfies Translation<WordTimesMessages>)
