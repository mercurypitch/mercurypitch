// ============================================================
// The exercise levels' names, in Italian (it-IT): Base, Normale, Pro
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ExerciseLevelMessages } from './exercise-level.messages'

export const MESSAGES = registerCatalog(
  'i18n:exercise-level.it',
  {
    learning: 'Base',
    singer: 'Normale',
    professional: 'Pro',
    professionalShort: 'Pro',
  } satisfies Translation<ExerciseLevelMessages>,
  { sameAsEnglish: ['professionalShort'] },
)
