// ============================================================
// Party cheer light — the colour each guest cheers in
// ============================================================

import type { Rgb } from './fireworks'
import { LIGHT } from './fireworks'

/** Far apart, as the first few guests get them in this order. */
const COLORS: readonly Rgb[] = [
  LIGHT.blue,
  LIGHT.pink,
  LIGHT.gold,
  LIGHT.teal,
  LIGHT.violet,
  LIGHT.white,
]

/** The light of a guest (g1, g2 and so on), the same on their phone and on the
 * TV, so that they know theirs when it comes up there. */
export function lightOf(guestId: string): Rgb {
  const n = parseInt(guestId.slice(1), 10)
  return COLORS[(n > 0 ? n - 1 : 0) % COLORS.length] ?? LIGHT.blue
}
