// ============================================================
// Signing in with a phone, in Spanish (es-ES): a code on this screen
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// `este dispositivo` is the TV or the computer with the code on it, and the
// phone is named each time. What is asked for there is `autorizar`, the word
// on the phone's own button (device-link.messages.es.ts).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PhoneSignInMessages } from './phone-sign-in.messages'

export const MESSAGES = registerCatalog('i18n:phone-sign-in.es', {
  starting: 'Pidiendo un código…',
  unreachable:
    'No se ha podido conectar con MercuryPitch. Comprueba la conexión de este dispositivo y vuelve a\u00a0intentarlo.',
  tryAgain: 'Reintentar',
  expired: 'Ese código ha caducado.',
  newCode: 'Mostrar un código nuevo',
  scan: 'Con tu teléfono, escanea esto o abre {address} y escribe el código.',
  qrName: 'Escanea para iniciar sesión en este dispositivo',
  expires: 'Caduca en {time}',
  waiting: 'Esperando tu autorización en el teléfono…',
  note: 'En el teléfono te pediremos que autorices este inicio de sesión. Nadie puede iniciar sesión aquí con solo leer este código.',
} satisfies Translation<PhoneSignInMessages>)
