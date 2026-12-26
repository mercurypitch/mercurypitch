// ============================================================
// The names of the app's colors, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// `Scuro` and `Chiaro` are the phone's own two words.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ThemeNamesMessages } from './theme-names.messages'

export const MESSAGES = registerCatalog(
  'i18n:theme-names.it',
  {
    dark: 'Scuro',
    light: 'Chiaro',
    midnight: 'Mezzanotte',
    forest: 'Foresta',
    ocean: 'Oceano',
    cyberpunk: 'Cyberpunk',
    rose: 'Rosa',
    amber: 'Ambra',
    slate: 'Ardesia',
    timeOfDay: 'In base all’ora',
  } satisfies Translation<ThemeNamesMessages>,
  { sameAsEnglish: ['cyberpunk'] },
)
