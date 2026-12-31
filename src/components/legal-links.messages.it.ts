// ============================================================
// The legal line of a page, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// `Note legali` is what Italian websites call the page that says who runs
// them. The documents are in English, and no link promises a translation.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LegalLinksMessages } from './legal-links.messages'

export const MESSAGES = registerCatalog(
  'i18n:legal-links.it',
  {
    name: 'Informazioni legali',
    privacy: 'Privacy',
    terms: 'Termini',
    imprint: 'Note legali',
    cookies: 'Impostazioni dei cookie',
  } satisfies Translation<LegalLinksMessages>,
  { sameAsEnglish: ['privacy'] },
)
