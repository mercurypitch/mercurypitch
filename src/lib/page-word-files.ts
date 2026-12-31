// ============================================================
// The files a page's words come in
// ============================================================
//
// A BUILD OF THE WEBSITE WRITES THIS MODULE ANEW (tools/page-words.ts), and
// so does its dev server: `loadPageWords` then asks for the files that hold
// the page's catalogs in that language, `i18n-<language>-base` and one of the
// page's own, whose content follows the imports of the page's first file.
//
// What stands here is what a unit test gets, which has no build: every
// catalog of the surfaces that are defined so far.

import { loadLocale } from '@/lib/i18n/copy'
import type { Locale } from '@/lib/i18n/locale'
import type { WebPage } from '@/lib/i18n/page-languages'

/** Load every word a page can draw in a language. Rejects where one file of them does not arrive. */
export function loadPageWords(
  _page: WebPage,
  language: Locale,
): Promise<unknown> {
  return loadLocale(language)
}
