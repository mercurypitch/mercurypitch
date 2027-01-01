// ============================================================
// The rooms of Merc's nine exercises by name, in French (fr-FR)
// ============================================================
//
// The names are the phone app's, word for word: the titles of the same rooms
// (screen-titles.messages.fr.ts, in the app), held to them by a test there.
// The glossary has them in docs/i18n/glossary-fr.md, section 3.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ExerciseNamesMessages } from './exercise-names.messages'

export const MESSAGES = registerCatalog('i18n:exercise-names.fr', {
  'long-note-lantern': 'Note tenue',
  'echo-stars': 'Écho',
  'warm-up-path': 'Échauffement',
  'lip-roll-bay': 'Trille de lèvres',
  'ng-slides-bridge': 'Sirènes ng',
  'home-note-lighthouse': 'Note maison',
  'first-note-stage': 'Première note',
  'leap-cliffs': 'Saut',
  'harmony-lake': 'Harmonie',
} satisfies Translation<ExerciseNamesMessages>)
