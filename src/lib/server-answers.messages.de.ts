// ============================================================
// Server answers, in German (de-DE): why the account's call was refused
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ServerAnswersMessages } from './server-answers.messages'

export const MESSAGES = registerCatalog('i18n:server-answers.de', {
  // ── Too often ──
  too_many_requests: plural({
    one: 'Zu viele Anfragen. Versuch es in {n} Sekunde noch mal.',
    other: 'Zu viele Anfragen. Versuch es in {n} Sekunden noch mal.',
  }),
  too_many_attempts: plural({
    one: 'Zu viele Versuche. Versuch es in {n} Sekunde noch mal.',
    other: 'Zu viele Versuche. Versuch es in {n} Sekunden noch mal.',
  }),

  // ── Signing in ──
  credentials_invalid: 'E-\u2060Mail-Adresse oder Passwort stimmt nicht',
  email_invalid: 'Gib eine gültige E-\u2060Mail-Adresse ein',
  email_reserved: 'Diese E-\u2060Mail-Adresse ist reserviert',
  email_code_invalid: 'Dieser Code ist ungültig oder abgelaufen',
  captcha_failed: 'Das CAPTCHA hat nicht geklappt. Versuch es noch mal.',
  two_factor_unavailable:
    'Die Anmeldung in zwei Schritten ist gerade nicht verfügbar',
  two_factor_expired:
    'Diese Anmeldung ist abgelaufen. Gib dein Passwort noch mal ein.',
  two_factor_code_invalid:
    'Dieser Code stimmt nicht. Sieh in der App nach und versuch es noch mal.',
  account_suspended: 'Dieses Konto ist gesperrt.',
  test_account_inactive: select({
    expired: 'Das Testkonto ist abgelaufen',
    revoked: 'Das Testkonto wurde geschlossen',
  }),

  // ── The account signed in ──
  signed_out: 'Deine Anmeldung ist abgelaufen. Melde dich noch mal an.',
  account_missing: 'Dieses Konto gibt es nicht mehr',
  email_missing: 'Dieses Konto hat keine E-\u2060Mail-Adresse',
  email_unavailable: 'E-\u2060Mails lassen sich gerade nicht senden',

  // ── Deleting it ──
  deletion_held_for_refund:
    'Die Erstattung für ein storniertes Guthabenpaket läuft noch. Sobald sie durch ist, kannst du dein Konto löschen.',
  deletion_held_for_mail:
    'Die E-\u2060Mail zu deinem stornierten Guthabenpaket steht noch aus. Sobald sie verschickt ist, kannst du dein Konto löschen.',
  deletion_unavailable: 'Das Konto lässt sich gerade nicht löschen',
} satisfies Translation<ServerAnswersMessages>)
