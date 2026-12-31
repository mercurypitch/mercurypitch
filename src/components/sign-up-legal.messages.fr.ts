// ============================================================
// What a new account accepts, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SignUpLegalMessages } from './sign-up-legal.messages'

export const MESSAGES = registerCatalog('i18n:sign-up-legal.fr', {
  creating:
    'En créant un compte, tu acceptes nos {terms}. Notre {notice} explique ce que nous gardons et\u00a0pourquoi.',
  continuing:
    'En continuant, tu acceptes nos {terms}. Notre {notice} explique ce que nous gardons et\u00a0pourquoi.',
  termsLink: 'conditions d’utilisation',
  noticeLink: 'politique de\u00a0confidentialité',
} satisfies Translation<SignUpLegalMessages>)
