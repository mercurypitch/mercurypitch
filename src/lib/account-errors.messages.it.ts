// ============================================================
// When the account does not answer, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). What
// did not work is said of the thing, never of the singer.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AccountErrorsMessages } from './account-errors.messages'

export const MESSAGES = registerCatalog('i18n:account-errors.it', {
  // ── Our servers did not answer ──
  noAnswer:
    'Mercury Pitch non risponde. Controlla la connessione e\u00a0riprova.',
  unreachable:
    'Mercury Pitch non è raggiungibile da questa rete. Quello che registri resta su questo dispositivo, ma la tua serie non\u00a0avanza.',

  // ── The session on this device ──
  suspended: 'Questo account è sospeso. Se pensi che sia un errore, scrivici.',
  sessionEnded:
    'L’accesso è scaduto. Accedi di nuovo per vedere tutto quello che hai\u00a0nell’account.',
  notSignedIn: 'Nessun account collegato',

  // ── Signing in ──
  signInFailed: 'L’accesso non è riuscito\u00a0({status})',
  codeNotSent: 'Il codice non è stato inviato',
  codeNotValid: 'Questo codice non è valido',
  codeNotMatched: 'Questo codice non corrisponde',

  // ── The address and the password ──
  resendFailed: 'L’email non è stata inviata di nuovo\u00a0({status})',
  resetNotSent: 'L’email con il link non è stata inviata\u00a0({status})',
  resetFailed: 'La password non è stata reimpostata\u00a0({status})',

  // ── The account's settings ──
  nameNotAllowed:
    'Questo nome contiene una parola non consentita. Provane un\u00a0altro.',
  deviceNotSignedOut: 'Il dispositivo scelto non è stato\u00a0disconnesso',
  newsNotOn: 'Le novità via email non sono state\u00a0attivate',
  newsNotOff: 'Le novità via email non sono state\u00a0disattivate',
  practiceMailsNotOn: 'Le email sulla tua pratica non sono state\u00a0attivate',
  practiceMailsNotOff:
    'Le email sulla tua pratica non sono state\u00a0disattivate',
  deleteFailed: 'L’account non è stato eliminato\u00a0({status})',
} satisfies Translation<AccountErrorsMessages>)
