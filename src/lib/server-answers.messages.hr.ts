// ============================================================
// Why the server said no, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// Each line says what the answer means to the singer: a session that is
// over, an account that is gone, a thing that is not to be had just now.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ServerAnswersMessages } from './server-answers.messages'

export const MESSAGES = registerCatalog('i18n:server-answers.hr', {
  // ── Too often ──
  // The seconds are short: the full word would change behind `za`.
  too_many_requests: plural({
    one: 'Previše zahtjeva. Pokušaj ponovo za\u00a0{n}\u00a0s.',
    few: 'Previše zahtjeva. Pokušaj ponovo za\u00a0{n}\u00a0s.',
    other: 'Previše zahtjeva. Pokušaj ponovo za\u00a0{n}\u00a0s.',
  }),
  too_many_attempts: plural({
    one: 'Previše pokušaja. Pokušaj ponovo za\u00a0{n}\u00a0s.',
    few: 'Previše pokušaja. Pokušaj ponovo za\u00a0{n}\u00a0s.',
    other: 'Previše pokušaja. Pokušaj ponovo za\u00a0{n}\u00a0s.',
  }),

  // ── Signing in ──
  credentials_invalid: 'Netočna adresa e-\u2060pošte ili\u00a0lozinka',
  email_invalid: 'Upiši ispravnu adresu e-\u2060pošte',
  email_reserved: 'Ta adresa e-\u2060pošte je\u00a0rezervirana',
  email_code_invalid: 'Taj kod nije točan ili je\u00a0istekao',
  captcha_failed: 'Provjera CAPTCHA nije uspjela. Pokušaj\u00a0ponovo.',
  two_factor_unavailable:
    'Potvrda u\u00a0dva koraka trenutačno nije\u00a0dostupna',
  two_factor_expired:
    'Vrijeme za tu prijavu je isteklo. Upiši lozinku\u00a0ponovo.',
  two_factor_code_invalid:
    'Kod nije točan. Provjeri ga u\u00a0aplikaciji i\u00a0pokušaj\u00a0ponovo.',
  account_suspended: 'Ovaj račun je obustavljen.',
  test_account_inactive: select({
    expired: 'Testni račun je istekao',
    revoked: 'Testni račun je ukinut',
  }),

  // ── The account signed in ──
  signed_out: 'Prijava je istekla. Prijavi se\u00a0ponovo.',
  account_missing: 'Ovaj račun više ne postoji',
  email_missing: 'Na ovom računu nema adrese e-\u2060pošte',
  email_unavailable: 'Slanje e-\u2060pošte trenutačno nije\u00a0dostupno',

  // ── Deleting it ──
  deletion_held_for_refund:
    'Povrat novca za otkazani paket kredita još je u\u00a0tijeku. Račun možeš izbrisati kad povrat\u00a0završi.',
  // `Čim je pošaljemo`: the email, not the account, which is masculine.
  deletion_held_for_mail:
    'E-\u2060pošta s\u00a0potvrdom za otkazani paket kredita još nije poslana. Račun možeš izbrisati čim je\u00a0pošaljemo.',
  deletion_unavailable: 'Brisanje računa privremeno nije\u00a0dostupno',
} satisfies Translation<ServerAnswersMessages>)
