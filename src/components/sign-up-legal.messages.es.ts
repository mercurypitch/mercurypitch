// ============================================================
// What a new account accepts, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md). A
// legal text: each line says what the English says, no more and no less.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SignUpLegalMessages } from './sign-up-legal.messages'

export const MESSAGES = registerCatalog('i18n:sign-up-legal.es', {
  creating:
    'Al crear una cuenta aceptas nuestros {terms}. Nuestro {notice} explica qué guardamos y por\u00a0qué.',
  continuing:
    'Al continuar aceptas nuestros {terms}. Nuestro {notice} explica qué guardamos y por\u00a0qué.',
  termsLink: 'Términos',
  noticeLink: 'Aviso de\u00a0privacidad',
} satisfies Translation<SignUpLegalMessages>)
