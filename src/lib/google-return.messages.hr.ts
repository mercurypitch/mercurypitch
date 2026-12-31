// ============================================================
// Back from Google's sign-in, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GoogleReturnMessages } from './google-return.messages'

export const MESSAGES = registerCatalog('i18n:google-return.hr', {
  signedIn: 'Prijava s\u00a0Googleom je uspjela',
  failed: 'Prijava s\u00a0Googleom nije uspjela: {reason}',
} satisfies Translation<GoogleReturnMessages>)
