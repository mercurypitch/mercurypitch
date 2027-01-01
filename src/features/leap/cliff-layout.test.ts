import { describe, expect, it } from 'vitest'
import { trailY } from '@/components/room-kit/voice-trail'
import { bandHalfHeight, columnBoxes, layoutCliffs, trailNote, } from './cliff-layout'

const FEET = 0.81

describe("The cliffs' layout", () => {
  it('stands the target above Merc for a leap up, below for a leap down', () => {
    const upward = layoutCliffs(390, 844, { from: 55, to: 62 }, FEET)
    expect(upward.toY).toBeLessThan(upward.fromY)
    expect(upward.fromY - upward.toY).toBeCloseTo(7 * upward.semitone)
    const downward = layoutCliffs(390, 844, { from: 62, to: 55 }, FEET)
    expect(downward.toY).toBeGreaterThan(downward.fromY)
  })

  it('keeps an octave between the head and the dock on a short phone', () => {
    for (const [width, height] of [
      [360, 640],
      [375, 667],
      [390, 844],
      [1280, 800],
      [800, 1280],
    ]) {
      const layout = layoutCliffs(width, height, { from: 50, to: 62 }, FEET)
      // The head (the chip and the leap's lamp) ends by 190 px down.
      expect(layout.toY).toBeGreaterThanOrEqual(190)
      // The dock (the mic and "Hear Merc again") starts 200 px up.
      expect(layout.fromY).toBeLessThanOrEqual(height - 200)
    }
  })

  it("stands both ledges under Merc's words, the lantern beside them", () => {
    // Width, height, and where the words' two lines end.
    for (const [width, height, sayEnds] of [
      [320, 568, 226],
      [375, 667, 226],
      [390, 844, 277],
      [430, 932, 289],
    ]) {
      // The lowest phone keeps its octave as tall as it was: 2 px too tall.
      const widest = height < 600 ? 9 : 12
      for (const leap of [-widest, -5, 5, widest]) {
        const at = `${width}x${height} ${leap}`
        const round = { from: 60, to: 60 + leap }
        const layout = layoutCliffs(width, height, round, FEET, false, sayEnds)
        expect(Math.min(layout.fromY, layout.toY), at).toBeGreaterThan(sayEnds)
        // The words are 38 px clear of each edge; the lantern is 10 px wide
        // either way.
        expect(layout.lantern.x - 10, at).toBeGreaterThan(width - 38)
        expect(layout.lantern.x + 10, at).toBeLessThan(width)
      }
    }
  })

  it('keeps its room on a phone on its side, where the words leave too little', () => {
    const round = { from: 55, to: 62 }
    expect(layoutCliffs(844, 390, round, FEET, false, 260)).toEqual(
      layoutCliffs(844, 390, round, FEET),
    )
  })

  it('stands Merc on his ledge, on the near cliff', () => {
    const layout = layoutCliffs(390, 844, { from: 57, to: 64 }, FEET)
    const feet = layout.merc.top + layout.merc.size * FEET
    expect(feet).toBeCloseTo(layout.fromY)
    expect(layout.merc.left + layout.merc.size / 2).toBeLessThan(
      layout.nearEdge,
    )
    expect(layout.lantern.x).toBeGreaterThan(layout.farEdge)
  })

  it('draws the trail through both notes, read against the leap middle', () => {
    const round = { from: 55, to: 64 }
    const layout = layoutCliffs(390, 844, round, FEET)
    const middle = trailNote(round)
    expect(middle).toBe(59.5)
    // Merc's note is half the leap under the middle, the target half over.
    expect(trailY((round.from - middle) * 100, layout.trail)).toBeCloseTo(
      layout.fromY,
    )
    expect(trailY((round.to - middle) * 100, layout.trail)).toBeCloseTo(
      layout.toY,
    )
  })

  it('stands the ledges low at the result, over the dock, for the leaps card', () => {
    for (const [width, height] of [
      [360, 640],
      [390, 844],
      [1280, 800],
    ]) {
      const layout = layoutCliffs(width, height, null, FEET, true)
      expect(layout.fromY).toBeLessThanOrEqual(height - 136)
      expect(layout.fromY).toBeGreaterThan(height * 0.6)
      expect(layout.toY).toBeLessThan(layout.fromY)
    }
  })

  it("sizes the target's band to the level tolerance", () => {
    const layout = layoutCliffs(390, 844, { from: 55, to: 62 }, FEET)
    expect(bandHalfHeight(50, layout)).toBeCloseTo(layout.semitone / 2)
  })
  it('stands the painted columns on their ledges, edge to edge, down to the floor', () => {
    const sizes = [
      [320, 480],
      [360, 640],
      [390, 700],
      [430, 800],
      [820, 1060],
      [1180, 760],
      [844, 300],
    ]
    const leaps = [-12, -7, -5, -3, 3, 5, 7, 12]
    for (const [width, height] of sizes) {
      const rounds = [
        null,
        ...leaps.map((leap) => ({ from: 60, to: 60 + leap })),
      ]
      for (const round of rounds) {
        for (const low of [false, true]) {
          const layout = layoutCliffs(width, height, round, FEET, low)
          const { near, far } = columnBoxes(layout)
          const at = `${width}x${height} ${JSON.stringify(round)} ${low}`
          // From the room's edges to the cliffs' own.
          expect(near.x, at).toBe(0)
          expect(near.x + near.width, at).toBeCloseTo(layout.nearEdge)
          expect(far.x, at).toBeCloseTo(layout.farEdge)
          expect(far.x + far.width, at).toBeCloseTo(width)
          // Each flat top on its ledge, within a pixel.
          expect(near.y, at).toBeLessThanOrEqual(0)
          expect(near.y, at).toBeGreaterThan(-1)
          expect(far.y, at).toBeGreaterThan(-1)
          // And on below it to the floor, however high the ledge.
          expect(
            layout.fromY + near.y + near.height,
            at,
          ).toBeGreaterThanOrEqual(height)
          expect(layout.toY + far.y + far.height, at).toBeGreaterThanOrEqual(
            height,
          )
        }
      }
    }
  })
})
