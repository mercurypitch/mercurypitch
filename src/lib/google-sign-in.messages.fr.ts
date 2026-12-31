// ============================================================
// Starting Google's sign-in, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GoogleSignInMessages } from './google-sign-in.messages'

export const MESSAGES = registerCatalog('i18n:google-sign-in.fr', {
  unreachable: 'La page de connexion de Google n’a pas pu s’ouvrir. Réessaie.',
} satisfies Translation<GoogleSignInMessages>)
