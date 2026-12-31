// ============================================================
// A passkey that did not work, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// `la passkey`, plural `le passkey`, is Google's and Apple's Italian. The
// address is the website's, so it is `questo indirizzo web`: over a form with
// an email in it, `questo indirizzo` is the email's.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { WebauthnMessages } from './webauthn.messages'

export const MESSAGES = registerCatalog('i18n:webauthn.it', {
  cancelled: 'Richiesta annullata.',
  already: 'Questo dispositivo ha già una passkey per il tuo\u00a0account.',
  address: 'Le passkey non sono disponibili a questo indirizzo\u00a0web.',
  none: select({
    created: 'Non è stata creata nessuna passkey',
    offered: 'Il browser non ha proposto nessuna passkey',
  }),
  failed: 'Non ha funzionato.',
} satisfies Translation<WebauthnMessages>)
