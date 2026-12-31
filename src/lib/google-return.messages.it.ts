// ============================================================
// Back from Google's sign-in, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GoogleReturnMessages } from './google-return.messages'

export const MESSAGES = registerCatalog('i18n:google-return.it', {
  signedIn: 'Accesso con Google riuscito',
  failed: 'L’accesso con Google non è riuscito: {reason}',
} satisfies Translation<GoogleReturnMessages>)
