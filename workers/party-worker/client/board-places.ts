// ============================================================
// Party scoreboard places — where the portraits stand, and what they go round
// ============================================================
//
// Three places: on both sides of the winner's bubble, and a dimmer one behind
// the list. Whoever stands in one has the eyes on the same line and a face of
// the same size as the one before. Beside the winner nothing bright of a
// portrait lies on a bubble, a medal or words: it steps aside, stands lower, or
// gets a little smaller.

import type { FaceBox, Veil } from './face-morph'

export interface Box {
  left: number
  top: number
  right: number
  bottom: number
}

/** The glass of a bubble. */
export interface Circle {
  x: number
  y: number
  radius: number
}

/** What has to stay clear. */
export interface Obstacles {
  glasses: readonly Circle[]
  boxes: readonly Box[]
}

/** Where a face is in its picture: its middle across, its eyes down, and how
 * much of the height it takes from the brow to the chin. */
export interface FaceSpot {
  x: number
  eyes: number
  size: number
}

/** From where to where a strip of a picture is bright, in shares of its width.
 * Null where it is dark. */
export type Strip = readonly [from: number, to: number] | null

export type PlaceName = 'left' | 'middle' | 'right'

export interface Slot {
  name: PlaceName
  /** The middle of the face and the line of the eyes, in the page's pixels. */
  x: number
  y: number
  /** How tall a picture stands there, as a rule. */
  height: number
  /** How much of it shows. */
  light: number
  /** Behind the words: it goes round nothing, and a veil takes its edges. */
  isBehind: boolean
  /** Which way is out: -1 to the left, 1 to the right, 0 either. */
  out: -1 | 0 | 1
}

/** One singer, two or three, a list, or a phone held upright. */
export type Layout = 'solo' | 'few' | 'list' | 'tall'

/** What the places are measured from, in the page's pixels. */
export interface Landmarks {
  layout: Layout
  /** One of the scoreboard's own pixels (board.ts). */
  unit: number
  /** The winner's bubble. */
  winner: Box
  /** All below the head of the page. */
  main: Box
  /** Where the next thing beside the winner begins: the list, or a bubble. */
  beside: number
  /** The list, or the other two. */
  list: Box
}

/** Pictures are so much wider than tall (scripts/melt-faces.mjs). */
export const PICTURE = { width: 580, height: 720 }
const SHAPE = PICTURE.width / PICTURE.height
/** How much of a slot's height a face takes. */
const FACE = 0.34

const between = (from: number, to: number, share: number): number =>
  from + (to - from) * share

/** The places for what the page shows, the first one beside the winner. */
export function slotsFor(marks: Landmarks): Slot[] {
  const { layout, unit, winner, main, beside, list } = marks
  const size = winner.bottom - winner.top
  const slot = (
    name: PlaceName,
    x: number,
    y: number,
    height: number,
    light: number,
    out: Slot['out'],
  ): Slot => ({
    name,
    x,
    y,
    height: height * unit,
    light,
    isBehind: name === 'right',
    out,
  })
  const beneath = (share: number): number => winner.top + share * size
  if (layout === 'tall') {
    const far = between(winner.right, main.right, 0.6)
    return [
      slot('left', winner.left * 0.4, beneath(0.62), 212, 0.72, -1),
      slot('middle', far, beneath(0.62), 212, 0.72, 1),
    ]
  }
  if (layout === 'solo') {
    const far = between(winner.right, main.right, 0.5)
    return [
      slot('left', winner.left * 0.5, beneath(0.42), 650, 0.72, -1),
      slot('middle', far, beneath(0.42), 650, 0.72, 1),
    ]
  }
  if (layout === 'few')
    return [
      slot('left', winner.left * 0.44, beneath(0.4355), 621, 0.72, -1),
      slot(
        'middle',
        between(winner.right, beside, 0.5),
        beneath(0.529),
        572,
        0.7,
        0,
      ),
      slot(
        'right',
        between(list.left, list.right, 0.84),
        main.top + 322 * unit,
        670,
        0.57,
        0,
      ),
    ]
  return [
    slot('left', winner.left * 0.391, beneath(0.191), 581, 0.72, -1),
    slot(
      'middle',
      between(winner.right, beside, 0.56),
      beneath(0.32),
      500,
      0.7,
      1,
    ),
    slot(
      'right',
      between(list.left, list.right, 0.7255),
      main.top + 587 * unit,
      670,
      0.57,
      0,
    ),
  ]
}

/** What is left of a portrait behind the words, from the middle of the face
 * outwards: less to the left, where the names end. */
export function veilOf({ x, y, height }: Slot): Veil {
  const width = height * SHAPE
  return {
    x,
    y: y - 0.01 * height,
    left: 0.32 * width,
    right: 0.41 * width,
    up: 0.44 * height,
    down: 0.32 * height,
  }
}

function boxAt(
  { x, y }: Pick<Slot, 'x' | 'y'>,
  face: FaceSpot,
  height: number,
): FaceBox {
  const width = height * SHAPE
  return {
    x: x - face.x * width,
    y: y - face.eyes * height,
    width,
    height,
  }
}

const meets = (one: Box, other: Box): boolean =>
  one.left < other.right &&
  one.right > other.left &&
  one.top < other.bottom &&
  one.bottom > other.top

function meetsGlass(box: Box, { x, y, radius }: Circle): boolean {
  const across = Math.max(box.left, Math.min(x, box.right)) - x
  const down = Math.max(box.top, Math.min(y, box.bottom)) - y
  return across * across + down * down < radius * radius
}

/** The bright strips of a picture that stands there, `air` round each. */
function brightOf(
  { x, y, width, height }: FaceBox,
  strips: readonly Strip[],
  air: number,
): Box[] {
  const bright: Box[] = []
  strips.forEach((strip, n) => {
    if (strip === null) return
    bright.push({
      left: x + strip[0] * width - air,
      right: x + strip[1] * width + air,
      top: y + (n / strips.length) * height - air,
      bottom: y + ((n + 1) / strips.length) * height + air,
    })
  })
  return bright
}

/** So far it steps aside, in the scoreboard's pixels, its own way out first. */
const ASIDE = [0, 8, 16, 24, 32, 40, 48, 56, -8, -16]
/** So much lower at each try, in heights of its slot, and so many tries. */
const LOWER = 0.012
const LOWER_TRIES = 12
/** So much smaller at each try, and the least. */
const SMALLER = 0.03
const LEAST = 0.7
/** Where it may come in from the edge of the screen, in steps. */
const INWARD = [6, 12, 18, 24, 30, 36, 42, 48, 54, 60]
/** How close to anything it comes, in the scoreboard's pixels: it drifts. */
const AIR = 5

/** A page's size, and how many of its pixels one of the scoreboard's has. */
export interface PageSize {
  width: number
  height: number
  unit: number
}

/** Somebody with a portrait, and the slot it is for. */
interface Sitter {
  slot: Slot
  face: FaceSpot
  strips: readonly Strip[]
}

/** Whether a portrait that stands there lies on nothing. */
function isFree(
  { face, strips }: Sitter,
  box: FaceBox,
  around: Obstacles,
  page: PageSize,
): boolean {
  const middle = box.x + face.x * box.width
  const reach = 0.19 * box.width
  if (middle - reach < 0 || middle + reach > page.width) return false
  return brightOf(box, strips, AIR * page.unit).every(
    (strip) =>
      !around.boxes.some((other) => meets(strip, other)) &&
      !around.glasses.some((glass) => meetsGlass(strip, glass)),
  )
}

/** Whether all of a head is on the screen. The shoulders may leave it. */
const isInside = ({ strips }: Sitter, box: FaceBox, page: PageSize): boolean =>
  brightOf(box, strips, AIR * page.unit)
    .slice(0, Math.ceil(strips.length * 0.6))
    .every(({ left, right }) => left >= 0 && right <= page.width)

const moved = (box: FaceBox, aside: number, down: number): FaceBox => ({
  ...box,
  x: box.x + aside,
  y: box.y + down,
})

/** Everywhere else it could stand, the likeliest first: aside, then lower,
 * because a tall head of hair needs that, and last smaller. */
function elsewhere(
  { slot, face }: Sitter,
  height: number,
  unit: number,
): FaceBox[] {
  const outward = (slot.out === 0 ? 1 : slot.out) * unit
  const boxes: FaceBox[] = []
  for (let share = 1; share >= LEAST; share -= SMALLER) {
    const smaller = boxAt(slot, face, height * share)
    for (let lower = 0; lower < LOWER_TRIES; lower += 1)
      for (const aside of ASIDE)
        boxes.push(moved(smaller, outward * aside, lower * LOWER * slot.height))
  }
  return boxes
}

/** The place of one portrait in a slot. */
export function standIn(
  slot: Slot,
  face: FaceSpot,
  strips: readonly Strip[],
  around: Obstacles,
  page: PageSize,
): FaceBox {
  const most = slot.isBehind ? slot.height : slot.height * 1.16
  const height = Math.max(
    slot.height * 0.84,
    Math.min(most, (slot.height * FACE) / face.size),
  )
  const own = boxAt(slot, face, height)
  if (slot.isBehind) return own

  const sitter = { slot, face, strips }
  const fits = (box: FaceBox): boolean => isFree(sitter, box, around, page)
  // Nothing of a head leaves the screen where there is room beside it.
  const inward = (slot.out === 1 ? -1 : 1) * page.unit
  const start = isInside(sitter, own, page)
    ? own
    : (INWARD.map((step) => moved(own, inward * step, 0)).find(
        (box) => isInside(sitter, box, page) && fits(box),
      ) ?? own)
  return fits(start)
    ? start
    : (elsewhere(sitter, height, page.unit).find(fits) ?? start)
}

/** How many strips a picture is looked at in, from the top down. */
export const STRIPS = 24
/** Less light than this, and nobody sees that it lies on something. */
const BRIGHT = 0.1

/** Where a picture is bright: `dots` are its red, green, blue and how much of
 * each shows, row by row. */
export function stripsOf(
  dots: ArrayLike<number>,
  width: number,
  height: number,
): Strip[] {
  const isBright = (x: number, y: number): boolean => {
    const at = (y * width + x) * 4
    const light =
      0.2126 * dots[at] + 0.7152 * dots[at + 1] + 0.0722 * dots[at + 2]
    return (light * dots[at + 3]) / (255 * 255) > BRIGHT
  }

  /** One strip, from this row to that one. */
  function strip(first: number, last: number): Strip {
    let from = width
    let to = -1
    for (let y = first; y < last; y += 1)
      for (let x = 0; x < width; x += 1) {
        if (!isBright(x, y)) continue
        from = Math.min(from, x)
        to = Math.max(to, x)
      }
    return to < 0 ? null : [from / width, (to + 1) / width]
  }
  const rowOf = (n: number): number => Math.floor((n / STRIPS) * height)
  return Array.from({ length: STRIPS }, (_, n) => strip(rowOf(n), rowOf(n + 1)))
}
