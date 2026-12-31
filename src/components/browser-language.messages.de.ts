// ============================================================
// The website's language row, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { BrowserLanguageMessages } from './browser-language.messages'

export const MESSAGES = registerCatalog('i18n:browser-language.de', {
  match: 'Wie in diesem Browser ({language})',
} satisfies Translation<BrowserLanguageMessages>)
