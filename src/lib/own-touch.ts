// ============================================================
// A finger on an instrument plays, and does nothing else
// ============================================================
//
// iOS takes a finger that stays down for the wish to select: it picks a word
// and opens Copy and Look Up. `user-select: none` keeps one finger from the
// text it is said of. When another finger plays over the held one, iOS still
// picks a word somewhere else on the page. A cancelled `touchstart` keeps the
// gesture from starting at all, and the page still gets every pointer event
// of the finger. A cancelled pointerdown does not do it.
//
// For what is held or slid on: keys, strings, pads. Not for a surface a
// finger scrolls, and not for buttons that wait for their click: a cancelled
// touch makes none. VoiceOver's double tap makes none either then, only a
// pointer that goes down and up at once: tap-lift.ts tells it from a finger.
//
// Kept small: Drum Night loads it before its first paint.

/** Keeps every finger that lands on `surface` for the page alone. */
export function ownTouch(surface: HTMLElement): void {
  // A finger's touchstart comes right after its pointerdown. Before the first
  // one, and after a mouse's, a touch is no finger and may become a click.
  let finger = false
  surface.addEventListener(
    'pointerdown',
    (event) => {
      finger = event.pointerType !== 'mouse'
    },
    true,
  )
  // Not delegated: a browser makes a touchstart listener on the document
  // passive, and a passive one cancels nothing.
  surface.addEventListener(
    'touchstart',
    (event) => {
      if (finger && event.cancelable) event.preventDefault()
    },
    { passive: false },
  )
}
