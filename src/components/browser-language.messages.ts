// ============================================================
// The website's language row, the messages: follow the browser
// ============================================================
//
// TRANSLATOR NOTE. The first of the row's choices: the page shows the
// language the browser is set to, and `{language}` is the one that gives, in
// its own words: "Match this browser (English)". Say it as `matchPhone` says
// it for a phone (language.messages.ts, the row's other words).
//
// A surface of its own because the phone's app, which shares that file, has
// no browser to follow and carries none of this.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  match: 'Match this browser ({language})',
} as const

export type BrowserLanguageMessages = typeof EN

export const BROWSER_LANGUAGE = /* @__PURE__ */ defineCopy(
  'i18n:browser-language',
  EN,
  {
    es: () => import('./browser-language.messages.es'),
    de: () => import('./browser-language.messages.de'),
    fr: () => import('./browser-language.messages.fr'),
    it: () => import('./browser-language.messages.it'),
    hr: () => import('./browser-language.messages.hr'),
  },
)
