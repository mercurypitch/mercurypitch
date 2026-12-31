// ============================================================
// The launch gift, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The gift is named as in the header's tip: a song split into voice and band.
// The day stands in brackets: `entro il` would have to be `entro l’` before 8
// and 11.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LaunchGiftMessages } from './launch-gift.messages'

export const MESSAGES = registerCatalog('i18n:launch-gift.it', {
  title: plural({
    one: 'Separa gratis {n}\u00a0canzone in voce e\u00a0base',
    many: 'Separa gratis fino a {n}\u00a0di canzoni in voce e\u00a0base',
    other: 'Separa gratis fino a {n}\u00a0canzoni in voce e\u00a0base',
  }),
  body: 'Canta le tue canzoni preferite in Karaoke Night e scopri il tuo\u00a0punteggio.',
  arrives: 'Il regalo è tuo una volta confermata\u00a0l’email.',
  offer: plural({
    one: 'Se le usi tutte e\u00a0{goal} (ultimo giorno {day}), il prossimo pacchetto di crediti ne avrà {n}\u00a0in\u00a0più.',
    many: 'Se le usi tutte e\u00a0{goal} (ultimo giorno {day}), il prossimo pacchetto di crediti ne avrà {n}\u00a0in\u00a0più.',
    other:
      'Se le usi tutte e\u00a0{goal} (ultimo giorno {day}), il prossimo pacchetto di crediti ne avrà {n}\u00a0in\u00a0più.',
  }),
} satisfies Translation<LaunchGiftMessages>)
