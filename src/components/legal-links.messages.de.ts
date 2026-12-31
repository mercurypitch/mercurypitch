// ============================================================
// The legal line of a page, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). The
// documents are in English, and no link promises a translation.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LegalLinksMessages } from './legal-links.messages'

export const MESSAGES = registerCatalog('i18n:legal-links.de', {
  name: 'Rechtliches',
  privacy: 'Datenschutz',
  terms: 'Nutzungsbedingungen',
  imprint: 'Impressum',
  cookies: 'Cookie-Einstellungen',
} satisfies Translation<LegalLinksMessages>)
