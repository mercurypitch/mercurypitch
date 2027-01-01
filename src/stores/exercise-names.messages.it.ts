// ============================================================
// The rooms of Merc's nine exercises by name, in Italian (it-IT)
// ============================================================
//
// The names are the phone app's, word for word: the titles of the same rooms
// (screen-titles.messages.it.ts, in the app), held to them by a test there.
// The glossary has them in docs/i18n/glossary-it.md, section 3.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ExerciseNamesMessages } from './exercise-names.messages'

export const MESSAGES = registerCatalog('i18n:exercise-names.it', {
  'long-note-lantern': 'Nota tenuta',
  'echo-stars': 'Eco',
  'warm-up-path': 'Riscaldamento',
  'lip-roll-bay': 'Trillo di labbra',
  'ng-slides-bridge': 'Sirene ng',
  'home-note-lighthouse': 'Nota di casa',
  'first-note-stage': 'Prima nota',
  'leap-cliffs': 'Salto',
  'harmony-lake': 'Armonia',
} satisfies Translation<ExerciseNamesMessages>)
