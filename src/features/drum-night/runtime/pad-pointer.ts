// ============================================================
// What a pointer that comes down on a drum pad strikes with
// ============================================================
//
// Every finger plays, so two pads can sound together. A pad is struck as the
// pointer comes down and holds nothing: where the finger goes from there, and
// where it lifts, plays no other pad.

/**
 * A hand laid on the screen, in CSS pixels. A thumb pressed flat is about 23 mm
 * long, some 140 px on a phone, and has to play. iOS reports the longest side
 * of a contact for both of its sides.
 */
const PALM_PX = 180
/** For the many screens that measure no pressure. */
const PLAIN_PRESSURE = 0.72

/** The velocity of a strike, or null for a pointer that is none. */
export function padStrike(event: PointerEvent): number | null {
  if (event.button !== 0) return null
  if (event.width > PALM_PX || event.height > PALM_PX) return null
  const pressure = event.pressure > 0 ? event.pressure : PLAIN_PRESSURE
  return Math.round(48 + Math.min(1, pressure) * 79)
}
