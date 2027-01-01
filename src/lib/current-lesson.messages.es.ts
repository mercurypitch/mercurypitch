// ============================================================
// What the free lessons are, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The course keeps its English name, in quotation marks.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CurrentLessonMessages } from './current-lesson.messages'

export const MESSAGES = registerCatalog('i18n:current-lesson.es', {
  about: '«Find Your Pitch»: lecciones gratis sobre las notas y el canto',
} satisfies Translation<CurrentLessonMessages>)
