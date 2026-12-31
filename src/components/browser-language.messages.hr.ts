// ============================================================
// The website's language row, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { BrowserLanguageMessages } from './browser-language.messages'

export const MESSAGES = registerCatalog('i18n:browser-language.hr', {
  match: 'Kao u pregledniku ({language})',
} satisfies Translation<BrowserLanguageMessages>)
