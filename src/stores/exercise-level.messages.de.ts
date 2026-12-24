// ============================================================
// The exercise levels' names, in German (de-DE): Einstieg, Mittel, Profi
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md): the
// stage, and not the person, whose word would be a man's or a woman's. `Profi`
// is as short as a pill needs it, so the short form is the same word.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ExerciseLevelMessages } from './exercise-level.messages'

export const MESSAGES = registerCatalog('i18n:exercise-level.de', {
  learning: 'Einstieg',
  singer: 'Mittel',
  professional: 'Profi',
  professionalShort: 'Profi',
} satisfies Translation<ExerciseLevelMessages>)
