// ============================================================
// The language a page of the website opens in
// ============================================================
//
// A page's first file hands its drawing to `inPageLanguage`, which finds out
// the language this visitor reads the page in: the first of these that the
// page offers (page-languages.ts).
//
//   the choice kept on this device   `mp_language`, which the row "Language"
//                                    writes (src/stores/locale-store.ts)
//   the browser's languages          most wanted first
//   English
//
// English is drawn at once, in the same task, and loads nothing. Any other
// language waits for its words, 1.5 seconds at most, as the phone's app does
// (apps/mercurypitch/src/shell/app-language.ts): then the page is drawn in
// English, and changes where it stands once they are there. Words that do
// not arrive leave the page whole in English.
//
// The words, and all else that another language needs, come from one late
// module (src/lib/page-words.ts). It is outside this folder on purpose: this
// folder is one chunk, and every page loads it before its first frame.
//
// While no page offers a language, `PAGES_IN_LANGUAGES` folds to false and
// what is left of this file is a call to `draw`. Whoever reads another
// export reads it behind that constant, so that it folds away as well.

import { createSignal } from 'solid-js'
import type { Locale, PlannedLocale, TranslationLocale } from './locale'
import { resolveLocale } from './locale'
import type { WebPage } from './page-languages'

type Offered = Readonly<Partial<Record<WebPage, readonly TranslationLocale[]>>>

/** Each Vite config defines it; a unit test does not (`typeof` below). */
declare const __PAGE_LANGUAGES__: Offered | null | undefined

/** The pages that offer something besides English, or null: there is none. */
const PAGES: Offered | null =
  typeof __PAGE_LANGUAGES__ === 'undefined' ? null : __PAGE_LANGUAGES__

/**
 * Whether any page of this build offers a language besides English. A build
 * constant, so it folds: false in the phone's app, which has one page and a
 * way of its own.
 */
export const PAGES_IN_LANGUAGES: boolean = PAGES !== null

/** How long a page's first frame waits for its words, in milliseconds. */
export const PAGE_WORDS_DEADLINE_MS = 1500

/**
 * Where the choice is kept: `LANGUAGE_CHOICE_KEY` of
 * src/stores/locale-store.ts, which nothing under src/lib may import. A test
 * holds the two equal.
 */
export const CHOICE_KEY = 'mp_language'

/** The page this document is, once its first file has said so. */
let here: WebPage | undefined

/** The page this document is, or undefined before its first file says so. */
export function pageHere(): WebPage | undefined {
  return here
}

/** The languages this page offers, English first. English alone for most. */
export function pageLocales(): readonly PlannedLocale[] {
  return here === undefined ? ['en'] : ['en', ...(PAGES?.[here] ?? [])]
}

// Not taken apart, or the signal stays in a build that never reads it.
// eslint-disable-next-line solid/reactivity -- read by pageWordsPending alone
const pending = /* @__PURE__ */ createSignal(false)

/**
 * Whether the page waits for its words. What a page draws outside its own
 * tree, before `inPageLanguage` is asked, waits as well: the cookie banner
 * (src/components/ConsentBanner.tsx), which would show in English first.
 */
export function pageWordsPending(): boolean {
  return pending[0]()
}

let underway = false

/**
 * Whether this page's words are still on their way, the page drawn in
 * English meanwhile or not. A file of theirs that is missing is no reason to
 * load the app again (src/lib/chunk-load-recovery.ts).
 */
export function pageWordsUnderway(): boolean {
  return underway
}

/** What the visitor chose on this device, as it is stored. */
function storedChoice(): string {
  try {
    return localStorage.getItem(CHOICE_KEY) ?? ''
  } catch {
    // A browser that lets the page keep nothing has kept no choice.
    return ''
  }
}

/**
 * The language this page would open in now, by what it offers: the header's
 * order. The language of an address of its own (`/es/...`, once there is
 * one) would come before the others.
 */
export function wantedPageLocale(): Locale {
  return resolveLocale([storedChoice(), ...navigator.languages], pageLocales())
}

/**
 * Draw a page in its visitor's language: at once in English, and in any
 * other once its words are there, or the wait is over.
 *
 * @param page the page's name in page-languages.ts
 * @param draw what the page's first file does to draw it
 * @param title the document's title out of the page's messages, where it has
 *   them: the title in the document itself is English
 */
export function inPageLanguage(
  page: WebPage,
  draw: () => void,
  title?: () => string,
): void {
  if (!PAGES_IN_LANGUAGES) {
    draw()
    return
  }
  here = page
  const language = wantedPageLocale()
  if (language === 'en') {
    draw()
    return
  }

  let drawn = false
  const show = (): void => {
    if (drawn) return
    drawn = true
    pending[1](false)
    draw()
  }
  pending[1](true)
  underway = true
  const late = setTimeout(show, PAGE_WORDS_DEADLINE_MS)
  void import('@/lib/page-words')
    .then(({ showPageIn }) => showPageIn(page, language, title))
    .catch((error: unknown) => {
      console.warn(
        `[i18n] this page's "${language}" words did not arrive; it stays in English`,
        error,
      )
    })
    .then(() => {
      underway = false
      clearTimeout(late)
      show()
    })
}
