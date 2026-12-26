// ============================================================
// The exercise levels' names, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ExerciseLevelMessages } from './exercise-level.messages'

export const MESSAGES = registerCatalog(
  'i18n:exercise-level.fr',
  {
    learning: 'Initiation',
    singer: 'Normal',
    professional: 'Pro',
    professionalShort: 'Pro',
  } satisfies Translation<ExerciseLevelMessages>,
  { sameAsEnglish: ['professionalShort'] },
)
