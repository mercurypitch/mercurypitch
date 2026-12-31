// ============================================================
// A passkey that did not work, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `Pristupni ključ` is Google's Croatian, and the browser's window says it
// too. The address is the website's, so it is `ova web-adresa`: over a form
// with an email in it, `ova adresa` is the email's.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { WebauthnMessages } from './webauthn.messages'

export const MESSAGES = registerCatalog('i18n:webauthn.hr', {
  cancelled: 'Zahtjev je otkazan.',
  already: 'Ovaj uređaj već ima pristupni ključ za tvoj\u00a0račun.',
  address: 'Pristupni ključevi nisu dostupni na ovoj\u00a0web-\u2060adresi.',
  none: select({
    created: 'Pristupni ključ nije izrađen',
    offered: 'Preglednik nije ponudio nijedan pristupni\u00a0ključ',
  }),
  failed: 'Nije uspjelo.',
} satisfies Translation<WebauthnMessages>)
