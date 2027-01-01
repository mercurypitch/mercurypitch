// ============================================================
// What the free lessons are, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The course keeps its English name, in quotation marks.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CurrentLessonMessages } from './current-lesson.messages'

export const MESSAGES = registerCatalog('i18n:current-lesson.fr', {
  about:
    '«\u00a0Find Your Pitch\u00a0»\u00a0: leçons gratuites sur les notes et le chant',
} satisfies Translation<CurrentLessonMessages>)
