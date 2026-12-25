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

/** How long a page may take to leave: a failed load is put down to leaving for
 *  no longer than this, and a page still here after it is not leaving. The
 *  browser drops its loads at once; this is for a link that never answers and
 *  a reload that is called off. */
export const LEAVING_MS = 10_000

let leftAt: number | null = null
let leave = 0

/** The page is on its way to another document. A second press on the way out
 *  is the same leave, and its time begins again. */
export function noteLeaving(at: number = Date.now()): void {
  if (!isLeaving(at)) leave += 1
  leftAt = at
}

/** The page is here after all: Back brought it as it was left. */
export function forgetLeaving(): void {
  leftAt = null
}

/** Which leave was the last one, for telling one from another. */
export const lastLeave = (): number => leave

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

/** Goes to another document from code. What can be a link is one instead. */
export function leaveFor(href: string): void {
  noteLeaving()
  try {
    window.location.assign(href)
  } catch (refused) {
    forgetLeaving()
    throw refused
  }
}

/** Hears the links that leave this page, and Back bringing it as it was left.
 *  For the pages of their own that can show StaleBuildRecovery; the app's
 *  chunk-load-recovery.ts hears both itself. */
export function hearLinks(): void {
  window.addEventListener('click', (event) => {
    if (leavesThePage(event)) noteLeaving()
  })
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) forgetLeaving()
  })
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
