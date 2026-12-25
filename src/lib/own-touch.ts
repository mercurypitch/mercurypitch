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
// buttons in it (a cancelled touch makes no click), and not for one a finger
// scrolls.

/** Keeps every finger that lands on `surface` for the page alone. */
export function ownTouch(surface: HTMLElement): void {
  let finger = false
  surface.addEventListener(
    'pointerdown',
    (event) => {
      finger = event.pointerType === 'touch'
    },
    { capture: true },
  )
  // Not delegated: a browser makes a touchstart listener on the document
  // passive, and a passive one cancels nothing.
  surface.addEventListener(
    'touchstart',
    (event) => {
      // A screen reader's press may come as a touch with no pointer before
      // it, and has to stay a click.
      if (finger && event.cancelable) event.preventDefault()
      finger = false
    },
    { passive: false },
  )
}
