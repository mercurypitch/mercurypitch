// ============================================================
// Party scoreboard places — where portraits stand, and what they go round
// ============================================================

import { describe, expect, it } from 'vitest'
import type { Box, FaceSpot, Landmarks, Obstacles, Strip } from './board-places'
import { PICTURE, slotsFor, standIn, STRIPS, stripsOf, veilOf, } from './board-places'

const box = (
  left: number,
  top: number,
  right: number,
  bottom: number,
): Box => ({ left, top, right, bottom })

/** Eight singers at 1920x1080, as the page lays them out. */
const LIST: Landmarks = {
  layout: 'list',
  unit: 1,
  winner: box(294, 255, 480, 441),
  main: box(50, 74, 1870, 1005),
  beside: 760,
  list: box(760, 74, 1870, 1005),
}
const FACE: FaceSpot = { x: 0.5, eyes: 0.5, size: 0.34 }
/** A head in the middle fifth of its picture, and nothing below it. */
const HEAD: Strip[] = Array.from({ length: STRIPS }, (_, n) =>
  n > 4 && n < 16 ? ([0.4, 0.6] as const) : null,
)
const NOTHING: Obstacles = { glasses: [], boxes: [] }
const PAGE = { width: 1920, height: 1080, unit: 1 }

const smaller = (marks: Landmarks, share: number): Landmarks => {
  const shrink = ({ left, top, right, bottom }: Box): Box =>
    box(left * share, top * share, right * share, bottom * share)
  return {
    ...marks,
    unit: share,
    winner: shrink(marks.winner),
    main: shrink(marks.main),
    beside: marks.beside * share,
    list: shrink(marks.list),
  }
}

describe('the places', () => {
  it('are two beside the winner and a dimmer one behind the list', () => {
    const slots = slotsFor(LIST)
    expect(slots.map(({ name }) => name)).toEqual(['left', 'middle', 'right'])
    const [left, middle, right] = slots
    expect(left.x).toBeLessThan(LIST.winner.left)
    expect(middle.x).toBeGreaterThan(LIST.winner.right)
    expect(middle.x).toBeLessThan(LIST.list.left)
    expect(right.x).toBeGreaterThan(LIST.list.left)
    expect(slots.map(({ isBehind }) => isBehind)).toEqual([false, false, true])
    expect(right.light).toBeLessThan(Math.min(left.light, middle.light))
  })

  it('a 720p TV shows the same picture, two thirds the size', () => {
    const large = slotsFor(LIST)
    slotsFor(smaller(LIST, 2 / 3)).forEach((slot, n) => {
      expect(slot.x).toBeCloseTo((large[n].x * 2) / 3, 6)
      expect(slot.y).toBeCloseTo((large[n].y * 2) / 3, 6)
      expect(slot.height).toBeCloseTo((large[n].height * 2) / 3, 6)
    })
  })

  it('one singer, and a phone held upright, have one on either side', () => {
    for (const layout of ['solo', 'tall'] as const) {
      const [left, other, ...more] = slotsFor({ ...LIST, layout })
      expect(more).toEqual([])
      expect(left.x).toBeLessThan(LIST.winner.left)
      expect(other.x).toBeGreaterThan(LIST.winner.right)
    }
  })

  it('the veil behind the words ends inside the picture it is for', () => {
    const [, , right] = slotsFor(LIST)
    const veil = veilOf(right)
    const width = (right.height * PICTURE.width) / PICTURE.height
    expect(veil.left + veil.right).toBeLessThan(width)
    expect(veil.up + veil.down).toBeLessThan(right.height)
  })
})

describe('a portrait in its place', () => {
  const [left, , right] = slotsFor(LIST)
  const eyesOf = (stands: { y: number; height: number }): number =>
    stands.y + FACE.eyes * stands.height

  it('has its eyes on the line and its face in the middle', () => {
    const stands = standIn(left, FACE, HEAD, NOTHING, PAGE)
    expect(eyesOf(stands)).toBeCloseTo(left.y, 6)
    expect(stands.x + FACE.x * stands.width).toBeCloseTo(left.x, 6)
    expect(stands.width / stands.height).toBeCloseTo(
      PICTURE.width / PICTURE.height,
      6,
    )
  })

  it('a face that is small in its picture is not small on the page', () => {
    const near = standIn(left, { ...FACE, size: 0.36 }, HEAD, NOTHING, PAGE)
    const far = standIn(left, { ...FACE, size: 0.31 }, HEAD, NOTHING, PAGE)
    expect(near.height * 0.36).toBeCloseTo(far.height * 0.31, 6)
  })

  it('steps aside for a bubble, and lies on nothing of it', () => {
    const own = standIn(left, FACE, HEAD, NOTHING, PAGE)
    const edge = own.x + 0.6 * own.width
    const glass = { x: edge + 80, y: left.y, radius: 90 }
    const stands = standIn(
      left,
      FACE,
      HEAD,
      { glasses: [glass], boxes: [] },
      PAGE,
    )
    expect(stands.x).toBeLessThan(own.x)
    expect(stands.x + 0.6 * stands.width).toBeLessThan(glass.x - glass.radius)
  })

  it('stands lower, and then smaller, under something across its whole width', () => {
    const own = standIn(left, FACE, HEAD, NOTHING, PAGE)
    const hair = own.y + (5 / STRIPS) * own.height
    const across = (deep: number): Obstacles => ({
      glasses: [],
      boxes: [box(0, 0, 1920, hair + deep)],
    })
    const lower = standIn(left, FACE, HEAD, across(20), PAGE)
    expect(lower.y).toBeGreaterThan(own.y)
    expect(lower.height).toBe(own.height)
    const shrunk = standIn(left, FACE, HEAD, across(90), PAGE)
    expect(shrunk.height).toBeLessThan(own.height)
    expect(shrunk.y + (5 / STRIPS) * shrunk.height).toBeGreaterThan(hair + 90)
  })

  it('no head leaves the screen', () => {
    const atTheEdge = { ...left, x: 40 }
    const stands = standIn(atTheEdge, FACE, HEAD, NOTHING, PAGE)
    expect(stands.x + 0.4 * stands.width).toBeGreaterThanOrEqual(0)
  })

  it('behind the words it goes round nothing', () => {
    const words = { glasses: [], boxes: [box(760, 74, 1870, 1005)] }
    expect(standIn(right, FACE, HEAD, words, PAGE)).toEqual(
      standIn(right, FACE, HEAD, NOTHING, PAGE),
    )
  })
})

describe('where a picture is bright', () => {
  it('is known strip by strip, and dark ones are nothing', () => {
    const [width, height] = [10, STRIPS]
    const dots = new Uint8ClampedArray(width * height * 4)
    const paint = (x: number, y: number, light: number, shows: number): void =>
      dots.set([light, light, light, shows], (y * width + x) * 4)
    paint(3, 0, 200, 255)
    paint(6, 0, 200, 255)
    // Too dark to be seen, and as good as gone.
    paint(5, 1, 12, 255)
    paint(5, 2, 255, 10)
    const strips = stripsOf(dots, width, height)
    expect(strips).toHaveLength(STRIPS)
    expect(strips[0]).toEqual([0.3, 0.7])
    expect(strips.slice(1).every((strip) => strip === null)).toBe(true)
  })
})
