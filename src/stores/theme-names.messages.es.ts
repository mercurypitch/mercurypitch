// ============================================================
// The appearances, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ThemeNamesMessages } from './theme-names.messages'

export const MESSAGES = registerCatalog(
  'i18n:theme-names.es',
  {
    dark: 'Oscuro',
    light: 'Claro',
    midnight: 'Medianoche',
    forest: 'Bosque',
    ocean: 'Océano',
    cyberpunk: 'Cyberpunk',
    rose: 'Rosa',
    amber: 'Ámbar',
    slate: 'Pizarra',
    timeOfDay: 'Según la hora',
  } satisfies Translation<ThemeNamesMessages>,
  { sameAsEnglish: ['cyberpunk'] },
)
