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
  failed: 'No se ha podido iniciar sesión con Google: {reason}',
} satisfies Translation<GoogleReturnMessages>)
