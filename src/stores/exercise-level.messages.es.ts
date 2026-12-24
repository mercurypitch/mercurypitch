// ============================================================
// The exercises' levels, in Spanish (es-ES)
// ============================================================
//
// Each has one form for every singer (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ExerciseLevelMessages } from './exercise-level.messages'

export const MESSAGES = registerCatalog(
  'i18n:exercise-level.es',
  {
    learning: 'Aprendiz',
    singer: 'Cantante',
    professional: 'Profesional',
    professionalShort: 'Pro',
  } satisfies Translation<ExerciseLevelMessages>,
  { sameAsEnglish: ['professionalShort'] },
)
