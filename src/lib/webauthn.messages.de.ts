// ============================================================
// A passkey that did not work, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// `der Passkey` is Google's and Apple's German. The address is the website's,
// so it is `diese Webadresse`: over a form with an email address in it,
// `diese Adresse` is that one.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { WebauthnMessages } from './webauthn.messages'

export const MESSAGES = registerCatalog('i18n:webauthn.de', {
  cancelled: 'Das wurde abgebrochen.',
  already: 'Dieses Gerät hat schon einen Passkey für dein Konto.',
  address: 'Passkeys funktionieren unter dieser Webadresse nicht.',
  none: select({
    created: 'Es wurde kein Passkey erstellt',
    offered: 'Der Browser hat keinen Passkey angeboten',
  }),
  failed: 'Das hat nicht geklappt.',
} satisfies Translation<WebauthnMessages>)
