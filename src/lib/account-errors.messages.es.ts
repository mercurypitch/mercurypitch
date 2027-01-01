// ============================================================
// The account's errors, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// Our servers are Mercury Pitch here, as on the sheets that say it does not
// answer. The number in brackets is the server's: a singer can name it to us.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AccountErrorsMessages } from './account-errors.messages'

export const MESSAGES = registerCatalog('i18n:account-errors.es', {
  // ── Our servers did not answer ──
  noAnswer:
    'Mercury Pitch no responde. Comprueba la conexión y vuelve a intentarlo.',
  unreachable:
    'Desde esta red no se llega a Mercury Pitch. Lo que grabas se guarda en este dispositivo, pero tu racha no se actualiza.',

  // ── The session on this device ──
  suspended:
    'Esta cuenta está suspendida. Si crees que es un error, escríbenos.',
  sessionEnded:
    'Tu sesión ha caducado. Vuelve a iniciarla para ver todo lo que guarda tu cuenta.',
  notSignedIn: 'No has iniciado sesión',

  // ── Signing in ──
  signInFailed: 'No se ha podido iniciar sesión ({status})',
  codeNotSent: 'No se ha podido enviar el código',
  codeNotValid: 'Ese código no es válido',
  codeNotMatched: 'Ese código no coincide',

  // ── The address and the password ──
  resendFailed: 'No se ha podido reenviar el correo ({status})',
  resetNotSent: 'No se ha podido enviar el enlace ({status})',
  resetFailed: 'No se ha podido restablecer la contraseña ({status})',

  // ── The account's settings ──
  nameNotAllowed:
    'Ese nombre lleva una palabra que no permitimos. Prueba con otro.',
  deviceNotSignedOut: 'No se ha podido cerrar la sesión en ese dispositivo',
  newsNotOn: 'No se han podido activar las novedades por correo',
  newsNotOff: 'No se han podido desactivar las novedades por correo',
  practiceMailsNotOn: 'No se han podido activar los correos de práctica',
  practiceMailsNotOff: 'No se han podido desactivar los correos de práctica',
  deleteFailed: 'No se ha podido eliminar la cuenta ({status})',
} satisfies Translation<AccountErrorsMessages>)
