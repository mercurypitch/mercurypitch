// ============================================================
// The account in the website's header, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The pill has a drawn gift before its word, and the app says `poklon` too.
// Its tip says what the gift does: a song split into voice and band.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { HeaderAccountMessages } from './header-account.messages'

export const MESSAGES = registerCatalog('i18n:header-account.hr', {
  checking: 'Provjera prijave na račun',
  promo: 'Poklon',
  claim: plural({
    one: 'Besplatno razdvoji {n}\u00a0pjesmu na vokal i\u00a0matricu',
    few: 'Besplatno razdvoji do {n}\u00a0pjesme na vokal i\u00a0matricu',
    other: 'Besplatno razdvoji do {n}\u00a0pjesama na vokal i\u00a0matricu',
  }),
  account: 'Račun',
  settings: 'Postavke računa',
  signOut: 'Odjavi se',
  question: 'Odjaviti se?',
  questionText:
    'Tvoji rezultati ostaju na ovom uređaju. Bez prijave vježbaš dalje, uz povijest koju čuva ovaj uređaj. Prijavi se ponovo kad god želiš i vidjet ćeš povijest svog računa, sinkroniziranu s\u00a0ovim\u00a0uređajem.',
  signedOut: 'Odjava je uspjela',
} satisfies Translation<HeaderAccountMessages>)
