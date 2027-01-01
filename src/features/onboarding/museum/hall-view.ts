// ============================================================
// Hall view: where a door stands as one walks along the Room Hall
// ============================================================
//
// The hall is one long painting in perspective, so the doors are all of a
// height to whoever stands before them and get larger along the wall. On
// Home's card the view walks along with them: every door comes to the middle
// at the same size, and the next one always waits the same way off.
//
// Lengths of the painting are pixels of its master, 3840 by 2160. What a
// browser loads is a cut of it that is wider on the right, HALL_PICTURE, for
// the wall goes on past the Guitar. A place along the hall is counted in
// doors, as hall-motion.ts counts it, but hidden rooms have a place as well:
// their doors are painted, and one walks past them (`placeOf`).

import type { MuseumRoomKey } from './museum-data'
import { MUSEUM_BAYS, MUSEUM_PLATE_ASPECT } from './museum-data'

const MASTER_WIDTH = 3840
const MASTER_HEIGHT = MASTER_WIDTH / MUSEUM_PLATE_ASPECT

/** The part of the master that the loaded pictures show. */
export const HALL_PICTURE = { x: 600, y: 240, width: 4800, height: 1920 }
/** And the part with a second picture, for the small doors seen from near. */
export const HALL_NEAR_PICTURE = { x: 1080, y: 560, width: 1620, height: 1100 }

/** How a door was painted, in hundredths of its own box. */
interface Painted {
  /** The glass: its left and right edge, then how high it begins on the left
   *  and on the right, and how low it ends there. */
  readonly pane: readonly [number, number, number, number, number, number]
  /** The gold line around the arch: the left foot's x, where the left side
   *  begins to bend and where it ends, the right foot's x, and where the
   *  right side begins to bend. It ends there, on the column before it. */
  readonly rim: readonly [number, number, number, number, number]
  /** The light that falls out of the room: red, green, blue, to 255. */
  readonly light: readonly [number, number, number]
  /** The door's note, Hz: the major pentatonic scale on G, from G4 up. */
  readonly note: number
}

const PAINTED: Readonly<Record<MuseumRoomKey, Painted>> = {
  ear: {
    pane: [6.5, 98, 26.5, 24, 95.5, 98.4],
    rim: [3.6, 24.4, 96.5, 95.6, 21.7],
    light: [255, 152, 66],
    note: 392,
  },
  piano: {
    pane: [1, 96.1, 27, 24, 94.9, 98.4],
    rim: [-1.6, 24.9, 95.8, 94.4, 21.5],
    light: [255, 142, 68],
    note: 440,
  },
  drums: {
    pane: [1.2, 99.5, 26.9, 23.3, 94.4, 98.4],
    rim: [-2, 25, 95.8, 98.5, 20.9],
    light: [255, 122, 80],
    note: 493.88,
  },
  karaoke: {
    pane: [2, 104, 27.6, 23.2, 94.4, 99],
    rim: [-0.4, 26, 95.6, 101.8, 21.1],
    light: [255, 88, 98],
    note: 587.33,
  },
  sing: {
    pane: [3.9, 102.3, 27.7, 23, 94.1, 99.2],
    rim: [1.6, 26.2, 95.4, 102, 20.5],
    light: [122, 182, 255],
    note: 659.25,
  },
  guitar: {
    pane: [1.3, 100.6, 28, 21.8, 93.8, 99.9],
    rim: [-1, 26, 94.6, 100.9, 19.5],
    light: [255, 150, 70],
    note: 783.99,
  },
}

export interface HallDoor {
  readonly key: MuseumRoomKey
  /** Its box in the painting. */
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
  readonly centerX: number
  readonly centerY: number
  /** Where the arch is highest, and the door's left foot, as parts of the
   *  box. */
  readonly crown: number
  readonly sill: number
  readonly pane: Painted['pane']
  readonly rim: Painted['rim']
  readonly light: Painted['light']
  readonly note: number
}

export const HALL_DOORS: readonly HallDoor[] = MUSEUM_BAYS.map((bay) => {
  const x = (bay.left / 100) * MASTER_WIDTH
  const y = (bay.top / 100) * MASTER_HEIGHT
  const width = (bay.width / 100) * MASTER_WIDTH
  const height = (bay.height / 100) * MASTER_HEIGHT
  return {
    key: bay.key,
    x,
    y,
    width,
    height,
    centerX: x + width / 2,
    centerY: y + height / 2,
    crown: bay.archCrownX / 100,
    sill: bay.archBottomLeftY / 100,
    ...PAINTED[bay.key],
  }
})

/** The card as it is measured, px. */
export interface HallFrame {
  readonly width: number
  readonly height: number
  /** The dots have the card's foot to themselves beside the buttons. */
  readonly wide: boolean
  /** How high the door in the middle stands. */
  readonly door: number
  /** How far below the card's top its middle is. */
  readonly middle: number
  /** How far apart two doors stand. */
  readonly stride: number
}

/** From this width on, the dots stand beside the buttons and not over them. */
const WIDE_CARD = 660
/** What a narrower card needs over and under its doors: the row at the top,
 *  the name, the dots and the buttons. */
const AROUND_DOOR = 160

/** The card's height is its stylesheet's. The doors take what is left of it. */
export function frameHall(width: number, height: number): HallFrame {
  const wide = width >= WIDE_CARD
  const door = wide ? 232 : Math.max(120, height - AROUND_DOOR)
  return {
    width,
    height,
    wide,
    door,
    middle: (wide ? 50 : 48) + door / 2,
    stride: door * 0.535,
  }
}

/** What the card looks at: this point of the painting stands in its middle. */
export interface HallCamera {
  readonly x: number
  readonly y: number
  readonly scale: number
  readonly middle: number
}

const LAST_DOOR = HALL_DOORS.length - 1

/** The view from a place along the hall. `zoom`, 0 to 1, walks into the room. */
export function cameraAt(
  frame: HallFrame,
  place: number,
  zoom = 0,
): HallCamera {
  const from = Math.min(LAST_DOOR - 1, Math.max(0, Math.floor(place)))
  const a = HALL_DOORS[from]
  const b = HALL_DOORS[from + 1]
  // Doors a step apart: one over their height grows evenly along the wall.
  const over = 1 / a.height + (1 / b.height - 1 / a.height) * (place - from)
  const along = (1 / over - a.height) / (b.height - a.height)
  const scale = frame.door * over * (1 + zoom * 1.9)
  // The view ends where the picture does.
  const half = frame.width / 2 / scale
  const least = HALL_PICTURE.x + half
  const most = HALL_PICTURE.x + HALL_PICTURE.width - half
  const x = a.centerX + (b.centerX - a.centerX) * along
  return {
    x: Math.min(most, Math.max(least, x)),
    y: a.centerY + (b.centerY - a.centerY) * along,
    scale,
    middle: frame.middle + zoom * 18,
  }
}

/** A box of the painting as the card shows it, px from the card's corner. */
export function onCard(
  frame: HallFrame,
  camera: HallCamera,
  box: Pick<HallDoor, 'x' | 'y' | 'width' | 'height'>,
): {
  readonly left: number
  readonly top: number
  readonly right: number
  readonly bottom: number
} {
  const left = (box.x - camera.x) * camera.scale + frame.width / 2
  const top = (box.y - camera.y) * camera.scale + camera.middle
  return {
    left,
    top,
    right: left + box.width * camera.scale,
    bottom: top + box.height * camera.scale,
  }
}

/** Where the hall stands among all its doors. `rooms` are the doors one can
 *  stop at, and `at` is counted in those. */
export function placeOf(rooms: readonly number[], at: number): number {
  const last = rooms.length - 1
  if (last < 0) return 0
  if (at <= 0) return rooms[0] + at
  if (at >= last) return rooms[last] + (at - last)
  const from = Math.floor(at)
  return rooms[from] + (rooms[from + 1] - rooms[from]) * (at - from)
}

/** The stop at this door. Where nobody can stop at it, the nearest one, and
 *  of two the one to the right. */
export function stopOf(rooms: readonly number[], door: number): number {
  let found = 0
  rooms.forEach((other, stop) => {
    const off = Math.abs(other - door)
    const least = Math.abs(rooms[found] - door)
    if (off < least || (off === least && other > door)) found = stop
  })
  return found
}

/** How far a finger goes from one stop to the next at this place, px. */
export function strideAt(
  frame: HallFrame,
  rooms: readonly number[],
  at: number,
): number {
  const from = Math.min(rooms.length - 2, Math.max(0, Math.floor(at)))
  if (from < 0) return frame.stride
  return frame.stride * (rooms[from + 1] - rooms[from])
}

/** What lies between two stops, for a hall that is pushed along by another
 *  measure. Past its ends it goes on as it came. */
export function between(values: readonly number[], at: number): number {
  const last = values.length - 1
  if (last < 1) return values[0] ?? 0
  const from = Math.min(last - 1, Math.max(0, Math.floor(at)))
  return values[from] + (values[from + 1] - values[from]) * (at - from)
}

/** The stop whose door is at this point of the card, or -1. */
export function stopAt(
  frame: HallFrame,
  camera: HallCamera,
  rooms: readonly number[],
  x: number,
  y: number,
): number {
  let found = -1
  let nearest = Number.POSITIVE_INFINITY
  rooms.forEach((door, stop) => {
    const box = onCard(frame, camera, HALL_DOORS[door])
    const off = Math.abs(x - (box.left + box.right) / 2)
    const reach = Math.max(44, box.right - box.left + 12) / 2 + 4
    if (off > reach || y < box.top - 14 || y > box.bottom + 14) return
    if (off < nearest) {
      nearest = off
      found = stop
    }
  })
  return found
}

/**
 * How much of each door's name is shown, 0 to 1. `centers` are the doors on
 * the card and `halves` half the width of their names, px. A name stands only
 * where all of it does: inside the card, and beside the name that is nearer
 * to the middle.
 */
export function namesThatFit(
  width: number,
  centers: readonly number[],
  halves: readonly number[],
  middle: number,
): number[] {
  const shown = centers.map((center, stop) => {
    const room = Math.min(center, width - center) - halves[stop] - 6
    return Math.min(1, Math.max(0, room / 14))
  })
  for (const way of [-1, 1]) {
    let beside = middle
    for (let stop = middle + way; stop in centers; stop += way) {
      const gap =
        Math.abs(centers[stop] - centers[beside]) -
        halves[stop] -
        halves[beside] -
        7
      shown[stop] *= Math.min(1, Math.max(0, gap / 8))
      if (shown[stop] > 0) beside = stop
    }
  }
  return shown
}
