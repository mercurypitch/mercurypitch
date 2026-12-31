// ============================================================
// Party page return — one signal for a phone or TV page back in front
// ============================================================
//
// After a lock screen, an app switch or the back button, browsers differ in
// which event they send, so each of them counts. One return can bring several.

/** Calls `onReturn` whenever the page is in front again. Returns the way to
 * stop. */
export function watchReturns(onReturn: () => void): () => void {
  const onFront = (): void => {
    if (document.visibilityState === 'visible') onReturn()
  }
  // The first one is the page's own start, not a return to it.
  const onShow = (event: PageTransitionEvent): void => {
    if (event.persisted) onFront()
  }
  document.addEventListener('visibilitychange', onFront)
  window.addEventListener('pageshow', onShow)
  window.addEventListener('focus', onFront)
  return () => {
    document.removeEventListener('visibilitychange', onFront)
    window.removeEventListener('pageshow', onShow)
    window.removeEventListener('focus', onFront)
  }
}
