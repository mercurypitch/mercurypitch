// The neck fills the screen on every shape a phone or a tablet has, with room
// for the names over it and under it: measured through the renderer's own
// camera, in pixels.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { CameraState } from '@/features/guitar-tab-3d/renderer/camera'
import { cameraBasis, cameraEye, clampCamera, FIELD_OF_VIEW, } from '@/features/guitar-tab-3d/renderer/camera'
import { TAB_FLOOR_DEPTH, tabStringLaneX, } from '@/features/guitar-tab-3d/renderer/canvas2d/highway-geometry'
import { neckCamera } from './guitar-camera'

/** Where a point lands in a box of this size, in pixels. */
function seen(
  camera: CameraState,
  width: number,
  height: number,
  point: number[],
) {
  const eye = cameraEye(camera)
  const { forward, right, up } = cameraBasis(camera)
  const to = point.map((value, at) => value - eye[at]!)
  const along = (axis: readonly number[]) =>
    to.reduce((sum, value, at) => sum + value * axis[at]!, 0)
  const reach = along(forward) * Math.tan(FIELD_OF_VIEW / 2)
  return {
    x: width / 2 + (along(right) / reach) * (height / 2),
    y: height / 2 - (along(up) / reach) * (height / 2),
  }
}

const read = (path: string): string =>
  readFileSync(`src/features/instrument-rooms/${path}`, 'utf8')
/** What the room keeps free under a notch: upright, then sideways. */
const [UPRIGHT = Number.NaN, SIDEWAYS = Number.NaN] = [
  ...read('ui/room-ui.module.css').matchAll(
    /--room-top: calc\(.* \+ (\d+)px\);/gu,
  ),
].map(([, height]) => Number(height))
/** Where the neck's box begins: under the header, or at the screen's edge. */
const UNDER_HEADER =
  /\.neck \{[^}]*inset: ([^;]+);/u
    .exec(read('guitar/guitar-room.module.css'))?.[1]
    ?.startsWith('var(--room-top)') === true

describe('the neck on the screen', () => {
  // The screen, its notch and home indicator, and what stands under the neck:
  // the fret strip and the transport, with a line about the microphone where
  // there is one.
  it.each([
    ['the smallest phone upright', 320, 568, 20, 0, 122],
    ['a small phone upright', 360, 640, 24, 0, 122],
    ['a small phone upright, with that line', 360, 640, 24, 0, 164],
    ['a small iPhone upright', 375, 667, 20, 0, 122],
    ['an iPhone upright', 393, 852, 59, 34, 122],
    ['a narrow foldable upright', 344, 882, 24, 0, 122],
    ['an iPad upright', 820, 1180, 24, 20, 122],
    ['an iPad sideways', 1180, 820, 24, 20, 122],
    ['the smallest phone sideways', 568, 320, 0, 0, 110],
    ['the smallest phone sideways, with that line', 568, 320, 0, 0, 133],
    ['a small phone sideways', 640, 360, 0, 0, 110],
    ['an iPhone sideways', 852, 393, 0, 21, 110],
    ['an iPhone sideways, with that line', 852, 393, 0, 21, 133],
    ['a long phone sideways', 960, 412, 0, 0, 110],
  ])(
    'fills %s and covers no name',
    (_name, width, screen, notch, home, foot) => {
      const header =
        notch + (width > screen && screen <= 520 ? SIDEWAYS : UPRIGHT)
      const top = UNDER_HEADER ? header : 0
      const height = screen - home - foot - top
      const camera = clampCamera(neckCamera(width, height))
      const edge = tabStringLaneX(0, 6, false)
      const left = seen(camera, width, height, [edge, 0.18, 0])
      const right = seen(camera, width, height, [-edge, 0.18, 0])
      const end = seen(camera, width, height, [0, 0.18, -TAB_FLOOR_DEPTH])

      const share = (right.x - left.x) / width
      expect(share).toBeGreaterThan(0.67)
      // Room beside the outer strings for half a note.
      expect(share).toBeLessThan(0.85)
      // A chord's name is drawn 9 to 25 px over its notes (Canvas2dTabRenderer).
      // Upright, two lines of 20 px about the song stand under the header.
      const lines = screen > width ? 40 : 0
      expect(top + end.y - 25).toBeGreaterThanOrEqual(header + lines)
      // Half a note, 4 px and a string's name fit under the line.
      expect(height - left.y).toBeGreaterThanOrEqual(36)
      // And what is left is the neck's: more than a third of its box.
      expect(left.y - end.y).toBeGreaterThan(height / 3)
    },
  )
})
