// ============================================================
// What the app says when the account did not go through, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// Each line says of the thing what did not happen, in the past, and blames
// nobody. `Kod` with its adjective says which code: the email's is not
// right, the authenticator app's does not match.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AccountErrorsMessages } from './account-errors.messages'

export const MESSAGES = registerCatalog('i18n:account-errors.hr', {
  // ── Our servers did not answer ──
  noAnswer: 'Mercury Pitch ne odgovara. Provjeri vezu i pokušaj\u00a0ponovo.',
  unreachable:
    'Na ovoj mreži Mercury\u00a0Pitch ne odgovara. Snimke se i dalje spremaju na ovaj uređaj, ali tvoj niz se ne\u00a0produljuje.',

  // ── The session on this device ──
  suspended:
    'Ovaj račun je obustavljen. Ako misliš da je to pogreška, piši\u00a0nam.',
  sessionEnded:
    'Prijava je istekla. Prijavi se ponovo i vidi sve što čuva tvoj\u00a0račun.',
  notSignedIn: 'Nema prijave',

  // ── Signing in ──
  signInFailed: 'Prijava nije uspjela\u00a0({status})',
  codeNotSent: 'Kod nije poslan',
  codeNotValid: 'Taj kod nije točan',
  codeNotMatched: 'Kod nije točan',

  // ── The address and the password ──
  resendFailed: 'Nova poveznica nije poslana\u00a0({status})',
  resetNotSent: 'Poveznica za novu lozinku nije poslana\u00a0({status})',
  resetFailed: 'Nova lozinka nije spremljena\u00a0({status})',

  // ── The account's settings ──
  nameNotAllowed:
    'U\u00a0tom imenu je riječ koju ne dopuštamo. Odaberi drugo\u00a0ime.',
  // One device in a list of several, and not the one in the hand.
  deviceNotSignedOut: 'Odabrani uređaj nije odjavljen',
  newsNotOn: 'Novosti e-\u2060poštom nisu uključene',
  newsNotOff: 'Novosti e-\u2060poštom nisu isključene',
  practiceMailsNotOn: 'E-\u2060pošta o\u00a0vježbanju nije uključena',
  practiceMailsNotOff: 'E-\u2060pošta o\u00a0vježbanju nije isključena',
  deleteFailed: 'Račun nije izbrisan\u00a0({status})',
} satisfies Translation<AccountErrorsMessages>)
