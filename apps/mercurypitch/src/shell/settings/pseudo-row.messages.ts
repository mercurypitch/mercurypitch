// ============================================================
// The pseudo-language's row, the messages: a test build's own words
// ============================================================
//
// TRANSLATOR NOTE. Only the people testing a build read these. The
// pseudo-language is their tool: English with accents, made longer, to find
// text that was never translated. It is chosen on a test build's Developer
// screen, and the Language screen shows it as the choice once it is.
//
// A build without the Developer screen carries none of this file: the
// Language screen and the language names reach it only behind the same
// build constant that folds the Developer screen away (language-choices.ts,
// LanguageScreen.tsx), and assert-bundle.mjs LANGUAGES holds every bundle
// to that.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The test language's name, on its row and on the Settings row while the
  // app is showing it.
  name: 'Pseudo-language',
  // Under its row on the Language screen when it is the choice: it is
  // chosen on the Developer screen, not there.
  chosen: 'Chosen on the Developer screen',
} as const

export type PseudoRowMessages = typeof EN

export const PSEUDO_ROW = /* @__PURE__ */ defineCopy('i18n:pseudo-row', EN, {
  es: () => import('./pseudo-row.messages.es'),
  de: () => import('./pseudo-row.messages.de'),
  fr: () => import('./pseudo-row.messages.fr'),
  it: () => import('./pseudo-row.messages.it'),
  hr: () => import('./pseudo-row.messages.hr'),
})
