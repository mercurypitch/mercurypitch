// ============================================================
// The legal line of a page, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// `Mentions légales` is what every French website calls the page that says who
// runs it. The documents are in English, and no link promises a translation.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LegalLinksMessages } from './legal-links.messages'

export const MESSAGES = registerCatalog('i18n:legal-links.fr', {
  name: 'Informations légales',
  privacy: 'Confidentialité',
  terms: 'Conditions',
  imprint: 'Mentions légales',
  cookies: 'Réglages des cookies',
} satisfies Translation<LegalLinksMessages>)
