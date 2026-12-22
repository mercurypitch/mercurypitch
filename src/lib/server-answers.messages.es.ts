// ============================================================
// The server's answers, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// The English is the server's own, some of it computer talk ("Unauthorized").
// Each line says what it means to the singer, in the words of the screens it
// stands on: the sign-in sheet, the password page, Account.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ServerAnswersMessages } from './server-answers.messages'

export const MESSAGES = registerCatalog('i18n:server-answers.es', {
  // ── Too often ──
  too_many_requests: plural({
    one: 'Demasiadas solicitudes. Vuelve a intentarlo dentro de {n} segundo.',
    many: 'Demasiadas solicitudes. Vuelve a intentarlo dentro de {n} de segundos.',
    other:
      'Demasiadas solicitudes. Vuelve a intentarlo dentro de {n} segundos.',
  }),
  too_many_attempts: plural({
    one: 'Demasiados intentos. Vuelve a intentarlo dentro de {n} segundo.',
    many: 'Demasiados intentos. Vuelve a intentarlo dentro de {n} de segundos.',
    other: 'Demasiados intentos. Vuelve a intentarlo dentro de {n} segundos.',
  }),

  // ── Signing in ──
  credentials_invalid: 'El correo o la contraseña no son correctos',
  email_invalid: 'Escribe un correo electrónico válido',
  email_reserved: 'Esa dirección de correo está reservada',
  email_code_invalid: 'Ese código no es válido o ha caducado',
  captcha_failed: 'No se ha podido completar el CAPTCHA. Vuelve a intentarlo.',
  two_factor_unavailable:
    'La verificación en dos pasos no está disponible ahora mismo',
  two_factor_expired:
    'Ese inicio de sesión ha caducado. Escribe otra vez tu contraseña.',
  two_factor_code_invalid:
    'Ese código no coincide. Compruébalo en la app y vuelve a intentarlo.',
  account_suspended: 'Esta cuenta está suspendida.',
  test_account_inactive: select({
    expired: 'La cuenta de prueba ha caducado',
    revoked: 'La cuenta de prueba se ha anulado',
  }),

  // ── The account signed in ──
  signed_out: 'Tu sesión ha caducado. Vuelve a iniciar sesión.',
  account_missing: 'Esa cuenta ya no existe',
  email_missing: 'Esta cuenta no tiene correo electrónico',
  email_unavailable: 'Ahora mismo no se pueden enviar correos',

  // ── Deleting it ──
  deletion_held_for_refund:
    'El reembolso de un paquete de créditos cancelado sigue en curso. Podrás eliminar tu cuenta cuando se complete.',
  deletion_held_for_mail:
    'Aún no ha salido el correo que confirma la cancelación de un paquete de créditos. Podrás eliminar tu cuenta después.',
  deletion_unavailable: 'Ahora mismo no se puede eliminar la cuenta',
} satisfies Translation<ServerAnswersMessages>)
