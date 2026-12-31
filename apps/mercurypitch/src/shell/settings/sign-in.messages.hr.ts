// ============================================================
// Signing in, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The sheet's name is the noun, `Prijava`, and its button `Prijavi se`.
// `terms` and `privacy` stand in `accept` alone, so they are in the
// accusative. Apple's and Google's names stand before a colon.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SignInMessages } from './sign-in.messages'

export const MESSAGES = registerCatalog(
  'i18n:sign-in.hr',
  {
    // ── The sheet ──
    sheet: 'Prijava',
    back: 'Natrag',
    close: 'Zatvori',
    titleMethods: 'Prijava',
    titleEmail: 'Pošalji mi kod\u00a0e-\u2060poštom',
    titleCode: 'Provjeri pristiglu\u00a0poštu',
    titlePassword: 'Prijavi se lozinkom',
    titleTwofa: 'Upiši kod',

    // ── The ways in ──
    everywhere: select({
      phone:
        'Prijavi se uvijek na isti način: na ovom telefonu, na sljedećem i\u00a0na\u00a0webu.',
      iPad: 'Prijavi se uvijek na isti način: na ovom iPadu, na sljedećem i\u00a0na\u00a0webu.',
      tablet:
        'Prijavi se uvijek na isti način: na ovom tabletu, na sljedećem i\u00a0na\u00a0webu.',
    }),
    apple: 'Nastavi s\u00a0Appleom',
    google: 'Nastavi s\u00a0Googleom',
    emailCode: 'Pošalji mi kod\u00a0e-\u2060poštom',
    usePassword: 'Prijavi se lozinkom',
    newHere:
      'Prvi put ovdje? Koji god način odabereš, uz prijavu dobivaš i\u00a0račun.',
    // The two pages stay in English, so the line says so.
    accept: 'Nastavkom prihvaćaš {terms} i {privacy}, oboje na\u00a0engleskom.',
    terms: 'uvjete korištenja',
    privacy: 'obavijest o\u00a0privatnosti',

    // ── An address for a code ──
    emailLabel: 'Adresa e-\u2060pošte',
    emailCaption:
      'Šaljemo ti kod od šest znamenki. Prvi put ovdje? Uz kod dobivaš i\u00a0račun, a\u00a0lozinka ti ne\u00a0treba.',
    sending: 'Slanje…',
    sendCode: 'Pošalji kod',

    // ── The code ──
    codeSent:
      'Kod od šest znamenki stiže na adresu {email}. Vrijedi 10\u00a0minuta.',
    codeLabel: 'Kod iz e-\u2060pošte',
    checking: 'Provjera…',
    signIn: 'Prijavi se',
    codeResent: 'Stiže novi kod.',
    codeStillNothing:
      'I dalje ništa? Provjeri adresu i mapu neželjene pošte ili pokušaj ponovo za sat\u00a0vremena.',
    sendAnother: 'Pošalji novi kod',

    // ── A password ──
    passwordLabel: 'Lozinka',
    signingIn: 'Prijava u tijeku…',
    forgot: 'Ne znaš lozinku? Pošalji mi kod\u00a0e-\u2060poštom',

    // ── Two-step sign-in ──
    twofaLead:
      'Otvori aplikaciju za autentifikaciju i upiši kod od šest znamenki. Aplikacija nije pri ruci? Ovdje vrijedi i jedan od tvojih kodova za\u00a0oporavak.',
    twofaLabel: 'Kod iz aplikacije za autentifikaciju',
    continue: 'Nastavi',

    // ── When it does not work ──
    offlineTitle:
      'Mercury Pitch se ne može povezati s\u00a0tvojim\u00a0računom.',
    offlineBody: select({
      phone:
        'Provjeri vezu i pokušaj ponovo. Na ovom telefonu i\u00a0dalje možeš\u00a0vježbati.',
      iPad: 'Provjeri vezu i pokušaj ponovo. Na ovom iPadu i\u00a0dalje možeš\u00a0vježbati.',
      tablet:
        'Provjeri vezu i pokušaj ponovo. Na ovom tabletu i\u00a0dalje možeš\u00a0vježbati.',
    }),
    providerApple: 'Apple',
    providerGoogle: 'Google',
    unavailable: select({
      phone:
        '{provider}: prijava na ovom telefonu nije dostupna. Odaberi drugi\u00a0način.',
      iPad: '{provider}: prijava na ovom iPadu nije dostupna. Odaberi drugi\u00a0način.',
      tablet:
        '{provider}: prijava na ovom tabletu nije dostupna. Odaberi drugi\u00a0način.',
    }),
    // It says who did not finish it, and that is not the singer.
    invalidToken:
      '{provider}: prijava nije dovršena. Pokušaj ponovo ili odaberi drugi\u00a0način.',
    signedIn: 'Prijava je uspjela',
  } satisfies Translation<SignInMessages>,
  { sameAsEnglish: ['providerApple', 'providerGoogle'] },
)
