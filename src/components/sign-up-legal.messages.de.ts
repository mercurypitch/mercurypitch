// ============================================================
// What a new account accepts, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). Both
// documents are a plural in German, and both sentences need them as they
// stand in their links.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SignUpLegalMessages } from './sign-up-legal.messages'

export const MESSAGES = registerCatalog('i18n:sign-up-legal.de', {
  creating:
    'Wenn du ein Konto erstellst, akzeptierst du unsere {terms}. Unsere {notice} erklären, was wir speichern und\u00a0warum.',
  continuing:
    'Wenn du weitermachst, akzeptierst du unsere {terms}. Unsere {notice} erklären, was wir speichern und\u00a0warum.',
  termsLink: 'Nutzungsbedingungen',
  noticeLink: 'Datenschutzhinweise',
} satisfies Translation<SignUpLegalMessages>)
