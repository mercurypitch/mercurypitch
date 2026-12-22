// ============================================================
// Resetting the password, in Spanish (es-ES): the page an email opens
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ResetPasswordMessages } from './reset-password.messages'

export const MESSAGES = registerCatalog('i18n:reset-password.es', {
  backToApp: 'Volver a la app',
  titleReset: 'Restablece tu contraseña',
  titleChoose: 'Elige una contraseña nueva',
  titleDone: 'Contraseña actualizada',
  titleInbox: 'Mira tu correo',
  checking: 'Comprobando tu enlace…',
  invalid:
    'Este enlace no es válido o ha caducado. Los enlaces duran 2 horas y se pueden usar una vez.',
  requestNew: 'Pedir otro enlace',
  almost: 'Ya casi está. Elige una contraseña nueva para tu cuenta.',
  newPassword: 'Contraseña nueva',
  passwordHint: '8 caracteres o más, una letra y un número',
  hide: 'Ocultar la contraseña',
  show: 'Mostrar la contraseña',
  confirmLabel: 'Confirma la contraseña nueva',
  confirmHint: 'Repite la contraseña nueva',
  notValid: 'La contraseña aún no cumple los requisitos.',
  noMatch: 'Las contraseñas no coinciden',
  saving: 'Guardando…',
  setPassword: 'Guardar la contraseña nueva',
  doneText:
    'Por seguridad, se han cerrado todas las sesiones. Inicia sesión con tu contraseña nueva para seguir donde lo dejaste.',
  signIn: 'Iniciar sesión',
  requestText:
    'Escribe el correo de tu cuenta y te enviaremos un enlace para elegir una contraseña nueva.',
  email: 'Correo electrónico',
  emailHint: 'nombre@example.com',
  sending: 'Enviando…',
  sendLink: 'Enviar el enlace',
  sentText:
    'Si existe una cuenta para {email}, un enlace va de camino. Caduca en 2 horas.',
} satisfies Translation<ResetPasswordMessages>)
