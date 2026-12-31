// ============================================================
// Back from Google's sign-in, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GoogleReturnMessages } from './google-return.messages'

export const MESSAGES = registerCatalog('i18n:google-return.de', {
  signedIn: 'Angemeldet mit Google',
  failed: 'Die Anmeldung mit Google hat nicht geklappt: {reason}',
} satisfies Translation<GoogleReturnMessages>)
