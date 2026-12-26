// ============================================================
// What a password needs, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PasswordRulesMessages } from './password-rules.messages'

export const MESSAGES = registerCatalog('i18n:password-rules.fr', {
  length: '{min}+ caractères',
  letter: 'une lettre',
  number: 'un chiffre',
} satisfies Translation<PasswordRulesMessages>)
