// Page age: whether the site has moved on since this page was opened
//
// A page keeps the build it was opened with. After a release, files it has not
// asked for yet are gone, and the site answers for them with its start page.

/** An answer later than this is no help to somebody who waits. */
const ANSWER_WITHIN_MS = 5_000

/** The scripts a page starts with. Some of them outlive a release unchanged. */
const startScripts = (): string[] =>
  [...document.querySelectorAll('script[type="module"][src^="/assets/"]')].map(
    (script) => script.getAttribute('src') ?? '',
  )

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
    return startScripts().some((src) => !now.includes(src))
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}
