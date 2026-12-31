// ============================================================
// Server words: what the account's calls say, in the app's language
// ============================================================
//
// The website shares the modules that call our servers, and most of its
// pages load them first, in English for most of their visitors. So those
// modules hold the English alone and take the words of another language from
// outside. The shell is what hands them in, once, for as long as it is up
// (a page of the website in another language does in
// src/lib/service-words.ts):
//
//   a failure          no-answer-copy.ts `sayFailures`, for every screen
//                      that draws one with `failureLine`
//   a session's end    account-error.ts `sayAccountNotices`, for the notices
//                      that it expired, or that the account is suspended
//   no server          api-fetch.ts `sayApiUnreachable`, for the notice that
//                      ours are out of reach. On a first launch with no
//                      network that notice says what still works instead
//                      (alley-welcome.ts), in English too
//
// A failure is written where it is drawn, so its line follows a change of
// language. A notice is written once, as it is raised.

import { sayApiUnreachable } from '@/db/api-fetch'
import { sayAccountNotices } from '@/lib/account-error'
import { accountLineWords, failureWords } from '@/lib/failure-words'
import { sayFailures } from '@/lib/no-answer-copy'
import { firstLaunchOfflineWords } from '../alley/alley-welcome'

/** Hand the words in, until the returned release is called. */
export function installServerWords(): () => void {
  const releases = [
    sayFailures(failureWords),
    sayAccountNotices(accountLineWords),
    sayApiUnreachable(
      () => firstLaunchOfflineWords() ?? accountLineWords('unreachable'),
    ),
  ]
  return () => {
    for (const release of releases) release()
  }
}
