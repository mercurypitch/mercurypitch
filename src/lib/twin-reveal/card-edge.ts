// ============================================================
// Card edge — the light in the side of the card
// ============================================================
//
// The side lies between the singer's range and their twin, so it carries a
// light from each: the singer's gold rises from its foot, the twin's violet
// comes down from its top, and they meet at the notes both have just as the
// card stands on its edge. How far they have come depends on the card's angle
// alone, so the light follows the hand, forwards and back.

import type { NoteSpan } from './card-keys'
import { noteY, SHEET_HEIGHT } from './card-keys'
import { CARD_WIDTH, EYE } from './card-mesh'
import { clamp, ease } from './reveal-clock'

export interface EdgeLight {
  /** The long side toward the eye: -1 the one the piano stands at on the
   *  twin's face, 1 the one across from it. */
  readonly side: -1 | 1
  /** How squarely it faces the eye: 0 out of sight, 1 fully. */
  readonly facing: number
  /** How far each light still is from where they meet, in card heights. */
  readonly gap: number
  /** How brightly they meet, 0 to 1. */
  readonly flash: number
}

/** The gap on a card that shows a face. */
const WIDEST_GAP = 0.56
/** The flash begins with this much of it left. */
const FLASH_GAP = 0.1

/**
 * The light in the side of a card turned by `yaw` degrees that stands `aside`
 * of the stage's middle, in card heights to the left. `still` is motion
 * switched off: the lights stand together at every angle, and none runs.
 */
export function edgeLight(
  yaw: number,
  aside: number,
  still: boolean,
): EdgeLight {
  // A card left of the middle has to turn that much further to its edge.
  const toEye = (Math.atan2(aside, EYE) * 180) / Math.PI
  const round = (((yaw - toEye) % 360) + 360) % 360
  // From a face at 0 by the edge at 90 to the other face at 180.
  const turn = round % 180
  const away = Math.hypot(EYE, aside)
  const half = CARD_WIDTH / 2
  const sine = Math.sin((turn * Math.PI) / 180)
  // Seen from the side itself, which is half a card's width off the middle.
  const facing =
    (sine * away - half) /
    Math.sqrt(away * away - 2 * sine * away * half + half * half)
  const gap = still ? 0 : Math.abs(turn / 90 - 1) * WIDEST_GAP
  return {
    side: round < 180 ? -1 : 1,
    facing: Math.max(0, facing),
    gap,
    flash: clamp(1 - gap / FLASH_GAP, 0, 1) ** 2,
  }
}

/** While the clock turns it, a card up to this height in CSS pixels has all of
 *  its light (every phone's), and one from NO_SHINE on has none. */
const FULL_SHINE = 640
const NO_SHINE = 1500

/**
 * How brightly the side shines in a card `height` CSS pixels tall that has
 * settled this far, from 0 (it turns) to 1 (it rests). The last whirl shows the
 * edge three times within a second. In full light and with a bright portrait, a
 * card as big as a large tablet's then flashes more often than the three times a
 * second that WCAG 2.3.1 allows, and one from about 1,400 px on does so with next
 * to no light in its side. So the bigger the card, the less it shines until it
 * rests; a hand that turns it then has all of the light. It hangs on no speed:
 * the light would sink and flare up again in the middle of a turn.
 */
export const edgeShine = (height: number, settle: number): number =>
  1 - ease(FULL_SHINE, NO_SHINE, height) * (1 - settle)

/** Where the two lights meet, up from the card's middle in card heights: at
 *  the middle of the notes that the singer and the voice type have in common. */
export function meetingHeight(range: NoteSpan, band: NoteSpan): number {
  const low = Math.max(range.low, band.low)
  const high = Math.min(range.high, band.high)
  return 0.5 - noteY((low + high) / 2) / SHEET_HEIGHT
}
