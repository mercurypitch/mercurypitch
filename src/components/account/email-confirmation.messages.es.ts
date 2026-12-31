// ============================================================
// Confirming the email in Settings, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md). The
// words for sending and for the inbox are verify-email.messages.es.ts's.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EmailConfirmationMessages } from './email-confirmation.messages'

export const MESSAGES = registerCatalog('i18n:email-confirmation.es', {
  title: 'Confirmación del correo',
  text: 'Falta confirmar {email}. El enlace está en el correo que te hemos enviado. Si no te ha llegado, pide\u00a0otro.',
  resend: 'Reenviar el correo de confirmación',
  sent: 'Enviado. Mira tu correo.',
  failed: 'No se ha podido enviar. Vuelve a intentarlo dentro de un momento.',
} satisfies Translation<EmailConfirmationMessages>)
