// ============================================================
// Two tabs of the website and one library, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The heading names the other tab, and `lì` is that tab: `questa` or `quella`
// could be either of the two. What the older version holds is said by what it
// stops, `l’aggiornamento della tua libreria`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DatabaseLifecycleMessages } from './database-lifecycle.messages'

export const MESSAGES = registerCatalog('i18n:database-lifecycle.it', {
  outOfDate: 'Questa scheda non è aggiornata.',
  outOfDateText:
    'Un’altra scheda ha aggiornato Mercury Pitch mentre eri qui. Ricarica la pagina per continuare. Non è andato perso\u00a0nulla.',
  reload: 'Ricarica',
  waiting: 'In attesa di un’altra scheda.',
  waitingText:
    'Lì è ancora aperta una versione precedente di Mercury Pitch, che blocca l’aggiornamento della tua libreria. Chiudi le altre schede e l’aggiornamento continuerà. Non è andato perso\u00a0nulla.',
} satisfies Translation<DatabaseLifecycleMessages>)
