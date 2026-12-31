// ============================================================
// A page of the website in another language than English
// ============================================================
//
// What `inPageLanguage` (src/lib/i18n/page-language.ts) loads for a visitor
// who reads a page in another language, and for nobody else. Three things
// come with a language:
//
//   the page's words     every catalog of every surface the page can draw,
//                        now or later, in one file or two
//                        (page-word-files.ts). A part of the page that comes
//                        in a chunk of its own finds its words registered
//                        already, and never shows in English first
//   the services' words  the lines of a failed call and of a session's end,
//                        which no window needs to be open for
//                        (service-words.ts)
//   the marks' table     what the server sends in English by name: the
//                        badges, the achievements and the Legends
//                        (mark-table.ts)
//
// The language is shown once all of the page's words are there, never with a
// part of them: a file that does not arrive rejects, and leaves the page
// whole in English.
//
// All of them are asked for at once, so this file imports nothing that a page
// has not loaded already: the page would wait for it before it asks. It
// stands beside src/lib/i18n and not in it, as every page loads that folder's
// chunk before its first frame.

import type { Locale } from '@/lib/i18n/locale'
import { setAppLocale } from '@/lib/i18n/locale'
import type { WebPage } from '@/lib/i18n/page-languages'
import { loadPageWords } from '@/lib/page-word-files'

/**
 * Show this page in a language, once its words are there. Rejects, with
 * nothing changed, where one of its files does not arrive.
 *
 * @param title the document's title out of the page's messages, if it has them
 */
export async function showPageIn(
  page: WebPage,
  language: Locale,
  title?: () => string,
): Promise<void> {
  const [{ sayServiceWords }] = await Promise.all([
    import('@/lib/service-words'),
    import('@/lib/mark-table'),
    loadPageWords(page, language),
  ])
  await sayServiceWords()
  setAppLocale(language)
  document.documentElement.lang = language
  if (title !== undefined) document.title = title()
}
