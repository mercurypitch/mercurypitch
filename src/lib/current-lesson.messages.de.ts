// ============================================================
// What the free lessons are, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// The course keeps its English name, in quotation marks.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CurrentLessonMessages } from './current-lesson.messages'

export const MESSAGES = registerCatalog('i18n:current-lesson.de', {
  about: '„Find Your Pitch“: kostenlose Lektionen über Töne und das Singen',
} satisfies Translation<CurrentLessonMessages>)
