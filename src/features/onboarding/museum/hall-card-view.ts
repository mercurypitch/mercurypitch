// ============================================================
// Hall card view: what Home's card of the Room Hall shows at one moment
// ============================================================
//
// Everything that moves with the doors: their names and the gold line around
// each, the crystals on the railings, the sky behind and the dot that says
// which door this is. hall-view.ts has the painting and the way along it.

import type { HallCamera, HallDoor, HallFrame } from './hall-view'
import { cameraAt, HALL_DOORS, namesThatFit, onCard, placeOf, } from './hall-view'
import { CRYSTAL_ANCHORS, MUSEUM_PLATE_ASPECT } from './museum-data'

/** A room's name: how far along the card and down, and how much of it. */
export interface NameSeen {
  readonly x: number
  readonly y: number
  readonly scale: number
  readonly opacity: number
  /** The line under it, which says what one does in the room. */
  readonly line: number
  /** Enough of it is there to be pressed. */
  readonly pressable: boolean
}

/** The gold line around a door, drawn as far as the door is open. */
export interface RimSeen {
  readonly x: number
  readonly y: number
  readonly scale: number
  readonly open: number
  readonly opacity: number
}

export interface CrystalSeen {
  readonly x: number
  readonly y: number
  readonly scale: number
  readonly near: boolean
}

export interface HallCardView {
  readonly camera: HallCamera
  /** Where the hall stands among all its doors, hidden ones counted. */
  readonly place: number
  readonly zoom: number
  /** By stop. */
  readonly names: readonly NameSeen[]
  readonly rims: readonly RimSeen[]
  /** By door, hidden ones counted: how far it is open, and how far it is gone
   *  in the dark because the card's edge cuts it. */
  readonly open: number[]
  readonly gone: number[]
  readonly crystals: readonly CrystalSeen[]
  /** How far the bright dot has come, px. */
  readonly dot: number
  /** How far the sky is pushed along, px. */
  readonly sky: number
}

/** From one dot to the next, px. */
const DOTS_APART = 14
/** A door begins to open this far from the middle, in doors. */
const OPENS_FROM = 0.62

/** The crystals of the painting, and one on the railing that only the wide
 *  picture has. */
export const HALL_CRYSTALS: readonly (readonly [number, number, number])[] = [
  ...CRYSTAL_ANCHORS.map(
    ({ x, y, scale }) =>
      [
        (x / 100) * 3840,
        (y / 100) * (3840 / MUSEUM_PLATE_ASPECT),
        scale,
      ] as const,
  ),
  [4072, 1266, 1.05],
]

const clamp = (value: number, least: number, most: number): number =>
  Math.min(most, Math.max(least, value))

/** From 0 to 1, slow at both ends. */
export const smooth = (value: number): number => {
  const t = clamp(value, 0, 1)
  return t * t * (3 - 2 * t)
}

export function seeHall(seen: {
  readonly frame: HallFrame
  /** The doors one can stop at. */
  readonly rooms: readonly number[]
  /** Where the hall stands, counted in those. */
  readonly at: number
  /** 0 before the door, 1 inside the room. */
  readonly zoom: number
  /** How wide each name is at its full size, px, by stop. */
  readonly widths: readonly number[]
}): HallCardView {
  const { frame, rooms, at, zoom, widths } = seen
  const place = placeOf(rooms, at)
  const camera = cameraAt(frame, place, zoom)
  const boxes = HALL_DOORS.map((door) => onCard(frame, camera, door))
  const last = rooms.length - 1

  const near = rooms.map((_, stop) => clamp(1 - Math.abs(stop - at), 0, 1))
  const scales = near.map((value) => 0.56 + 0.44 * smooth(value))
  const centers = rooms.map(
    (door) => (boxes[door].left + boxes[door].right) / 2,
  )
  const fits = namesThatFit(
    frame.width,
    centers,
    scales.map((scale, stop) => ((widths[stop] ?? 60) * scale) / 2),
    clamp(Math.round(at), 0, last),
  )

  const open = HALL_DOORS.map(() => 0)
  const rims = rooms.map((door, stop): RimSeen => {
    const value = smooth(1 - Math.abs(stop - at) / OPENS_FROM)
    open[door] = value
    return {
      x: boxes[door].left,
      y: boxes[door].top,
      scale: (camera.scale * HALL_DOORS[door].height) / frame.door,
      open: value,
      opacity: smooth(value * 1.6) * (1 - zoom),
    }
  })

  return {
    camera,
    place,
    zoom,
    names: rooms.map((door, stop) => ({
      x: centers[stop],
      y: clamp(boxes[door].bottom - frame.middle - frame.door / 2, -12, 32),
      scale: scales[stop],
      opacity: (0.74 + 0.26 * near[stop]) * fits[stop],
      line: smooth(near[stop] * 2.6 - 1.6),
      pressable: fits[stop] > 0.3,
    })),
    rims,
    open,
    gone: boxes.map(({ left, right }) => {
      if (zoom > 0.01) return 0
      const inside = Math.min(right, frame.width) - Math.max(left, 0)
      return 1 - smooth((inside / (right - left) - 0.64) / 0.34)
    }),
    crystals: HALL_CRYSTALS.map(([x, y, scale]) => {
      const spot = onCard(frame, camera, { x, y, width: 0, height: 0 })
      return {
        x: spot.left,
        y: spot.top,
        scale: scale * camera.scale * 1.9,
        near: spot.left > -90 && spot.left < frame.width + 90,
      }
    }),
    dot: clamp(at, -0.2, last + 0.2) * DOTS_APART,
    sky: (-clamp(place, -0.24, 5.24) / 5) * (frame.width / 2),
  }
}

/** A quarter of a circle drawn with one curve. */
const ROUND = 0.55228

/** The gold line around a door of this height, px: up the left side from its
 *  foot, and up the right side from the column that stands before it. Both
 *  end where the arch is highest. */
export function rimOf(
  door: HallDoor,
  height: number,
): { readonly left: string; readonly right: string } {
  const width = door.width * (height / door.height)
  const crown = door.crown * width
  const top = 0.005 * height
  const [leftX, leftBend, leftFoot, rightX, rightBend] = [
    (door.rim[0] / 100) * width,
    (door.rim[1] / 100) * height,
    (door.rim[2] / 100) * height,
    (door.rim[3] / 100) * width,
    (door.rim[4] / 100) * height,
  ]
  const arch = (x: number, bend: number): string => {
    const up = bend - (bend - top) * ROUND
    const along = crown + (x - crown) * ROUND
    return `C${x} ${up} ${along} ${top} ${crown} ${top}`
  }
  return {
    left: `M${leftX} ${leftFoot}L${leftX} ${leftBend}${arch(leftX, leftBend)}`,
    right: `M${rightX} ${rightBend}${arch(rightX, rightBend)}`,
  }
}
