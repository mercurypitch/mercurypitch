// ============================================================
// The first song of one's own on Karaoke Night, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { OwnSongMessages } from './own-song.messages'

export const MESSAGES = registerCatalog('i18n:own-song.it', {
  kicker: 'La tua canzone',
  chooseSong: 'Scegli una canzone',
  costs: 'Quanto costa una canzone',
  createAccount: 'Crea il mio account\u00a0gratuito',
  serverGift: plural({
    one: '{n}\u00a0canzone gratis sui nostri server, in qualità da studio.',
    many: 'Fino a {n} di canzoni gratis sui nostri server, in qualità da studio.',
    other:
      'Fino a {n}\u00a0canzoni gratis sui nostri server, in qualità da studio.',
  }),
  freeHere:
    'Gratis su questo dispositivo. Scarica {size} una volta sola, poi una canzone richiede circa {from}-{to}\u00a0minuti.',
  onOurServers: 'La separano i nostri server, in qualità da studio.',
  loading: 'Prima si scaricano {size}',
  then: 'Poi la voce viene separata dalla base: circa {from}-{to}\u00a0minuti.',
  working: 'La voce viene separata dalla base.',
  expected: 'Circa {from}-{to}\u00a0minuti',
  left: plural({
    one: 'Manca circa {n}\u00a0minuto',
    many: 'Mancano circa {n} di minuti',
    other: 'Mancano circa {n}\u00a0minuti',
  }),
  saving: 'La tua canzone viene salvata',
  keepOpen: 'Lascia aperta questa pagina.',
  starting: 'La tua canzone parte tra un attimo',
  percent: '{percent} fatto',
  mayLeave: 'Puoi uscire da questa pagina. Troverai qui la tua canzone.',
  cancel: 'Annulla',
  downloadStopped:
    'Il download si è interrotto. Controlla la connessione e riprova.',
  downloadUnavailable:
    'Il download al momento non è disponibile. Riprova tra qualche minuto.',
  notSplitHere:
    'In questo browser non è stato possibile separare la voce dalla base. Ricarica la pagina e riprova, oppure aprila in un altro browser.',
  pageIncomplete:
    'Una parte di questa pagina non si è caricata. Controlla la connessione e ricarica la pagina.',
  notFinished: 'Questa canzone è rimasta a metà.',
  startAgain: 'Ricomincia',
  removeIt: 'Toglila',
  markMinutes: plural({
    one: '{n}\u00a0min',
    many: '{n}\u00a0min',
    other: '{n}\u00a0min',
  }),
  markLabel: '{name}: {state}. Mostra.',
} satisfies Translation<OwnSongMessages>)
