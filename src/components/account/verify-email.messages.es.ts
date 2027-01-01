// ============================================================
// Confirming the email, in Spanish (es-ES): the nudge and its outcome
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { VerifyEmailMessages } from './verify-email.messages'

export const MESSAGES = registerCatalog('i18n:verify-email.es', {
  line: 'Confirma tu correo: hemos enviado un enlace a {email}',
  resend: 'Reenviar',
  sending: 'Enviando…',
  sent: 'Enviado. Mira tu correo',
  dismiss: 'Ocultar',
  dismissTip: 'Ocultar en esta sesión',
  confirmed: 'Correo confirmado. Tu cuenta está lista',
  expired:
    'Ese enlace de confirmación ha caducado. Con «Reenviar» recibes uno nuevo',
  invalid: 'Ese enlace de confirmación ya no es válido',
  confirmFailed: 'Tu correo aún no está confirmado. Abre el enlace otra vez',
  resendFailed: 'No se ha podido reenviar el correo',
} satisfies Translation<VerifyEmailMessages>)
