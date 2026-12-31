// ============================================================
// The About screen, the messages: the app's name, version and links
// ============================================================
//
// TRANSLATOR NOTE. About shows the app's mark, its name and its version,
// then rows that open pages on the website: the privacy policy, the terms
// of use, how to have an account deleted (even without the app) and a form
// to write to us. Licenses and credits opens a list in the app of what it
// ships from other people. The privacy policy and the terms stay in
// English in every language, as legal text does: a row's label may say
// the page is in English.
//
// `{version}` is the app's version and build as the device reports them,
// "0.6.0 (380)", and stays as given.
//
// Kept in English in every language (sameAsEnglish): `name`, the app's
// name, written as one word here.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  name: 'MercuryPitch',
  version: 'Version {version}',
  // When the device does not report a version.
  versionUnread: 'Version not available',
  // ── The rows ──
  privacyPolicy: 'Privacy policy',
  terms: 'Terms of use',
  accountDeletion: 'Account deletion',
  contact: 'Contact us',
  licenses: 'Licenses and credits',
} as const

export type AboutMessages = typeof EN

/**
 * The rows at 390 px, measured in a store-contents build: the label's box
 * beside the link's chevron, 258 px of Inter 400 at 15 px (7.41 px a
 * character, the wider of an English and a Spanish sample). The name and
 * the version line wrap: neither has a budget.
 */
const BUDGETS = {
  privacyPolicy: 34,
  terms: 34,
  accountDeletion: 34,
  contact: 34,
  licenses: 34,
} as const

export const ABOUT = /* @__PURE__ */ defineCopy(
  'i18n:about',
  EN,
  {
    es: () => import('./about.messages.es'),
    de: () => import('./about.messages.de'),
    fr: () => import('./about.messages.fr'),
    it: () => import('./about.messages.it'),
    hr: () => import('./about.messages.hr'),
  },
  { budgets: BUDGETS },
)
