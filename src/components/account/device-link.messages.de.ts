// ============================================================
// The device link dialog, in German (de-DE): "this device is asking. Yes?"
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DeviceLinkMessages } from './device-link.messages'

export const MESSAGES = registerCatalog('i18n:device-link.de', {
  title: 'Auf einem anderen Gerät anmelden?',
  closeName: 'Schließen',
  checking: 'Die Anfrage wird geprüft\u00a0…',
  asking:
    '{device} möchte sich in deinem Konto anmelden. Das Gerät bekommt dann Zugriff auf deine Bibliothek, deinen Fortschritt und dein Guthaben.',
  aDevice: 'Ein Gerät',
  warn: 'Erlaube das nur, wenn es dein Gerät ist und du die Anmeldung selbst gestartet hast, auf einem Bildschirm, den du gerade vor dir siehst.',
  cancel: 'Abbrechen',
  approve: 'Erlauben',
  approving: 'Wird erlaubt\u00a0…',
  approved:
    'Erlaubt. Das andere Gerät meldet sich gerade an. Das hier kannst du schließen.',
  done: 'Fertig',
  signInFirst:
    'Melde dich zuerst auf diesem Gerät an und erlaube dann die Anmeldung auf dem anderen.',
  signIn: 'Anmelden',
  used: 'Dieser Code wurde schon benutzt. Hol dir auf dem anderen Gerät einen neuen.',
  expired:
    'Dieser Code ist abgelaufen. Hol dir auf dem anderen Gerät einen neuen.',
  close: 'Schließen',
  offline:
    'Mercury Pitch antwortet nicht. Prüfe deine Verbindung und versuch es noch mal.',
} satisfies Translation<DeviceLinkMessages>)
