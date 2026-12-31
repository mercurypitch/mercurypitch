// ============================================================
// The launch gift: that it came, waits or is gone, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LaunchGiftNewsMessages } from './launch-gift-news.messages'

export const MESSAGES = registerCatalog('i18n:launch-gift-news.it', {
  added: plural({
    one: '{n}\u00a0credito\u00a0aggiunto.',
    many: '{n}\u00a0di crediti\u00a0aggiunti.',
    other: '{n}\u00a0crediti\u00a0aggiunti.',
  }),
  tryOne: 'Provane uno in Karaoke\u00a0Night.',
  emailConfirmed: 'Email\u00a0confermata.',
  runOut: 'Il regalo di lancio è esaurito. Il tuo account è\u00a0pronto.',
  confirm: plural({
    one: 'Conferma l’email e separa gratis {n}\u00a0canzone in voce e\u00a0base.',
    many: 'Conferma l’email e separa gratis fino a {n}\u00a0di canzoni in voce e\u00a0base.',
    other:
      'Conferma l’email e separa gratis fino a {n}\u00a0canzoni in voce e\u00a0base.',
  }),
  notClaimed: 'Non è stato possibile aggiungere i\u00a0crediti.',
} satisfies Translation<LaunchGiftNewsMessages>)
