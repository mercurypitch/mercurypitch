// ============================================================
// Account errors, in German (de-DE): what a failed call says for itself
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AccountErrorsMessages } from './account-errors.messages'

export const MESSAGES = registerCatalog('i18n:account-errors.de', {
  // ── Our servers did not answer ──
  noAnswer:
    'Mercury Pitch antwortet nicht. Prüfe deine Verbindung und versuch es noch mal.',
  unreachable:
    'Aus diesem Netz ist Mercury Pitch nicht erreichbar. Aufnahmen bleiben auf diesem Gerät, aber deine Serie zählt nicht weiter.',

  // ── The session on this device ──
  suspended:
    'Dieses Konto ist gesperrt. Wenn du das für einen Irrtum hältst, schreib uns.',
  sessionEnded:
    'Deine Anmeldung ist abgelaufen. Melde dich an, um alles in deinem Konto zu sehen.',
  notSignedIn: 'Nicht angemeldet',

  // ── Signing in ──
  signInFailed: 'Die Anmeldung hat nicht geklappt ({status})',
  codeNotSent: 'Der Code konnte nicht gesendet werden',
  codeNotValid: 'Dieser Code ist nicht gültig',
  codeNotMatched: 'Dieser Code stimmt nicht',

  // ── The address and the password ──
  resendFailed: 'Die neue E-Mail konnte nicht gesendet werden ({status})',
  resetNotSent: 'Der Link konnte nicht gesendet werden ({status})',
  resetFailed: 'Das Passwort konnte nicht geändert werden ({status})',

  // ── The account's settings ──
  nameNotAllowed:
    'Der Name enthält ein Wort, das nicht erlaubt ist. Nimm einen anderen.',
  deviceNotSignedOut: 'Das Gerät konnte nicht abgemeldet werden',
  newsNotOn: 'Neuigkeiten per E-Mail konnten nicht eingeschaltet werden',
  newsNotOff: 'Neuigkeiten per E-Mail konnten nicht ausgeschaltet werden',
  deleteFailed: 'Das Konto konnte nicht gelöscht werden ({status})',
} satisfies Translation<AccountErrorsMessages>)
