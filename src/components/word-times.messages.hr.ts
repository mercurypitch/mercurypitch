// ============================================================
// The switch for word times on the Karaoke stage, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WordTimesMessages } from './word-times.messages'

export const MESSAGES = registerCatalog('i18n:word-times.hr', {
  followVocals: 'Riječi prate izvorni vokal',
} satisfies Translation<WordTimesMessages>)
