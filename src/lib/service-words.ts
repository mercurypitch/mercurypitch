// ============================================================
// Service words: what our servers send or fail to, on a page of the website
// in another language
// ============================================================
//
// The modules that call our servers hold the English alone and take the words
// of another language from outside, as most pages load them first, in English
// for most visitors:
//
//   a failure          no-answer-copy.ts `sayFailures`, for every place that
//                      draws one with `failureLine`
//   a session's end    account-error.ts `sayAccountNotices`, for the notices
//                      that it expired, or that the account is suspended
//   no server          api-fetch.ts `sayApiUnreachable`, for the notice that
//                      ours are out of reach
//   a mark             mark-words.ts `loadMarkWords`, for the names of the
//                      badges, the achievements and the Legends
//
// They come with the page's language (page-words.ts), once, whether or not a
// window that shows them ever opens. This is a file of its own so that a page
// asks for it beside its words, not before them: small pages have not loaded
// every module that is told here. The phone's app has a way of its own
// (apps/mercurypitch/src/shell/server-words.ts).

import { sayApiUnreachable } from '@/db/api-fetch'
import { sayAccountNotices } from '@/lib/account-error'
import { accountLineWords, failureWords } from '@/lib/failure-words'
import { loadMarkWords } from '@/lib/mark-words'
import { sayFailures } from '@/lib/no-answer-copy'

/**
 * Hand the services their words, for as long as the page is open. Whoever
 * calls this has loaded the marks' table: `loadMarkWords` would go on without
 * it, and the page show the names of its badges in English.
 */
export async function sayServiceWords(): Promise<void> {
  sayFailures(failureWords)
  sayAccountNotices(accountLineWords)
  sayApiUnreachable(() => accountLineWords('unreachable'))
  await loadMarkWords()
}
