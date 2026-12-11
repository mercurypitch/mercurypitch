// ── A deadline for a call to another service ─────────────────────────
//
// fetch has no timeout of its own: a request that waits on someone else's
// API waits as long as that API takes. Where an answer must not wait on
// one, as a deletion's must not wait on RevenueCat, Apple, Google or the mail
// service, the call runs inside withinDeadline. Past the deadline the caller
// gets `late`, and the signal the work was handed aborts it.
//
// A timer, not AbortSignal.timeout, so a test's fake clock drives it.

/** How long an account deletion waits on any one outside service. */
export const OUTBOUND_DEADLINE_MS = 5_000

/** `work`'s answer, or `late` once `ms` have passed, whichever is first.
 *  Rejects only when `work` rejects in time. */
export async function withinDeadline<T>(
  ms: number,
  late: T,
  work: (signal: AbortSignal) => Promise<T>,
): Promise<T> {
  const controller = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  const expired = new Promise<T>((resolve) => {
    timer = setTimeout(() => {
      // Settled before the abort, so the work's own AbortError, a moment
      // later, can never take its place.
      resolve(late)
      controller.abort()
    }, ms)
  })
  try {
    return await Promise.race([work(controller.signal), expired])
  } finally {
    if (timer !== undefined) clearTimeout(timer)
  }
}
