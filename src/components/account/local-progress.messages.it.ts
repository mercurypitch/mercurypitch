// ============================================================
// Practice left on this device, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LocalProgressMessages } from './local-progress.messages'

export const MESSAGES = registerCatalog('i18n:local-progress.it', {
  title: 'Le tue sessioni di prima sono rimaste\u00a0qui',
  // Alike for one and for more: what is counted stands in parentheses, where
  // nothing has to agree with it.
  stayed: select({
    one: 'Questo account è stato creato su un altro dispositivo, quindi parte con la sua cronologia. Quello che hai fatto qui ({progress}) è ancora su questo dispositivo e continui a\u00a0vederlo.',
    more: 'Questo account è stato creato su un altro dispositivo, quindi parte con la sua cronologia. Quello che hai fatto qui ({progress}) è ancora su questo dispositivo e continui a\u00a0vederlo.',
  }),
  sessions: plural({
    one: '{n}\u00a0sessione',
    many: '{n}\u00a0di sessioni',
    other: '{n}\u00a0sessioni',
  }),
  days: plural({
    one: '{n}\u00a0giorno di “Ascesa”',
    many: '{n}\u00a0di giorni di “Ascesa”',
    other: '{n}\u00a0giorni di “Ascesa”',
  }),
  both: '{sessions} e {days}',
  nothing: 'la tua pratica fino a oggi',
  record:
    'Partono da zero solo i progressi dell’account: la tua serie, i badge, gli obiettivi e il calendario della tua pratica sono stati conservati qui, prima\u00a0dell’accesso.',
  nothingDeleted:
    'Non è stato eliminato nulla. Esci dall’account e ritrovi tutto, esattamente\u00a0com’era.',
  byHand:
    'Per ora spostiamo noi i tuoi progressi nell’account, a mano. Scrivici e\u00a0ce\u00a0ne\u00a0occupiamo.',
  ok: 'Ho\u00a0capito',
  // `li` are the `progressi` of the line above.
  ask: 'Chiedici di spostarli',
} satisfies Translation<LocalProgressMessages>)
