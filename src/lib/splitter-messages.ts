// ============================================================
// Splitter messages: what a person reads when it could not be set up
// ============================================================
//
// The worker sends one of these three, and the first song's card says it in
// the page's language (own-song-upload.ts).

export const SPLITTER_NOT_LOADED_MESSAGE =
  'The download stopped. Check your connection, then try again.'

export const SPLITTER_UNAVAILABLE_MESSAGE =
  "The download isn't available right now. Try again in a few minutes."

export const SPLITTER_NOT_STARTED_MESSAGE =
  "The song couldn't be split in this browser. Reload the page and try again, or open it in another browser."

/** The storage host answered, but not with the file (fetch-progress.ts). */
const REFUSED = /^HTTP \d/u

/** What browsers say of a file that did not come, in the engine's words too. */
const NOT_LOADED =
  /network ?error|failed to fetch|load failed|dynamically imported module|importing a module script failed/i

/** Why the splitter could not be set up, for the person who waits for it. */
export function splitterSetupFailure(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error)
  if (REFUSED.test(message)) return SPLITTER_UNAVAILABLE_MESSAGE
  // One that stopped says so itself (model-download.ts).
  return message === SPLITTER_NOT_LOADED_MESSAGE || NOT_LOADED.test(message)
    ? SPLITTER_NOT_LOADED_MESSAGE
    : SPLITTER_NOT_STARTED_MESSAGE
}
