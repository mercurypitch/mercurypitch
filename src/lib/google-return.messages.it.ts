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
  canceled: 'Accesso con Google annullato.',
  expired: 'L’accesso con Google non è riuscito: il link è scaduto. Riprova.',
  elsewhere:
    'L’accesso con Google non è riuscito: la richiesta non viene da questo browser, quindi non è stata accettata. Accedi di nuovo da\u00a0qui.',
  failed: 'L’accesso con Google non è riuscito: {reason}',
} satisfies Translation<GoogleReturnMessages>)
