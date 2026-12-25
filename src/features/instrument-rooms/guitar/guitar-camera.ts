// ============================================================
// Guitar camera: the neck fitted to the screen it is on
// ============================================================
//
// Guitar Night frames its highway for a desk and lets a player turn it. Here
// it has to fill whatever a phone gives it: the line the notes land on takes
// most of the width, high enough for a held note and the strings' names under
// it, and the far end stops below the header. Those three were solved for each
// shape of screen below, and a shape between two of them stands between their
// cameras.

import type { CameraState } from '@/features/guitar-tab-3d/renderer/camera'

/** Width over height, then the camera's pitch, distance and height. */
const FITS: readonly (readonly [number, number, number, number])[] = [
  [0.5, 0.675, 28.81, 5.05],
  [0.65, 0.587, 24.81, 2.99],
  [0.9, 0.506, 20.66, 1.33],
  [1.3, 0.452, 17.57, 0.27],
  [1.8, 0.414, 15.32, -0.42],
  [2.2, 0.396, 14.25, -0.73],
  [2.6, 0.383, 13.51, -0.95],
  [3, 0.375, 12.97, -1.1],
  [3.4, 0.367, 12.49, -1.24],
]

export function neckCamera(aspect: number): CameraState {
  const first = FITS[0]!
  const last = FITS[FITS.length - 1]!
  const shape = Math.min(last[0], Math.max(first[0], aspect))
  const after = Math.max(
    1,
    FITS.findIndex(([at]) => at >= shape),
  )
  const [low, high] = [FITS[after - 1]!, FITS[after]!]
  const part = (shape - low[0]) / (high[0] - low[0])
  const between = (at: 1 | 2 | 3): number =>
    low[at] + (high[at] - low[at]) * part
  return {
    yaw: 0,
    pitch: between(1),
    radius: between(2),
    target: [0, between(3), -8],
  }
}
