// ============================================================
// Starting Google's sign-in, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GoogleSignInMessages } from './google-sign-in.messages'

export const MESSAGES = registerCatalog('i18n:google-sign-in.de', {
  unreachable:
    'Die Anmeldeseite von Google konnte nicht geöffnet werden. Versuch es noch\u00a0mal.',
} satisfies Translation<GoogleSignInMessages>)
