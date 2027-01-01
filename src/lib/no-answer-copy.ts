// ============================================================
// No answer — what a person reads when our servers did not answer
// ============================================================
//
// fetchWithDeadline (src/db/api-fetch.ts) ends a call that got no answer by
// its deadline with an ApiDeadlineError, and refuses one made while the API
// is out of reach with an ApiUnreachableError. Their messages are written for
// the console: an address and a number of milliseconds. Shown as they were, a
// stem split ended in "Splitting the instrumental failed: No answer from
// https://… within 15000 ms" (28 Nov 2026).
//
// So a surface that shows a failure to a person asks here first. The errors
// are known by name, as isNetworkError knows them (global-error-handler.ts):
// this module imports nothing, so it adds no other module to a page.
//
// In another language than English a failure needs words this module does not
// have. The native shell hands them in (`sayFailures`), and so does a page of
// the website in another language (service-words.ts). One in English loads
// none of them.

/** What a person reads when one of our servers did not answer. */
export const NO_ANSWER_TEXT =
  "Couldn't reach Mercury Pitch's servers. Check your connection and try again."

/**
 * Whether a failure is a call to our servers that got no answer by its
 * deadline, or one not sent because a recent call got none.
 */
export function isNoAnswer(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error.name === 'ApiDeadlineError' || error.name === 'ApiUnreachableError')
  )
}

/**
 * Whether a failed call reached no server of ours: one of the two above, or
 * what fetch() throws where there is no network. That is a TypeError in the
 * browser's own words, "Failed to fetch" in Chrome and "Load failed" on an
 * iPhone, which tell a person nothing.
 */
export function reachedNobody(error: unknown): boolean {
  return isNoAnswer(error) || error instanceof TypeError
}

/**
 * Whether a failure's message is the data layer's own: the status and the
 * address of a request our servers refused, "ServerAdapter: 403 on https://…"
 * (CloudRequestError in server-adapter.ts, known by name like the two above).
 */
function isForTheConsole(error: unknown): boolean {
  return error instanceof Error && error.name === 'CloudRequestError'
}

/**
 * What a failure says in the app's language, or null where the English below
 * says it. `fallback` is the line of the screen that asks, for a failure
 * these words know nothing of.
 */
export type FailureWords = (error: unknown, fallback?: string) => string | null

let words: FailureWords | undefined

/** Give failures their words, until the returned release is called. */
export function sayFailures(next: FailureWords): () => void {
  words = next
  return () => {
    if (words === next) words = undefined
  }
}

/** A call that got no answer, in the app's language. */
function noAnswerText(error: unknown): string {
  return words?.(error) ?? NO_ANSWER_TEXT
}

/**
 * The text of a failure: that our servers did not answer, else the error's
 * own message, else `fallback` when it has none. The message is whatever was
 * thrown, English in most cases, and some callers go by what it says (a
 * song's separation, a Drive sync). A screen that only draws the failure
 * asks `failureLine`.
 */
export function failureText(error: unknown, fallback: string): string {
  if (isNoAnswer(error)) return noAnswerText(error)
  if (error instanceof Error && error.message !== '') return error.message
  return fallback
}

/**
 * The line a screen draws for a call to our servers that failed. In English
 * it is `failureText`, and `NO_ANSWER_TEXT` where the call reached nobody; in
 * another language it is the app's words for it, and never the English of a
 * server. The browser's own words are drawn in no language, and neither are
 * the data layer's. `fallback` is the screen's own line, in the app's
 * language, for a failure nothing else is known of.
 *
 * Read it where the line is drawn, from the error the screen kept, so the
 * line follows a change of language.
 */
export function failureLine(error: unknown, fallback?: string): string {
  const said = words?.(error, fallback) ?? null
  if (said !== null) return said
  if (reachedNobody(error)) return NO_ANSWER_TEXT
  if (fallback !== undefined && isForTheConsole(error)) return fallback
  return failureText(error, fallback ?? String(error))
}

/**
 * Throw a failure on, with a call our servers did not answer put in the words
 * a person reads (the original kept as its cause). For a module loaded after
 * a press whose failures reach a surface that shows a message as it is: the
 * surface then needs nothing from here, which keeps this module off that
 * page's first paint (scripts/assert-drum-night-bundle.mjs).
 */
export function rethrowWithNoAnswerText(error: unknown): never {
  if (isNoAnswer(error)) throw new Error(noAnswerText(error), { cause: error })
  throw error
}
