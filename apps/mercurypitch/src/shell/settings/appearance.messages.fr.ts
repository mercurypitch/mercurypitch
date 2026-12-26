// ============================================================
// The Appearance screen, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { AppearanceMessages } from './appearance.messages'

export const MESSAGES = registerCatalog('i18n:appearance.fr', {
  match: select({
    phone: 'Comme le téléphone',
    iPad: 'Comme l’iPad',
    tablet: 'Comme la tablette',
  }),
  matchLine: select({
    phone: 'Sombre ou clair, selon le réglage du téléphone',
    iPad: 'Sombre ou clair, selon le réglage de l’iPad',
    tablet: 'Sombre ou clair, selon le réglage de la tablette',
  }),
  chosenOnWeb: 'Choix fait sur le web',
  group: 'Apparence',
} satisfies Translation<AppearanceMessages>)
