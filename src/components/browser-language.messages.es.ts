// ============================================================
// The website's language row, in Spanish (es-ES)
// ============================================================
//
// `el` is `el idioma`, the row's name, as in language.messages.es.ts.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { BrowserLanguageMessages } from './browser-language.messages'

export const MESSAGES = registerCatalog('i18n:browser-language.es', {
  match: 'Usar el de este navegador ({language})',
} satisfies Translation<BrowserLanguageMessages>)
