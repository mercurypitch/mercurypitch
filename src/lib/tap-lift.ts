// ============================================================
// A screen reader's tap, told from a finger's
// ============================================================
//
// On a surface that owns its touches (own-touch.ts) VoiceOver's double tap
// makes no click. It comes as a pointer that goes down and up in one moment
// (WebKit, AccessibilityObject::press, Dec 2026), so a key that sounds for as
// long as it is held would only click.

/** A finger takes longer than this to come down and lift. */
const AT_ONCE_MS = 16
/** Browsers round their clocks. */
const ROUNDING_MS = 2

/** Tells of a lift from `surface` whether it ends a screen reader's tap. */
export function tapLifts(
  surface: HTMLElement,
): (lift: PointerEvent) => boolean {
  /** The pointers that are down, and when the page was done hearing them. */
  const down = new Map<number, number | null>()
  const taps = new WeakSet<Event>()

  surface.addEventListener(
    'pointerdown',
    (event) => {
      if (event.pointerType !== 'mouse') down.set(event.pointerId, null)
    },
    true,
  )
  surface.addEventListener('touchstart', () => {
    for (const [pointer, heard] of down)
      if (heard === null) down.set(pointer, performance.now())
  })
  surface.addEventListener(
    'pointerup',
    (event) => {
      const heard = down.get(event.pointerId) ?? null
      down.delete(event.pointerId)
      // WebKit makes a tap's lift once the press has been heard. A finger's
      // lift carries its own time, on a slow page one from before that.
      const since = heard === null ? null : event.timeStamp - heard
      if (since !== null && since > -ROUNDING_MS && since < AT_ONCE_MS)
        taps.add(event)
    },
    true,
  )
  surface.addEventListener(
    'pointercancel',
    (event) => {
      down.delete(event.pointerId)
    },
    true,
  )
  return (lift) => taps.has(lift)
}
