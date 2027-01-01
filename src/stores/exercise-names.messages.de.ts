// ============================================================
// The rooms of Merc's nine exercises by name, in German (de-DE)
// ============================================================
//
// The names are the phone app's, word for word: the titles of the same rooms
// (screen-titles.messages.de.ts, in the app), held to them by a test there.
// The glossary has them in docs/i18n/glossary-de.md, section 3.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ExerciseNamesMessages } from './exercise-names.messages'

export const MESSAGES = registerCatalog(
  'i18n:exercise-names.de',
  {
    'long-note-lantern': 'Langer Ton',
    'echo-stars': 'Echo',
    'warm-up-path': 'Einsingen',
    'lip-roll-bay': 'Lippentriller',
    'ng-slides-bridge': 'Ng-Sirenen',
    'home-note-lighthouse': 'Zuhause-Ton',
    'first-note-stage': 'Erster Ton',
    'leap-cliffs': 'Sprung',
    'harmony-lake': 'Harmonie',
  } satisfies Translation<ExerciseNamesMessages>,
  { sameAsEnglish: ['echo-stars'] },
)
