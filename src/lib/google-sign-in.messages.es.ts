// ============================================================
// Starting Google's sign-in, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GoogleSignInMessages } from './google-sign-in.messages'

export const MESSAGES = registerCatalog('i18n:google-sign-in.es', {
  unreachable:
    'No se ha podido abrir el inicio de sesión de Google. Vuelve a intentarlo.',
} satisfies Translation<GoogleSignInMessages>)
