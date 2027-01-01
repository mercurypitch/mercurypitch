// ============================================================
// The sign-in window, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). The
// title is the noun, `Prijava`, and the button the order, `Prijavi se`.
// `Prijava telefonom` would be a call to an office, so the phone stands
// behind `pomoću`. `Ne znaš lozinku?` is the app's, and `Ipak znaš lozinku?`
// answers it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { AuthModalMessages } from './auth-modal.messages'

export const MESSAGES = registerCatalog('i18n:auth-modal.hr', {
  title: select({
    login: 'Prijava',
    register: 'Izradi svoj račun',
    phone: 'Prijava pomoću telefona',
    twofa: 'Upiši kod',
    'email-code': 'Prijava kodom',
    confirm: 'Potvrdi adresu',
  }),
  close: 'Zatvori',

  // ── Signing in and signing up ──
  lead: 'Tvoj napredak i krediti za pjesme, na svakom\u00a0uređaju.',
  google: 'Nastavi s\u00a0Googleom',
  openingGoogle: 'Otvaranje Googlea…',
  phone: 'Telefon',
  phoneName: 'Prijavi se pomoću telefona',
  orEmail: 'ili e-\u2060poštom',
  displayName: 'Ime {optional}',
  optional: '(neobavezno)',
  nameHint: 'Tvoje ime na tablicama rezultata',
  password: 'Lozinka',
  emailCode: 'Pošalji mi kod\u00a0e-\u2060poštom',
  passkey: 'Koristi pristupni\u00a0ključ',
  forgot: 'Ne znaš lozinku?',
  mailMe: 'E-\u2060poštom:',
  practiceWeek: 'moj tjedan vježbanja',
  updates: 'novosti o\u00a0aplikaciji',
  create: 'Izradi račun',
  creating: 'Izrada računa…',
  signingIn: 'Prijava u\u00a0tijeku…',
  checking: 'Provjera…',
  created: 'Račun je izrađen. Tvoj napredak se sad\u00a0sinkronizira.',
  newHere: 'Prvi put ovdje? {create}',
  createOne: 'Izradi račun',
  haveOne: 'Imaš li već račun? {signIn}',
  remembered: 'Ipak znaš lozinku? {back}',
  ratherPassword: 'Želiš li se prijaviti lozinkom? {back}',
  backToSignIn: 'Natrag na prijavu',

  // ── A code by email ──
  codeLead:
    'Upiši adresu e-\u2060pošte svog računa i poslat ćemo ti kod od šest znamenki. Lozinka ti ne\u00a0treba.',
  codeSent:
    'Ako postoji račun s\u00a0adresom {email}, kod od šest znamenki je na putu. Vrijedi 10\u00a0minuta.',
  code: 'Kod',
  stillNothing:
    'I\u00a0dalje ništa? Provjeri adresu i mapu neželjene pošte ili pokušaj ponovo za sat\u00a0vremena.',

  // ── Confirming the address ──
  confirmLead:
    'Upiši lozinku jednom, da znamo da ovaj račun i ovaj pretinac pripadaju istoj\u00a0osobi.',
  confirmByCode:
    'Poslat ćemo ti kod od šest znamenki. Njime potvrđuješ adresu, dosadašnja lozinka se briše, a\u00a0tvoji drugi uređaji se odjavljuju.',
  confirmByCodeOnly:
    'Poslat ćemo ti kod od šest znamenki. Njime potvrđuješ adresu, a\u00a0tvoji drugi uređaji se odjavljuju.',
  confirm: 'Potvrdi adresu',
  confirming: 'Potvrđivanje…',

  // ── The second step ──
  twofaLead:
    'Otvori aplikaciju za autentifikaciju i upiši kod od šest znamenki. Aplikacija nije pri ruci? Ovdje vrijedi i jedan od tvojih kodova za\u00a0oporavak.',
  startOver: 'Ponovi prijavu',

  // ── The phone ──
  useEmail: 'Prijavi se e-\u2060poštom i\u00a0lozinkom',

  signedIn: 'Prijava je uspjela',
} satisfies Translation<AuthModalMessages>)
