// ============================================================
// What a new account accepts, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). A legal
// text: it says what the English says. Each document's name has the form its
// sentence needs: `uvjete` behind the verb, and `obavijest` as the subject.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SignUpLegalMessages } from './sign-up-legal.messages'

export const MESSAGES = registerCatalog('i18n:sign-up-legal.hr', {
  creating:
    'Izradom računa prihvaćaš naše {terms}. Naša {notice} objašnjava što čuvamo i\u00a0zašto.',
  continuing:
    'Nastavkom prihvaćaš naše {terms}. Naša {notice} objašnjava što čuvamo i\u00a0zašto.',
  termsLink: 'uvjete korištenja',
  noticeLink: 'obavijest o\u00a0privatnosti',
} satisfies Translation<SignUpLegalMessages>)
