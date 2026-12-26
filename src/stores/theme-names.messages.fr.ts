// ============================================================
// The names of the app's colors, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// `Sombre` and `Clair` are the phone's own two words.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ThemeNamesMessages } from './theme-names.messages'

export const MESSAGES = registerCatalog(
  'i18n:theme-names.fr',
  {
    dark: 'Sombre',
    light: 'Clair',
    midnight: 'Minuit',
    forest: 'Forêt',
    ocean: 'Océan',
    cyberpunk: 'Cyberpunk',
    rose: 'Rose',
    amber: 'Ambre',
    slate: 'Ardoise',
    timeOfDay: 'Selon l’heure',
  } satisfies Translation<ThemeNamesMessages>,
  { sameAsEnglish: ['cyberpunk', 'rose'] },
)
