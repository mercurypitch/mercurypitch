// ============================================================
// The website's language row, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). A
// language's name stands in parentheses, as it is written: "Italiano".

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { BrowserLanguageMessages } from './browser-language.messages'

export const MESSAGES = registerCatalog('i18n:browser-language.it', {
  match: 'Come questo browser ({language})',
} satisfies Translation<BrowserLanguageMessages>)
