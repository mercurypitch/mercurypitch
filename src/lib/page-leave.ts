// ============================================================
// Leaving for a page of its own, by a real link
// ============================================================
//
// A link to another document (the Ear Quiz) can take seconds to answer, and
// the page it is on lives until it does. WebKit drops the loads that are under
// way the moment the link is followed, and a dropped load looks like a file
// that is gone. So:
//
// - Nothing reloads by itself while the page is leaving, for a reload cancels
//   the way to the link. The two that do (chunk-load-recovery.ts and
//   StaleBuildRecovery) ask here.
// - What is drawn stays drawn. A surface closed first would set the app behind
//   it loading (Home's tour chip was), only to have it dropped. It is closed
//   when the page is shown again, because Back can bring it as it was left.

/** How long after a press a failed load is put down to leaving. The browser
 *  drops them at once; a link that never answers gets no longer. */
export const LEAVING_MS = 10_000

let leftAt: number | null = null

/** The page is on its way to another document. */
export function noteLeaving(at: number = Date.now()): void {
  leftAt = at
}

/** The page is here after all: Back brought it as it was left. */
export function forgetLeaving(): void {
  leftAt = null
}

/** When the page was last left, for telling one leave from another. */
export const lastLeave = (): number | null => leftAt

export function isLeaving(at: number = Date.now()): boolean {
  return leftAt !== null && at >= leftAt && at - leftAt < LEAVING_MS
}

/** Whether a press on a link leaves this page, and does not open a tab. */
export function opensHere(event: MouseEvent): boolean {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  )
}

/** Whether a press is on its way to another document in this tab. */
export function leavesThePage(event: MouseEvent): boolean {
  if (event.defaultPrevented || !opensHere(event)) return false
  const link =
    event.target instanceof Element ? event.target.closest('a[href]') : null
  if (!(link instanceof HTMLAnchorElement)) return false
  if (link.hasAttribute('download')) return false
  if (link.target !== '' && link.target !== '_self') return false
  if (!/^https?:$/u.test(link.protocol)) return false
  return link.href.split('#')[0] !== window.location.href.split('#')[0]
}

/** Calls `act` once, when Back brings this page as it was left. A page that
 *  is loaded anew never calls it. Returns what takes it back. */
export function onShownAgain(act: () => void): () => void {
  const shown = (event: PageTransitionEvent): void => {
    if (!event.persisted) return
    window.removeEventListener('pageshow', shown)
    act()
  }
  window.addEventListener('pageshow', shown)
  return () => window.removeEventListener('pageshow', shown)
}
