// ============================================================
// Licenses and credits, the messages: the words around the licenses
// ============================================================
//
// TRANSLATOR NOTE. This list names what the app ships from other people
// (libraries, fonts, models, songs), in groups, and opens each entry's
// license. The licenses' names and texts stay in English in every
// language, as legal text does, and so do the app's own license notice
// and its copyright line: only the words around them are here.
//
// "Phone frameworks" are the parts of the device's own system that the app
// builds on, said the same way on an iPad or a tablet.
//
// A song's credit names it, then who made it, then its license: `{name}`
// is the song's title, `{by}` its artist and `{license}` the license's
// name as written, "CC BY 4.0", all as given. `{address}` is the web
// address of the app's source code and `{commit}` the short id of the
// version this build was made from, "1a2b3c4".

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── The groups' titles ──
  libraries: 'Libraries',
  phoneFrameworks: 'Phone frameworks',
  fonts: 'Fonts',
  models: 'Models',
  songs: 'Songs',
  otherSoftware: 'Other software',
  // When the list could not be read.
  failed: "Couldn't load the list. Close this screen and open it again.",
  // Under the app's own notice: where its source code is.
  sourceWithCommit: 'Source code: {address}, commit {commit}',
  source: 'Source code: {address}',

  // ── An entry, opened ──
  // A song's credit.
  creditBy: '{name} by {by}, {license}.',
  credit: '{name}, {license}.',
  // Rows that open a page on the web: a song's own page and its license's,
  // and a library's source code, which its license asks to be offered.
  songPage: 'Song page',
  licensePage: 'License page',
  sourceCode: 'Source code',
} as const

export type LicensesMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: a slot's width over the wider of an English and a
 * Spanish sample's average advance in its font.
 *
 *   group titles  322 px of Inter 500 at 11 px in capitals, 0.04 em apart
 *                 (7.15 px a character)
 *   link rows     the label's box beside the link's mark, 290 px of Inter
 *                 400 at 15 px (7.41)
 */
const BUDGETS = {
  libraries: 45,
  phoneFrameworks: 45,
  fonts: 45,
  models: 45,
  songs: 45,
  otherSoftware: 45,
  songPage: 39,
  licensePage: 39,
  sourceCode: 39,
} as const

export const LICENSES = /* @__PURE__ */ defineCopy(
  'i18n:licenses',
  EN,
  {
    es: () => import('./licenses.messages.es'),
    de: () => import('./licenses.messages.de'),
    fr: () => import('./licenses.messages.fr'),
    it: () => import('./licenses.messages.it'),
    hr: () => import('./licenses.messages.hr'),
  },
  { budgets: BUDGETS },
)
