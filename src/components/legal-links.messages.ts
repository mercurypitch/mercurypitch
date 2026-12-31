// ============================================================
// The legal line of a page, the messages
// ============================================================
//
// TRANSLATOR NOTE. Small print at the foot of the website's pages. The
// documents themselves are in English, so a link's name says which document
// it is and promises no translation of it.
//
// The pages' own HTML has the same three document names in English, from
// LEGAL_DOCUMENT_LINKS in src/lib/legal-links.ts.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The line's name, to a screen reader.
  name: 'Legal',
  // The line: three documents, and where the page has a cookie banner, a
  // button that opens it again.
  privacy: 'Privacy',
  // The terms of use.
  terms: 'Terms',
  // Who runs the website and how to reach them.
  imprint: 'Imprint',
  cookies: 'Cookie settings',
} as const

export type LegalLinksMessages = typeof EN

export const LEGAL_LINKS = /* @__PURE__ */ defineCopy('i18n:legal-links', EN, {
  es: () => import('./legal-links.messages.es'),
  de: () => import('./legal-links.messages.de'),
  fr: () => import('./legal-links.messages.fr'),
  it: () => import('./legal-links.messages.it'),
  hr: () => import('./legal-links.messages.hr'),
})
