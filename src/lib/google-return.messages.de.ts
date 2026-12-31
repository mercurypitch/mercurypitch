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
  canceled: 'Die Anmeldung mit Google wurde abgebrochen.',
  expired:
    'Die Anmeldung mit Google hat nicht geklappt: Der Link dafür ist abgelaufen. Versuch es noch\u00a0mal.',
  elsewhere:
    'Diese Anmeldung mit Google wurde nicht in diesem Browser gestartet und gilt hier deshalb nicht. Melde dich hier noch mal\u00a0an.',
  failed: 'Die Anmeldung mit Google hat nicht geklappt: {reason}',
} satisfies Translation<GoogleReturnMessages>)
