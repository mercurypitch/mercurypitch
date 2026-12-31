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
  failed: 'La connexion avec Google n’a pas abouti\u00a0: {reason}',
} satisfies Translation<GoogleReturnMessages>)
