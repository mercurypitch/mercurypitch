// ============================================================
// The singers this account blocked, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). A
// singer is `una persona`, so that what refers back to them is feminine
// whoever they are, and nothing agrees with a name.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { BlockedListMessages } from './blocked-list.messages'

export const MESSAGES = registerCatalog('i18n:blocked-list.it', {
  about:
    'Una persona che hai bloccato non vede il tuo nome né i tuoi post, e tu non vedi i suoi. Se la sblocchi, tutto torna\u00a0visibile.',
  empty:
    'Non hai bloccato nessuno. Se blocchi qualcuno da una classifica, il suo nome compare\u00a0qui.',
  loading: 'Caricamento delle persone\u00a0bloccate',
  listTitle: 'Persone bloccate',

  // ── Under each singer: when they were blocked ──
  // The title over the list says what: each line says since when.
  blockedToday: 'Da oggi',
  blockedYesterday: 'Da ieri',
  blockedDaysAgo: plural({
    one: 'Da {n}\u00a0giorno',
    many: 'Da {n}\u00a0di giorni',
    other: 'Da {n}\u00a0giorni',
  }),
  blockedAMonthAgo: 'Da un mese',
  blockedMonthsAgo: plural({
    one: 'Da {n}\u00a0mese',
    many: 'Da {n}\u00a0di mesi',
    other: 'Da {n}\u00a0mesi',
  }),
  blocked: 'Persona bloccata',

  // ── Each singer's button ──
  unblock: 'Sblocca',
  unblockName: 'Sblocca {name}',
  unblocking: 'Sblocco…',

  // ── An unblock that failed ──
  unblockSignIn: 'Accedi di nuovo per sbloccare {name}.',
  unblockBusy:
    'Nell’ultima ora hai bloccato o sbloccato molte persone. Riprova più\u00a0tardi.',
  unblockServer:
    'Non è stato possibile sbloccare {name}. Mercury Pitch ora non risponde. Riprova tra un\u00a0momento.',
  unblockFailed:
    'Non è stato possibile sbloccare {name}. Controlla la connessione e\u00a0riprova.',

  // ── In place of the list: a title, then a line or two ──
  signedOutTitle: 'Accedi per vedere chi hai bloccato',
  signedOut:
    'L’elenco delle persone bloccate è conservato nel tuo\u00a0account.',
  refusedTitle: 'Accedi di nuovo',
  refused:
    'Il tuo account non è più attivo su questo dispositivo. Accedi di nuovo per vedere chi hai\u00a0bloccato.',
  accountTitle: 'Per bloccare serve un account',
  account:
    'Accedi o crea un account per bloccare qualcuno e vedere chi hai\u00a0bloccato.',
  suspendedTitle: 'Questo account è\u00a0sospeso',
  suspended:
    'Con un account sospeso non puoi vedere né modificare l’elenco delle persone bloccate. Se pensi che sia un errore, scrivici con il modulo di\u00a0contatto.',
  failedTitle: 'L’elenco delle persone bloccate non si è caricato.',
  server: 'Mercury Pitch ora non risponde. Riprova tra un\u00a0momento.',
  failed: 'Controlla la connessione e riprova.',
  tryAgain: 'Riprova',
  signIn: 'Accedi',
  contactUs: 'Scrivi a Mercury Pitch',
} satisfies Translation<BlockedListMessages>)
