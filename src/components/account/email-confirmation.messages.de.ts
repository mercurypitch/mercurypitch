// ============================================================
// Confirming the email in Settings, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). The
// words for sending and for the inbox are verify-email.messages.de.ts's.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EmailConfirmationMessages } from './email-confirmation.messages'

export const MESSAGES = registerCatalog('i18n:email-confirmation.de', {
  title: 'E-\u2060Mail-Adresse bestätigen',
  text: '{email} ist noch nicht bestätigt. Der Link steht in der E-\u2060Mail, die wir dir geschickt haben. Falls sie nicht angekommen ist, lass dir den Link noch mal senden.',
  resend: 'Bestätigungslink noch mal senden',
  sent: 'Gesendet. Sieh in deinem Postfach nach.',
  failed:
    'Die neue E-\u2060Mail konnte nicht gesendet werden. Versuch es in einem Moment noch\u00a0mal.',
} satisfies Translation<EmailConfirmationMessages>)
