// The neck fills the screen on every shape a phone or a tablet has: measured
// through the renderer's own camera, not from the table.
import { describe, expect, it } from 'vitest'
import type { CameraState } from '@/features/guitar-tab-3d/renderer/camera'
import { cameraBasis, cameraEye, clampCamera, } from '@/features/guitar-tab-3d/renderer/camera'
import { TAB_FLOOR_DEPTH, tabStringLaneX, } from '@/features/guitar-tab-3d/renderer/canvas2d/highway-geometry'
import { neckCamera } from './guitar-camera'

/** The renderer's field of view, top to bottom. */
const FIELD = (55 * Math.PI) / 180

/** Where a point lands, as shares of the width and the height. */
function seen(camera: CameraState, aspect: number, point: number[]) {
  const eye = cameraEye(camera)
  const { forward, right, up } = cameraBasis(camera)
  const to = point.map((value, at) => value - eye[at]!)
  const along = (axis: readonly number[]) =>
    to.reduce((sum, value, at) => sum + value * axis[at]!, 0)
  const far = along(forward)
  const reach = far * Math.tan(FIELD / 2)
  return {
    x: along(right) / (reach * aspect) / 2 + 0.5,
    y: 0.5 - along(up) / reach / 2,
  }
}

describe('the neck on the screen', () => {
  it.each([
    ['a small phone upright', 360 / 440],
    ['an iPhone upright', 393 / 640],
    ['an iPad upright', 820 / 1040],
    ['an iPad sideways', 1180 / 700],
    ['a small phone sideways', 640 / 250],
    ['an iPhone sideways', 852 / 283],
    ['a long phone sideways', 960 / 270],
  ])('fills %s', (_name, aspect) => {
    const camera = clampCamera(neckCamera(aspect))
    const edge = tabStringLaneX(0, 6, false)
    const left = seen(camera, aspect, [edge, 0.18, 0])
    const right = seen(camera, aspect, [-edge, 0.18, 0])
    const end = seen(camera, aspect, [0, 0.18, -TAB_FLOOR_DEPTH])
    const width = right.x - left.x
    expect(width).toBeGreaterThan(0.66)
    // Room beside the outer strings for half a note.
    expect(width).toBeLessThan(0.88)
    // Under the header, and over the strings' names.
    expect(end.y).toBeGreaterThan(0.17)
    expect(end.y).toBeLessThan(0.24)
    expect(left.y).toBeGreaterThan(0.82)
    expect(left.y).toBeLessThan(0.89)
  })
})
