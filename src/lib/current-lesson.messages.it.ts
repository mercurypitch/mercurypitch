// ============================================================
// What the free lessons are, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The course keeps its English name, in quotation marks.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CurrentLessonMessages } from './current-lesson.messages'

export const MESSAGES = registerCatalog('i18n:current-lesson.it', {
  about: '“Find Your Pitch”: lezioni gratuite sulle note e sul canto',
} satisfies Translation<CurrentLessonMessages>)
