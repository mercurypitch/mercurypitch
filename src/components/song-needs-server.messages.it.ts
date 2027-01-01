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
      'Separare una canzone richiede più memoria di quanta un iPhone ne dia a una pagina web.',
    iPad: 'Separare una canzone richiede più memoria di quanta un iPad ne dia a una pagina web.',
    tablet:
      'Separare una canzone richiede più memoria di quanta un iPad ne dia a una pagina web.',
  }),
  whyServers: select({
    phone:
      'Separare una canzone richiede più memoria di quanta un iPhone ne dia a una pagina web, quindi lo fanno i nostri server.',
    iPad: 'Separare una canzone richiede più memoria di quanta un iPad ne dia a una pagina web, quindi lo fanno i nostri server.',
    tablet:
      'Separare una canzone richiede più memoria di quanta un iPad ne dia a una pagina web, quindi lo fanno i nostri server.',
  }),
  ours: plural({
    one: 'I nostri server la separano per {n}\u00a0credito.',
    many: 'I nostri server la separano per {n} di\u00a0crediti.',
    other: 'I nostri server la separano per {n}\u00a0crediti.',
  }),
  oursNoPrice: 'I nostri server possono separarla.',
  costs: 'Quanto costa una canzone',
  signIn: 'Accedi',
  getCredits: 'Ottieni crediti',
  separate: 'Separa la canzone',
  computer: 'Su un computer questa pagina lo fa gratis.',
  sendAddress: 'Invia l’indirizzo',
  addressCopied: 'Indirizzo copiato',
  example: 'Canta una canzone di esempio',
  pickAgain: 'Hai effettuato l’accesso. Scegli di nuovo la tua canzone.',
  remove: 'Rimuovi {name}',
} satisfies Translation<SongNeedsServerMessages>)
