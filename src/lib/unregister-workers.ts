// ============================================================
// unregister-workers — a restart never waits for an install
// ============================================================
//
// `unregister()` answers only once an install under way is over, in Safari's
// engine as in Chromium (measured 1 Jan 2027: pressed one second into an
// install of 20, it answered after 19). Ours downloads the first screen and
// the languages in use, so on a slow line a restart in the first seconds of
// a visit, or while a new build comes in, stood there until that was done.
//
// The browser keeps the request either way, also after the page has left. So
// the wait is only worth a moment, for the ordinary case where the answer
// comes at once.

/** How long a restart waits for the browser's answer. */
export const UNREGISTER_PATIENCE_MS = 1_500

/**
 * Ask the browser to let these workers go. True once they are gone, false
 * where it has not answered in time. Until they go, an active worker still
 * answers this page's reload from its cache.
 */
export async function unregisterWorkers(
  workers: readonly Pick<ServiceWorkerRegistration, 'unregister'>[],
): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const patience = new Promise<boolean>((resolve) => {
    timer = setTimeout(() => resolve(false), UNREGISTER_PATIENCE_MS)
  })
  const gone = Promise.all(workers.map((worker) => worker.unregister()))
  try {
    return await Promise.race([gone.then(() => true), patience])
  } finally {
    clearTimeout(timer)
  }
}
