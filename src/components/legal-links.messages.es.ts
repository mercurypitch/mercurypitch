// ============================================================
// The legal line of a page, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md). In
// Spain the page that says who runs a website is its `Aviso legal`, so the
// line itself is `Información legal`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LegalLinksMessages } from './legal-links.messages'

export const MESSAGES = registerCatalog('i18n:legal-links.es', {
  name: 'Información legal',
  privacy: 'Privacidad',
  terms: 'Términos',
  imprint: 'Aviso legal',
  cookies: 'Ajustes de cookies',
} satisfies Translation<LegalLinksMessages>)
