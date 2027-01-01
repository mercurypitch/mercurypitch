// ============================================================
// What the free lessons are, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The course keeps its English name, in quotation marks.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CurrentLessonMessages } from './current-lesson.messages'

export const MESSAGES = registerCatalog('i18n:current-lesson.hr', {
  about: '„Find Your Pitch”: besplatne lekcije o notama i pjevanju',
} satisfies Translation<CurrentLessonMessages>)
