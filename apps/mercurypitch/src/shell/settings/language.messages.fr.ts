// ============================================================
// The Language screen, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). A
// language's name stands in parentheses, as it is written: "Français".

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LanguageMessages } from './language.messages'

export const MESSAGES = registerCatalog('i18n:language.fr', {
  title: 'Langue (Language)',
  matchPhone: 'Langue de ce téléphone ({language})',
  matchIPad: 'Langue de cet iPad ({language})',
  matchTablet: 'Langue de cette tablette ({language})',
  inProgress: 'Traduction en cours. Certaines pages sont encore en anglais.',
} satisfies Translation<LanguageMessages>)
