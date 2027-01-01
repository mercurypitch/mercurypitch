// ============================================================
// A song our servers separate, because this device can't,
// in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SongNeedsServerMessages } from './song-needs-server.messages'

export const MESSAGES = registerCatalog('i18n:song-needs-server.it', {
  why: select({
    phone:
      'Togliere la voce da una canzone richiede più memoria di quanta un iPhone ne dia a una pagina web.',
    iPad: 'Togliere la voce da una canzone richiede più memoria di quanta un iPad ne dia a una pagina web.',
    tablet:
      'Togliere la voce da una canzone richiede più memoria di quanta un iPad ne dia a una pagina web.',
  }),
  whyServers: select({
    phone:
      'Togliere la voce da una canzone richiede più memoria di quanta un iPhone ne dia a una pagina web, quindi lo fanno i nostri server.',
    iPad: 'Togliere la voce da una canzone richiede più memoria di quanta un iPad ne dia a una pagina web, quindi lo fanno i nostri server.',
    tablet:
      'Togliere la voce da una canzone richiede più memoria di quanta un iPad ne dia a una pagina web, quindi lo fanno i nostri server.',
  }),
  ours: plural({
    one: 'I nostri server lo fanno per {n}\u00a0credito.',
    many: 'I nostri server lo fanno per {n} di\u00a0crediti.',
    other: 'I nostri server lo fanno per {n}\u00a0crediti.',
  }),
  oursFrom: plural({
    one: 'I nostri server lo fanno a partire da {n}\u00a0credito.',
    many: 'I nostri server lo fanno a partire da {n} di\u00a0crediti.',
    other: 'I nostri server lo fanno a partire da {n}\u00a0crediti.',
  }),
  oursNoPrice: 'I nostri server possono farlo.',
  costs: 'Quanto costa una canzone',
  signIn: 'Accedi',
  getCredits: 'Ottieni crediti',
  separate: 'Separa la canzone',
  computer: 'Su un computer questa pagina lo fa gratis.',
  sendLink: 'Invia il link',
  linkCopied: 'Link copiato',
  orSing: 'Oppure canta subito.',
  example: 'Canta una canzone di esempio',
  pickAgain: 'Hai effettuato l’accesso. Scegli di nuovo la tua canzone.',
  creditsFirst:
    'Hai effettuato l’accesso. Ottieni crediti, poi scegli di nuovo la tua canzone.',
  notYet: 'Non ancora separata',
  remove: 'Rimuovi {name}',
} satisfies Translation<SongNeedsServerMessages>)
