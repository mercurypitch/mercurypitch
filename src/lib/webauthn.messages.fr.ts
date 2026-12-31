// ============================================================
// A passkey that did not work, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// `la clé d’accès` is Google's and Apple's French. The address is the
// website's, so it is `cette adresse web`: over a form with an email in it,
// `cette adresse` is the email's.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { WebauthnMessages } from './webauthn.messages'

export const MESSAGES = registerCatalog('i18n:webauthn.fr', {
  cancelled: 'C’est annulé.',
  already: 'Cet appareil a déjà une clé d’accès pour ton compte.',
  address: 'Les clés d’accès ne sont pas disponibles à cette adresse\u00a0web.',
  none: select({
    created: 'Aucune clé d’accès n’a été créée',
    offered: 'Le navigateur n’a proposé aucune clé d’accès',
  }),
  failed: 'Ça n’a pas marché.',
} satisfies Translation<WebauthnMessages>)
