// ============================================================
// The switch for word times on the Karaoke stage, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WordTimesMessages } from './word-times.messages'

export const MESSAGES = registerCatalog('i18n:word-times.de', {
  followVocals: 'Die Wörter folgen dem Gesang',
} satisfies Translation<WordTimesMessages>)
