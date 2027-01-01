// Page age: whether the site has moved on since this page was opened
//
// A page keeps the build it was opened with. After a release, files it has not
// asked for yet are gone.

import { isStaleBuildError } from './stale-build-error'

export const PAGE_OUTDATED_MESSAGE =
  'This page is from an older version. Reload it and try again.'

export const PAGE_INCOMPLETE_MESSAGE =
  "Part of this page didn't load. Check your connection, then reload the page."

/** An answer later than this is no help to somebody who waits. */
const ANSWER_WITHIN_MS = 5_000

/** The scripts a page starts with. Some of them outlive a release unchanged. */
const startScripts = (): string[] =>
  [...document.querySelectorAll('script[type="module"][src^="/assets/"]')].map(
    (script) => script.getAttribute('src') ?? '',
  )

/**
 * Where the main app's service worker is in charge, a reload brings the old
 * page again until the new build is in. Asked now, it is fetched at once, and
 * "A new version of MercuryPitch is ready" shows the way.
 */
function askForNewBuild(): void {
  if (!('serviceWorker' in navigator)) return
  navigator.serviceWorker
    .getRegistration()
    .then(async (worker) => worker?.update())
    .catch(() => undefined)
}

/** True when the same address now starts another build; null without an answer. */
export async function pageIsOutdated(): Promise<boolean | null> {
  const late = new AbortController()
  const timer = setTimeout(() => late.abort(), ANSWER_WITHIN_MS)
  try {
    const answer = await fetch(window.location.pathname, {
      cache: 'no-store',
      signal: late.signal,
    })
    if (!answer.ok) return null
    const now = await answer.text()
    const outdated = startScripts().some((src) => !now.includes(src))
    if (outdated) askForNewBuild()
    return outdated
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

/**
 * What to say when `error` is a file of the page itself that did not come, and
 * `otherwise` for any other error. The browser's own words for it name the
 * file, or nothing at all. The rooms with a page of their own ask here; the
 * main app has its own recovery (chunk-load-recovery.ts).
 */
export async function missingPartMessage(
  error: unknown,
  otherwise: string,
): Promise<string> {
  if (!isStaleBuildError(error)) return otherwise
  console.warn('[page-age] a file of this page is missing:', error)
  return (await pageIsOutdated()) === true
    ? PAGE_OUTDATED_MESSAGE
    : PAGE_INCOMPLETE_MESSAGE
}
