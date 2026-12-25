// ============================================================
// A finger on an instrument plays, and does nothing else
// ============================================================
//
// iOS takes a finger that stays down for the wish to select: it picks a word
// and opens Copy and Look Up. `user-select: none` keeps it from the text it is
// said of. A cancelled `touchstart` keeps the gesture from starting at all,
// and the page still gets every pointer event of the finger. A cancelled
// pointerdown does not do it.
//
// For what is held or slid on: keys, strings, faders. Not for a surface with
// buttons in it, and not for one a finger scrolls: a cancelled touch makes no
// click. VoiceOver's double tap makes none either then. It comes as a pointer
// that goes down and up in one moment, so what it plays has to last from that
// (WebKit, AccessibilityObject::press, Dec 2026).

/** Keeps every finger that lands on `surface` for the page alone. */
export function ownTouch(surface: HTMLElement): void {
  const down = new Set<number>()
  surface.addEventListener(
    'pointerdown',
    (event) => {
      if (event.pointerType !== 'mouse') down.add(event.pointerId)
    },
    { capture: true },
  )
  const lifted = (event: PointerEvent): void => {
    down.delete(event.pointerId)
  }
  surface.addEventListener('pointerup', lifted, { capture: true })
  surface.addEventListener('pointercancel', lifted, { capture: true })
  // Not delegated: a browser makes a touchstart listener on the document
  // passive, and a passive one cancels nothing.
  surface.addEventListener(
    'touchstart',
    (event) => {
      // A touch with no pointer is no finger, and may become a click.
      if (down.size > 0 && event.cancelable) event.preventDefault()
    },
    { passive: false },
  )
}
