// ============================================================
// The website's language row, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). A
// language's name stands in parentheses, as it is written: "Français".

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { BrowserLanguageMessages } from './browser-language.messages'

export const MESSAGES = registerCatalog('i18n:browser-language.fr', {
  match: 'Langue de ce navigateur ({language})',
} satisfies Translation<BrowserLanguageMessages>)
