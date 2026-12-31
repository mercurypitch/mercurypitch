// ============================================================
// The exercise levels' names, in Croatian (hr-HR): Osnovno, Srednje, Pro
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ExerciseLevelMessages } from './exercise-level.messages'

export const MESSAGES = registerCatalog(
  'i18n:exercise-level.hr',
  {
    learning: 'Osnovno',
    singer: 'Srednje',
    professional: 'Pro',
    professionalShort: 'Pro',
  } satisfies Translation<ExerciseLevelMessages>,
  { sameAsEnglish: ['professionalShort'] },
)
