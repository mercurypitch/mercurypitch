// ============================================================
// The Language screen, the messages: which language the app shows
// ============================================================
//
// TRANSLATOR NOTE. The languages on this screen are each written in their
// own words ("English", "Español", "Deutsch") and are never translated:
// that is how a person finds their language in a list. Those names are not
// in this file.
//
// `matchPhone`, `matchIPad` and `matchTablet` are one sentence, written
// for the device in hand. The choice follows the language the device is
// set to, and `{language}` is the language that gives, in its own words:
// "Match this phone (English)".

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The Settings row that opens the screen, and the screen's title. Write the
  // English word behind yours, in parentheses: "Idioma (Language)". It is how
  // a person who chose a language they cannot read finds the way back.
  title: 'Language',
  // The first choice: the app shows the language the device is set to.
  matchPhone: 'Match this phone ({language})',
  matchIPad: 'Match this iPad ({language})',
  matchTablet: 'Match this tablet ({language})',
  // Under a language whose translation is not finished yet. Only a test
  // build offers one, to the people testing it.
  inProgress: 'Translation in progress. Some screens are still in English.',
} as const

export type LanguageMessages = typeof EN

export const LANGUAGE = /* @__PURE__ */ defineCopy('i18n:language', EN, {
  es: () => import('./language.messages.es'),
  de: () => import('./language.messages.de'),
  fr: () => import('./language.messages.fr'),
  it: () => import('./language.messages.it'),
  hr: () => import('./language.messages.hr'),
})
