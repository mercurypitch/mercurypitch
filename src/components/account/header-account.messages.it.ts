// ============================================================
// The account in the website's header, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The pill has a drawn gift before its word, and the app says `regalo` too.
// Its tip says what the gift does: a song split into voice and band.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { HeaderAccountMessages } from './header-account.messages'

export const MESSAGES = registerCatalog(
  'i18n:header-account.it',
  {
    checking: 'Verifica dell’accesso all’account',
    promo: 'Regalo',
    claim: plural({
      one: 'Separa gratis {n}\u00a0canzone in voce e\u00a0base',
      many: 'Separa gratis fino a {n}\u00a0di canzoni in voce e\u00a0base',
      other: 'Separa gratis fino a {n}\u00a0canzoni in voce e\u00a0base',
    }),
    account: 'Account',
    settings: 'Impostazioni dell’account',
    signOut: 'Esci dall’account',
    question: 'Uscire dall’account?',
    questionText:
      'Le tue sessioni restano su questo dispositivo. Senza un account collegato puoi continuare a esercitarti con la cronologia conservata qui. Accedi di nuovo quando vuoi per ritrovare la cronologia del tuo account e\u00a0sincronizzarla.',
    signedOut: 'Account scollegato',
  } satisfies Translation<HeaderAccountMessages>,
  { sameAsEnglish: ['account'] },
)
