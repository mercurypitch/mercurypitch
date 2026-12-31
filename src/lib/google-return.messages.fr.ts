// ============================================================
// Back from Google's sign-in, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GoogleReturnMessages } from './google-return.messages'

export const MESSAGES = registerCatalog('i18n:google-return.fr', {
  signedIn: 'Connexion avec Google réussie',
  canceled: 'Connexion avec Google annulée.',
  expired:
    'La connexion avec Google n’a pas abouti\u00a0: le lien a expiré. Réessaie.',
  elsewhere:
    'La connexion avec Google n’a pas abouti\u00a0: la demande ne vient pas de ce navigateur et n’a donc pas été prise en compte. Reconnecte-\u2060toi depuis cette\u00a0page.',
  failed: 'La connexion avec Google n’a pas abouti\u00a0: {reason}',
} satisfies Translation<GoogleReturnMessages>)
