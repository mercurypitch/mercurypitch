// ============================================================
// Confirming the email, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { VerifyEmailMessages } from './verify-email.messages'

export const MESSAGES = registerCatalog('i18n:verify-email.de', {
  line: 'Bestätige deine E-Mail-Adresse: Wir haben einen Link an {email} geschickt',
  resend: 'Noch mal senden',
  sending: 'Wird gesendet\u00a0…',
  sent: 'Gesendet. Sieh in deinem Postfach nach',
  dismiss: 'Ausblenden',
  dismissTip: 'Vorerst ausblenden',
  confirmed: 'E-Mail-Adresse bestätigt. Dein Konto ist bereit',
  expired:
    'Dieser Bestätigungslink ist abgelaufen. Mit „Noch mal senden“ bekommst du einen neuen',
  invalid: 'Dieser Bestätigungslink gilt nicht mehr',
  resendFailed: 'Die neue E-Mail konnte nicht gesendet werden',
} satisfies Translation<VerifyEmailMessages>)
