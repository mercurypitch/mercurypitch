// ============================================================
// Google Play's review access, in Italian (it-IT): a code that gives a few
// songs
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// It is said of the check, `la revisione dell’app`, and not of who does it, so
// that nobody else looks for a use.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ReviewAccessMessages } from './review-access.cloud.messages'

export const MESSAGES = registerCatalog('i18n:review-access-cloud.it', {
  // ── In Settings, Karaoke ──
  group: 'Revisione dell’app',
  row: 'Accesso per la revisione',
  rowNote: 'Per la revisione di Google\u00a0Play',
  code: 'Codice di accesso',
  redeem: 'Usa il codice',
  checking: 'Verifica del codice…',

  // ── What the server answered ──
  // What the code gave, which is not all the singer has: hence `in più`.
  granted: plural({
    one: 'Hai {n}\u00a0canzone in\u00a0più.',
    many: 'Hai {n}\u00a0di canzoni in\u00a0più.',
    other: 'Hai {n}\u00a0canzoni in\u00a0più.',
  }),
  already:
    'Questo account ha già ricevuto le sue canzoni per la\u00a0revisione.',
  wrongCode: 'Non è il codice giusto.',
  tooManyTries: 'Troppi tentativi. Riprova tra\u00a0un’ora.',
  usedUp: 'Questo codice è già stato usato da tutti gli account\u00a0previsti.',
  notAvailable: 'L’accesso per la revisione non è ancora\u00a0disponibile.',
  notChecked: 'Non è stato possibile verificare il codice.\u00a0Riprova.',
  noAnswer: 'Mercury Pitch non risponde.\u00a0Riprova.',
} satisfies Translation<ReviewAccessMessages>)
