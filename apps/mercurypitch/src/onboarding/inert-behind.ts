// ============================================================
// inertBehind: the app behind a full-screen layer, out of reach while it is up
// ============================================================
//
// The onboarding's layer is a modal dialog over the whole app, but
// aria-modal alone keeps neither a keyboard's Tab nor every screen reader's
// swipe inside it. So while it is up, everything drawn before it is inert:
// each element that comes before the layer, or before any element holding
// it, up to the body. What is drawn after it stays in reach: the shell's
// sheets (Keep, the Cloud offer, sign-in) and the dialogs portalled to the
// end of the body come up over the layer and answer for it.
//
// Whatever is drawn before it while it is up (a route change under it) is
// made inert as it lands. Giving it back undoes only what this made inert,
// once: an element already inert, or made inert by somebody else since,
// stays as it is.

/** Elements that draw nothing: left alone. */
const DRAWS_NOTHING = new Set(['SCRIPT', 'STYLE', 'LINK', 'META', 'TEMPLATE'])

/** Makes the app behind `layer` inert; the returned call gives it back. */
export function inertBehind(layer: HTMLElement): () => void {
  const made = new Set<HTMLElement>()
  const observers: MutationObserver[] = []
  let given = false

  const quiet = (element: Element): void => {
    if (!(element instanceof HTMLElement) || DRAWS_NOTHING.has(element.tagName))
      return
    if (element.inert || made.has(element)) return
    element.inert = true
    made.add(element)
  }

  /** Every element before `held` among its parent's children. */
  const before = (held: Element): void => {
    let at = held.previousElementSibling
    while (at !== null) {
      quiet(at)
      at = at.previousElementSibling
    }
  }

  for (
    let held: Element = layer;
    held.parentElement !== null && held !== document.body;
    held = held.parentElement
  ) {
    const parent = held.parentElement
    const kept = held
    before(kept)
    const observer = new MutationObserver(() => {
      if (!given && kept.parentElement === parent) before(kept)
    })
    observer.observe(parent, { childList: true })
    observers.push(observer)
  }

  return () => {
    if (given) return
    given = true
    for (const observer of observers) observer.disconnect()
    for (const element of made) {
      if (element.inert) element.inert = false
    }
    made.clear()
  }
}
