// ============================================================
// What the server says when it says no, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
//   Unauthorized, User not found     what they mean here: the sign-in is
//                                    over, the account is gone
//   the app (its code)               `la tua app di autenticazione`: `l’app`
//                                    alone would be Mercury Pitch

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ServerAnswersMessages } from './server-answers.messages'

export const MESSAGES = registerCatalog('i18n:server-answers.it', {
  // ── Too often ──
  too_many_requests: plural({
    one: 'Troppe richieste. Riprova tra {n}\u00a0secondo.',
    many: 'Troppe richieste. Riprova tra {n}\u00a0di\u00a0secondi.',
    other: 'Troppe richieste. Riprova tra {n}\u00a0secondi.',
  }),
  too_many_attempts: plural({
    one: 'Troppi tentativi. Riprova tra {n}\u00a0secondo.',
    many: 'Troppi tentativi. Riprova tra {n}\u00a0di\u00a0secondi.',
    other: 'Troppi tentativi. Riprova tra {n}\u00a0secondi.',
  }),

  // ── Signing in ──
  credentials_invalid: 'Indirizzo email o password non\u00a0corretti',
  email_invalid: 'Inserisci un indirizzo email valido',
  email_reserved: 'Questo indirizzo email è riservato',
  email_code_invalid: 'Questo codice non è valido o\u00a0è\u00a0scaduto',
  captcha_failed: 'La verifica CAPTCHA non è riuscita.\u00a0Riprova.',
  two_factor_unavailable:
    'La verifica in due passaggi non è disponibile al\u00a0momento',
  two_factor_expired:
    'Questo accesso è scaduto. Inserisci di nuovo la\u00a0password.',
  two_factor_code_invalid:
    'Questo codice non corrisponde. Controlla l’app e\u00a0riprova.',
  account_suspended: 'Questo account è sospeso.',
  test_account_inactive: select({
    expired: 'L’account di test è scaduto',
    revoked: 'L’account di test è stato revocato',
  }),

  // ── The account signed in ──
  signed_out: 'L’accesso è scaduto. Accedi di\u00a0nuovo.',
  account_missing: 'Questo account non esiste più',
  email_missing: 'Questo account non ha un indirizzo\u00a0email',
  email_unavailable: 'L’invio delle email non è disponibile al\u00a0momento',

  // ── Deleting it ──
  // `a rimborso completato`: after `l’account`, a verb of its own could be
  // read as the account's.
  deletion_held_for_refund:
    'Il rimborso per un pacchetto di crediti annullato è ancora in corso. Potrai eliminare l’account a\u00a0rimborso\u00a0completato.',
  deletion_held_for_mail:
    'L’email di conferma per il pacchetto di crediti annullato non è ancora partita. Potrai eliminare l’account dopo\u00a0l’invio.',
  deletion_unavailable:
    'L’eliminazione dell’account non è disponibile al\u00a0momento',
} satisfies Translation<ServerAnswersMessages>)
