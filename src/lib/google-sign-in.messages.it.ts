// ============================================================
// Starting Google's sign-in, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GoogleSignInMessages } from './google-sign-in.messages'

export const MESSAGES = registerCatalog('i18n:google-sign-in.it', {
  unreachable: 'La pagina di accesso di Google non si è aperta. Riprova.',
} satisfies Translation<GoogleSignInMessages>)
