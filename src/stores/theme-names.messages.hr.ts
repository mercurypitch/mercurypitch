// ============================================================
// The names of the app's sets of colors, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ThemeNamesMessages } from './theme-names.messages'

export const MESSAGES = registerCatalog(
  'i18n:theme-names.hr',
  {
    dark: 'Tamno',
    light: 'Svijetlo',
    midnight: 'Ponoć',
    forest: 'Šuma',
    ocean: 'Ocean',
    cyberpunk: 'Cyberpunk',
    rose: 'Ruža',
    amber: 'Jantar',
    slate: 'Škriljevac',
    timeOfDay: 'Prema dobu dana',
  } satisfies Translation<ThemeNamesMessages>,
  { sameAsEnglish: ['ocean', 'cyberpunk'] },
)
