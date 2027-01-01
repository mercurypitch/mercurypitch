// ============================================================
// The rooms of Merc's nine exercises by name, in Spanish (es-ES)
// ============================================================
//
// The names are the phone app's, word for word: the titles of the same rooms
// (screen-titles.messages.es.ts, in the app), held to them by a test there.
// The glossary has them in docs/i18n/glossary-es.md, section 3.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ExerciseNamesMessages } from './exercise-names.messages'

export const MESSAGES = registerCatalog('i18n:exercise-names.es', {
  'long-note-lantern': 'Nota larga',
  'echo-stars': 'Eco',
  'warm-up-path': 'Calentamiento',
  'lip-roll-bay': 'Trino labial',
  'ng-slides-bridge': 'Sirenas ng',
  'home-note-lighthouse': 'Nota casa',
  'first-note-stage': 'Primera nota',
  'leap-cliffs': 'Salto',
  'harmony-lake': 'Armonía',
} satisfies Translation<ExerciseNamesMessages>)
