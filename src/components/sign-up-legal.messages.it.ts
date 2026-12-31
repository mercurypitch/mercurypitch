// ============================================================
// What a new account accepts, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). Each
// link follows an `i nostri` or a `la nostra`, which no first letter changes.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SignUpLegalMessages } from './sign-up-legal.messages'

export const MESSAGES = registerCatalog('i18n:sign-up-legal.it', {
  creating:
    'Se crei un account, accetti i nostri {terms}. La nostra {notice} spiega che cosa conserviamo e\u00a0perché.',
  continuing:
    'Se continui, accetti i nostri {terms}. La nostra {notice} spiega che cosa conserviamo e\u00a0perché.',
  termsLink: 'termini di utilizzo',
  noticeLink: 'informativa sulla\u00a0privacy',
} satisfies Translation<SignUpLegalMessages>)
