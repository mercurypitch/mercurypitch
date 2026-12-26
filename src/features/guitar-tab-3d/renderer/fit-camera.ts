// ============================================================
// Fit camera: the camera that puts the neck where a host wants it
// ============================================================
//
// For a host that shows the string highway to a player who does not turn it.
// Three things are asked for: how much of the width the line takes that the
// notes land on, how far from the top the neck ends, and how far from the foot
// that line is. A camera that looks straight down the neck has three numbers
// to answer with, and fitCamera works them out.

import type { CameraState } from './camera'
import { FIELD_OF_VIEW } from './camera'
import { TAB_FLOOR_DEPTH, TAB_LANE_HEIGHT, tabStringLaneX, } from './canvas2d/highway-geometry'

export interface NeckPlace {
  /** The canvas, in CSS pixels. */
  width: number
  height: number
  /** From the top of the canvas to the far end of the neck, in pixels. */
  over: number
  /** From the line the notes land on to the foot of the canvas, in pixels. */
  under: number
  /** What the line takes of the width, from one outer string to the other. */
  share: number
}

/** Half of what the renderer sees from top to bottom, as a slope. */
const HALF_FIELD = Math.tan(FIELD_OF_VIEW / 2)
/** From the middle of the neck to an outer string. */
const HALF_NECK = Math.abs(tabStringLaneX(0, 6, false))
/** The point on the neck the camera turns around. */
const PIVOT = -8

export function fitCamera(place: NeckPlace): CameraState {
  const { width, height, over, under, share } = place
  // How far under the middle of the picture a height on the canvas is, as the
  // angle the camera sees it at.
  const angle = (y: number): number =>
    Math.atan((y / height - 0.5) * 2 * HALF_FIELD)
  const line = angle(height - under)
  const between = line - angle(over)
  // From the eye to the line, seen from the side: what makes it that wide.
  const reach =
    (HALF_NECK * height) / (share * HALF_FIELD * width) / Math.cos(line)
  // The eye, the line and the far end are a triangle with one side along the
  // neck. The law of sines gives how steeply the eye looks down at the line.
  const rise = (reach * Math.sin(between)) / TAB_FLOOR_DEPTH
  const down = between + Math.asin(Math.min(1, rise))

  const pitch = down - line
  const radius = (reach * Math.cos(down) - PIVOT) / Math.cos(pitch)
  return {
    yaw: 0,
    pitch,
    radius,
    target: [
      0,
      TAB_LANE_HEIGHT + reach * Math.sin(down) - radius * Math.sin(pitch),
      PIVOT,
    ],
  }
}
