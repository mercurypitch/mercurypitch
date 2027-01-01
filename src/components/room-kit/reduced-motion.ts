// ============================================================
// Reduced motion: the one reading a premium room takes
// ============================================================
//
// The app reads the phone's own setting, `prefers-reduced-motion`, where
// it is asked (no setting of its own). Long note asks in three places:
// Merc's moves (no drop, hop or jumping cheer), the layout's glide and the
// demo's pulses.

function reducedMotionList(): MediaQueryList | null {
  return typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null
}

/** The singer's phone asks for less motion. */
export const prefersReducedMotion = (): boolean =>
  reducedMotionList()?.matches === true

/**
 * The same, for something that asks in every frame: a new list each time is
 * slow, and one that is kept stays up to date.
 */
export function watchReducedMotion(): () => boolean {
  const list = reducedMotionList()
  return () => list?.matches === true
}
