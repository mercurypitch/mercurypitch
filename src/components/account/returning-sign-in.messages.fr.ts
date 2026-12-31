// ============================================================
// The strip over Home, in French (fr-FR): a way back into the account
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// `Bon retour parmi nous` greets everybody: `Content de te revoir` has a
// gender.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ReturningSignInMessages } from './returning-sign-in.messages'

export const MESSAGES = registerCatalog('i18n:returning-sign-in.fr', {
  title: 'Bon retour parmi nous',
  line: 'Tes progrès et tes crédits sont gardés dans ton\u00a0compte.',
  passkey: 'Utiliser ma clé d’accès',
  busy: 'Un instant…',
  other: 'Autre moyen',
} satisfies Translation<ReturningSignInMessages>)
