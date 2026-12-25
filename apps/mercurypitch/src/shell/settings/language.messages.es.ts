// ============================================================
// The Language screen, in Spanish (es-ES)
// ============================================================
//
// `el` in the first choice is `el idioma`, the screen's title.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LanguageMessages } from './language.messages'

export const MESSAGES = registerCatalog('i18n:language.es', {
  title: 'Idioma (Language)',
  matchPhone: 'Usar el de este teléfono ({language})',
  matchIPad: 'Usar el de este iPad ({language})',
  matchTablet: 'Usar el de esta tableta ({language})',
  inProgress: 'Traducción en curso. Algunas pantallas siguen en inglés.',
} satisfies Translation<LanguageMessages>)
