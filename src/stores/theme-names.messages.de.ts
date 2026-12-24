// ============================================================
// The appearances, in German (de-DE): the name of each
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ThemeNamesMessages } from './theme-names.messages'

export const MESSAGES = registerCatalog(
  'i18n:theme-names.de',
  {
    dark: 'Dunkel',
    light: 'Hell',
    midnight: 'Mitternacht',
    forest: 'Wald',
    ocean: 'Ozean',
    cyberpunk: 'Cyberpunk',
    rose: 'Rose',
    amber: 'Bernstein',
    slate: 'Schiefer',
    timeOfDay: 'Nach Tageszeit',
  } satisfies Translation<ThemeNamesMessages>,
  { sameAsEnglish: ['cyberpunk', 'rose'] },
)
