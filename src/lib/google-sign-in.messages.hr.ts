// ============================================================
// Starting Google's sign-in, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GoogleSignInMessages } from './google-sign-in.messages'

export const MESSAGES = registerCatalog('i18n:google-sign-in.hr', {
  unreachable:
    'Googleova stranica za prijavu nije se otvorila. Pokušaj\u00a0ponovo.',
} satisfies Translation<GoogleSignInMessages>)
