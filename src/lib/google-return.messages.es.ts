// ============================================================
// Back from Google's sign-in, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GoogleReturnMessages } from './google-return.messages'

export const MESSAGES = registerCatalog('i18n:google-return.es', {
  signedIn: 'Sesión iniciada con Google',
  canceled: 'Se ha cancelado el inicio de sesión con Google.',
  expired:
    'No se ha podido iniciar sesión con Google: el enlace ha caducado. Vuelve a\u00a0intentarlo.',
  elsewhere:
    'No se ha podido iniciar sesión con Google: la solicitud no se ha hecho desde este navegador, así que no se ha aceptado. Vuelve a iniciar sesión desde\u00a0aquí.',
  failed: 'No se ha podido iniciar sesión con Google: {reason}',
} satisfies Translation<GoogleReturnMessages>)
