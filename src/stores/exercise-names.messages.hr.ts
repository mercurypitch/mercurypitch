// ============================================================
// The rooms of Merc's nine exercises by name, in Croatian (hr-HR)
// ============================================================
//
// The names are the phone app's, word for word: the titles of the same rooms
// (screen-titles.messages.hr.ts, in the app), held to them by a test there.
// The glossary has them in docs/i18n/glossary-hr.md, section 3.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ExerciseNamesMessages } from './exercise-names.messages'

export const MESSAGES = registerCatalog('i18n:exercise-names.hr', {
  'long-note-lantern': 'Dugi ton',
  'echo-stars': 'Jeka',
  'warm-up-path': 'Upjevavanje',
  'lip-roll-bay': 'Vibracija usana',
  'ng-slides-bridge': 'Sirene ng',
  'home-note-lighthouse': 'Domaći ton',
  'first-note-stage': 'Prvi ton',
  'leap-cliffs': 'Skok',
  'harmony-lake': 'Dvoglasje',
} satisfies Translation<ExerciseNamesMessages>)
