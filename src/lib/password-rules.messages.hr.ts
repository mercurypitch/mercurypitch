// ============================================================
// A new password's three rules, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PasswordRulesMessages } from './password-rules.messages'

export const MESSAGES = registerCatalog('i18n:password-rules.hr', {
  length: '{min}+ znakova',
  letter: 'slovo',
  number: 'broj',
} satisfies Translation<PasswordRulesMessages>)
