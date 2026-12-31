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
  canceled: 'Prijava s\u00a0Googleom je\u00a0otkazana.',
  expired:
    'Prijava s\u00a0Googleom nije uspjela: poveznica za prijavu je istekla. Pokušaj\u00a0ponovo.',
  elsewhere:
    'Ova prijava s\u00a0Googleom nije pokrenuta u\u00a0ovom pregledniku, pa ne\u00a0vrijedi. Prijavi se ponovo s\u00a0ove\u00a0stranice.',
  failed: 'Prijava s\u00a0Googleom nije uspjela: {reason}',
} satisfies Translation<GoogleReturnMessages>)
