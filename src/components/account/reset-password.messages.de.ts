// ============================================================
// Resetting the password, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ResetPasswordMessages } from './reset-password.messages'

export const MESSAGES = registerCatalog('i18n:reset-password.de', {
  backToApp: 'Zurück zur App',
  titleReset: 'Passwort zurücksetzen',
  titleChoose: 'Neues Passwort wählen',
  titleDone: 'Passwort geändert',
  titleInbox: 'Sieh in deinem Postfach nach',
  checking: 'Dein Link wird geprüft\u00a0…',
  invalid:
    'Dieser Link ist ungültig oder abgelaufen. Ein Link gilt 2 Stunden und funktioniert nur einmal.',
  requestNew: 'Neuen Link anfordern',
  almost: 'Fast geschafft. Wähle ein neues Passwort für dein Konto.',
  newPassword: 'Neues Passwort',
  passwordHint: '8+ Zeichen mit Buchstabe und Zahl',
  hide: 'Passwort verbergen',
  show: 'Passwort anzeigen',
  confirmLabel: 'Neues Passwort bestätigen',
  confirmHint: 'Neues Passwort wiederholen',
  notValid: 'Das Passwort erfüllt noch nicht alle Regeln.',
  noMatch: 'Die Passwörter stimmen nicht überein',
  saving: 'Wird gespeichert\u00a0…',
  setPassword: 'Neues Passwort speichern',
  doneText:
    'Zur Sicherheit wurdest du auf allen Geräten abgemeldet. Melde dich mit dem neuen Passwort an und mach weiter, wo du aufgehört hast.',
  signIn: 'Anmelden',
  requestText:
    'Gib die E-\u2060Mail-Adresse deines Kontos ein. Wir schicken dir einen Link, mit dem du ein neues Passwort wählst.',
  email: 'E-\u2060Mail-Adresse',
  emailHint: 'name@example.com',
  sending: 'Wird gesendet\u00a0…',
  sendLink: 'Link senden',
  sentText:
    'Wenn es ein Konto für {email} gibt, ist ein Link unterwegs. Er läuft in 2 Stunden ab.',
} satisfies Translation<ResetPasswordMessages>)
