// ============================================================
// Which languages each page of the website is whole in
// ============================================================
//
// The website is translated page by page: Voice Mirror can be Spanish while
// the app is English. This table is the one place that says which page
// offers what besides English, which every page offers. To switch languages
// on for a page, write them into its line:
//
//   'ear-quiz': {
//     entry: 'src/features/ear-quiz/main.tsx',
//     languages: ['es', 'de', 'fr', 'it', 'hr'],
//   },
//
// A page offers a language once EVERY surface it can draw, now or later, has
// a complete catalog in it: no page shows some of its lines in English
// because a part is missing. The build walks the imports of the page's first
// file, the late ones too, and refuses a line here that is not true
// (tools/page-words.ts), and a test asks the same (tools/page-words.test.ts).
// Both read messages. English that still stands in a page's code they cannot
// see: it moves into messages before the page is switched on.
//
// Several documents start from one file and are one page here:
// /vocal-range-test and /voice-type-test are Voice Mirror's. A document whose
// first file is not here (a lesson, the museum, the Cast receiver, the 404)
// has no words of the language layer and stays in English.
//
// Nothing of this file reaches a browser. The build takes out of it the pages
// that offer something, as `__PAGE_LANGUAGES__`, which page-language.ts
// reads; while none does, that file's code folds out of the website. Plain
// Node reads this file too (scripts/assert-page-languages.mjs), so it imports
// types alone.

import type { TranslationLocale } from './locale'

/** A page of the website that has words of the language layer. */
export type WebPage =
  | 'app'
  | 'mirror'
  | 'ear-quiz'
  | 'glass'
  | 'karaoke-night'
  | 'piano-night'
  | 'guitar-night'
  | 'drum-night'

/** One page: the file it starts from, and its languages besides English. */
export interface PageLanguages {
  /** The first file of its documents, from the repository's root. */
  readonly entry: string
  /** The languages it is whole in. English is not written. */
  readonly languages: readonly TranslationLocale[]
}

export const WEB_PAGES: Readonly<Record<WebPage, PageLanguages>> = {
  app: { entry: 'src/index.tsx', languages: [] },
  mirror: {
    entry: 'src/features/mirror/main.tsx',
    languages: ['es', 'de', 'fr', 'it', 'hr'],
  },
  'ear-quiz': {
    entry: 'src/features/ear-quiz/main.tsx',
    languages: ['es', 'de', 'fr', 'it', 'hr'],
  },
  glass: {
    entry: 'src/features/glass/main.tsx',
    languages: ['es', 'de', 'fr', 'it', 'hr'],
  },
  'karaoke-night': {
    entry: 'src/features/karaoke-night/main.tsx',
    languages: [],
  },
  'piano-night': { entry: 'src/features/piano-night/main.tsx', languages: [] },
  'guitar-night': {
    entry: 'src/features/guitar-night/main.tsx',
    languages: [],
  },
  'drum-night': { entry: 'src/features/drum-night/main.tsx', languages: [] },
}
