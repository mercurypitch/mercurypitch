// ============================================================
// The rules for a new password, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// The words of the page's own hint (`passwordHint`,
// reset-password.messages.es.ts).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PasswordRulesMessages } from './password-rules.messages'

export const MESSAGES = registerCatalog('i18n:password-rules.es', {
  length: '{min}+ caracteres',
  letter: 'una letra',
  number: 'un número',
} satisfies Translation<PasswordRulesMessages>)
