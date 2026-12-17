// The painted drum kit is still in both pictures, between the Piano and the
// Karaoke doors, and it is not a door. A tap that used to mean Drums has to
// mean nothing, and every other tap has to mean the door it always meant.

import { describe, expect, it } from 'vitest'
import type { DoorLayout, Opening } from './alley-geometry'
import { alleyFit, inQuad, layoutDoors, layoutScenery, pickDoor, tapBand, } from './alley-geometry'
import type { Point } from './alley-plate'
import { alleyScene } from './alley-plate'

const at = (w: number, h: number) => {
  const scene = alleyScene(w, h)
  const fit = alleyFit(scene.plate, scene.doors, w, h)
  return {
    doors: layoutDoors(scene.plate, scene.doors, w, h),
    scenery: layoutScenery(fit, scene.scenery),
  }
}

/**
 * What the alley did while the kit was a door: inside a quad wins, otherwise
 * the nearest centre with height weighed at 0.16. `kit` marks the answer
 * that was Drums.
 */
function before(p: Point, doors: readonly DoorLayout[], kit: Opening): string {
  const all: { key: string; at: Opening }[] = [
    ...doors.map((door) => ({ key: door.key as string, at: door as Opening })),
    { key: 'kit', at: kit },
  ]
  const inside = all.find((one) => inQuad(p, one.at.quad))
  if (inside !== undefined) return inside.key
  const far = (one: Opening): number =>
    (p[0] - one.cx) ** 2 + (p[1] - one.cy) ** 2 * 0.16
  return all.reduce((best, one) => (far(one.at) < far(best.at) ? one : best))
    .key
}

describe('a tap on the painted kit', () => {
  const { doors, scenery } = at(393, 852)

  it('stands where the plate paints it at 393 x 852', () => {
    expect(scenery.map((one) => one.quad)).toEqual([
      [
        [85.9, 377.7],
        [130.8, 362.2],
        [130.8, 539.7],
        [85.9, 530.8],
      ],
    ])
  })

  it('selects nothing inside the opening', () => {
    expect(pickDoor([108, 450], doors, scenery)).toBeNull()
    expect(pickDoor([90, 500], doors, scenery)).toBeNull()
    expect(pickDoor([128, 380], doors, scenery)).toBeNull()
  })

  it('selects nothing above or below the opening, where its centre is the nearest', () => {
    expect(pickDoor([108, 250], doors, scenery)).toBeNull()
    expect(pickDoor([108, 680], doors, scenery)).toBeNull()
  })

  it('leaves the gaps beside it split where they were', () => {
    // Piano's jamb is at 74.2 and the kit's at 85.9.
    expect(pickDoor([78, 450], doors, scenery)?.key).toBe('piano')
    expect(pickDoor([84, 450], doors, scenery)).toBeNull()
    // The kit's far jamb is at 130.8 and Karaoke's at 145.2.
    expect(pickDoor([139, 450], doors, scenery)).toBeNull()
    expect(pickDoor([143, 450], doors, scenery)?.key).toBe('karaoke')
  })

  it('falls to the nearest door where the plate names no scenery', () => {
    // A plate repainted without the kit lists none: its wall is then a gap
    // like any other, and the nearest door takes the tap.
    expect(pickDoor([100, 450], doors)?.key).toBe('piano')
    expect(pickDoor([120, 450], doors, [])?.key).toBe('karaoke')
  })
})

describe('every other tap', () => {
  it.each([
    ['upright', 393, 852],
    ['a bigger phone', 430, 932],
    ['on its side', 852, 393],
    ['a tablet on its side', 1366, 1024],
  ] as const)('means the door it meant before, %s', (_, w, h) => {
    const { doors, scenery } = at(w, h)
    const band = tapBand(doors, w, h)
    let kit = 0
    let door = 0
    for (let x = band.x + 0.25; x < band.x + band.w; x += 3) {
      for (let y = band.y + 0.25; y < band.y + band.h; y += 7) {
        const was = before([x, y], doors, scenery[0])
        const now = pickDoor([x, y], doors, scenery)
        if (was === 'kit') {
          kit++
          expect(now, `${x}, ${y}`).toBeNull()
        } else {
          door++
          expect(now?.key, `${x}, ${y}`).toBe(was)
        }
      }
    }
    // Both kinds of tap were met: the walk is not vacuous.
    expect(kit).toBeGreaterThan(20)
    expect(door).toBeGreaterThan(200)
  })
})
