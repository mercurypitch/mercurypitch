// ============================================================
// The legal line of a page, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). A legal
// text: each link says which document it opens, and promises no translation.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LegalLinksMessages } from './legal-links.messages'

export const MESSAGES = registerCatalog('i18n:legal-links.hr', {
  name: 'Pravne informacije',
  privacy: 'Privatnost',
  terms: 'Uvjeti',
  imprint: 'Impresum',
  cookies: 'Postavke kolačića',
} satisfies Translation<LegalLinksMessages>)
