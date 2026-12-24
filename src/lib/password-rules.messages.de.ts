// ============================================================
// Password rules, in German (de-DE): what a new password has to have
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PasswordRulesMessages } from './password-rules.messages'

export const MESSAGES = registerCatalog('i18n:password-rules.de', {
  length: '{min}+ Zeichen',
  letter: 'Buchstabe',
  number: 'Zahl',
} satisfies Translation<PasswordRulesMessages>)
