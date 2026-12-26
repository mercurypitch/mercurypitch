// ============================================================
// What a password needs, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PasswordRulesMessages } from './password-rules.messages'

export const MESSAGES = registerCatalog('i18n:password-rules.it', {
  length: '{min}+ caratteri',
  letter: 'una lettera',
  number: 'un numero',
} satisfies Translation<PasswordRulesMessages>)
