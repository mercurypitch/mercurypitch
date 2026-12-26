// ============================================================
// The Language screen, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). A
// language's name stands in parentheses, as it is written: "Italiano".

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LanguageMessages } from './language.messages'

export const MESSAGES = registerCatalog('i18n:language.it', {
  title: 'Lingua (Language)',
  matchPhone: 'Come questo telefono ({language})',
  matchIPad: 'Come questo iPad ({language})',
  matchTablet: 'Come questo tablet ({language})',
  inProgress: 'Traduzione in corso. Alcune pagine sono ancora in\u00a0inglese.',
} satisfies Translation<LanguageMessages>)
