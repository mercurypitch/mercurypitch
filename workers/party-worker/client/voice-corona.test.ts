import { describe, expect, it } from 'vitest'
import { ARC, arcStars, breathsOf, CORONA_REACH, coronaStars, HIT, } from './voice-corona'
import type { PrintPoint } from './voice-print'
import { PRINT_POINTS } from './voice-print'

/** A voice from the first point of a song to the last. */
const line = (
  midiAt: (at: number) => number,
  hit: PrintPoint[2] = 1,
): PrintPoint[] =>
  Array.from({ length: PRINT_POINTS }, (_, n) => {
    const at = (n + 0.5) / PRINT_POINTS
    return [at, midiAt(at), hit]
  })
const out = ({ x, y }: { x: number; y: number }): number => Math.hypot(x, y)

describe('the corona of a voice', () => {
  it('goes round clockwise from the top', () => {
    const stars = coronaStars(line(() => 60))
    const [first, right, below, left] = [0, 60, 120, 180].map((n) => stars[n])
    expect(first.y).toBeLessThan(0)
    expect(Math.abs(first.x)).toBeLessThan(0.1)
    expect(right.x).toBeGreaterThan(0.5)
    expect(below.y).toBeGreaterThan(0.5)
    expect(left.x).toBeLessThan(-0.5)
  })

  it('stands higher notes further out, all of them round the orb', () => {
    const stars = coronaStars(line((at) => (at < 0.5 ? 52 : 67)))
    expect(out(stars[180])).toBeGreaterThan(out(stars[60]) + 0.1)
    for (const star of stars) {
      // The orb itself ends at 0.5.
      expect(out(star)).toBeGreaterThan(0.55)
      expect(out(star)).toBeLessThan(CORONA_REACH)
    }
  })

  it('does not zigzag for a voice that hardly moves', () => {
    const stars = coronaStars(line((at) => 60 + Math.sin(at * 90) * 0.3))
    const ways = stars.map(out)
    expect(Math.max(...ways) - Math.min(...ways)).toBeLessThan(0.03)
  })

  it('joins the stars of a phrase, and not across a breath or a leap', () => {
    const points = line((at) => (at < 0.5 ? 55 : 67)).filter(
      ([at]) => at < 0.2 || at > 0.23,
    )
    const stars = coronaStars(points)
    const breath = stars.findIndex(({ at }) => at > 0.23)
    const leap = stars.findIndex(({ at }) => at > 0.5)
    expect(stars[0].joined).toBe(false)
    expect(stars[breath].joined).toBe(false)
    expect(stars[leap].joined).toBe(false)
    const joined = stars.filter((star) => star.joined).length
    expect(joined).toBe(stars.length - 3)
  })

  it('has nothing to draw for a voice nobody heard', () => {
    expect(coronaStars([])).toEqual([])
  })

  it('knows how many stars a phrase has', () => {
    // Two on their own, a gap, then all the others.
    const stars = coronaStars(line(() => 60).filter((_, n) => n < 2 || n > 5))
    expect(stars.slice(0, 2).map(({ phrase }) => phrase)).toEqual([2, 2])
    expect(stars[2].phrase).toBe(PRINT_POINTS - 6)
    expect(stars[stars.length - 1].phrase).toBe(PRINT_POINTS - 6)
  })

  it('has one more line over every breath, and one over the top', () => {
    // Three phrases, and a crumb in the second breath.
    const phrases = [0, 39, 61, 119, 151, PRINT_POINTS - 1]
    const stars = coronaStars(
      line(() => 60).filter(
        (_, n) => (n < 40 || n > 60) && (n < 120 || n > 150 || n === 135),
      ),
    )
    const at = phrases.map((n) => (n + 0.5) / PRINT_POINTS)
    expect(breathsOf(stars).map((ends) => ends.map((star) => star.at))).toEqual(
      [
        [at[5], at[0]],
        [at[1], at[2]],
        [at[3], at[4]],
      ],
    )
    // A song in one breath has only the one over the top.
    expect(breathsOf(coronaStars(line(() => 60)))).toHaveLength(1)
    expect(breathsOf([])).toEqual([])
  })

  it('thins a line out to its ends, even where they hold a long note', () => {
    const weights = coronaStars(line(() => 60)).map(({ weight }) => weight)
    expect([weights[0], weights[weights.length - 1]]).toEqual([0, 0])
    expect(weights[2]).toBeLessThan(0.5)
    expect(weights[20]).toBe(1)
  })

  it('is gold where the voice was on the note, or where the whole orb is', () => {
    const lights = (hit: PrintPoint[2], isGold?: boolean): Set<unknown> =>
      new Set(
        coronaStars(
          line(() => 60, hit),
          isGold,
        ).map(({ light }) => light),
      )
    expect(lights(1)).toEqual(new Set([HIT]))
    expect(lights(0).has(HIT)).toBe(false)
    // A phone heard no notes, but it knows the score.
    expect(lights(null).has(HIT)).toBe(false)
    expect(lights(null, true)).toEqual(new Set([HIT]))
    // What was off stays off.
    expect(lights(0, true).has(HIT)).toBe(false)
  })
})

describe('the same voice over a portrait', () => {
  it('goes over the head, from one shoulder to the other', () => {
    const stars = arcStars(line(() => 60))
    const [first, last] = [stars[0], stars[stars.length - 1]]
    expect(first.x).toBeLessThan(-0.3)
    expect(last.x).toBeGreaterThan(0.3)
    // Both ends a little under the middle, and the highest right over it.
    expect(first.y).toBeGreaterThan(0)
    expect(last.y).toBeCloseTo(first.y, 2)
    const top = stars[Math.round(stars.length / 2)]
    expect(Math.abs(top.x)).toBeLessThan(0.02)
    expect(top.y).toBeLessThan(-0.3)
  })

  it('keeps clear of the face, however high or low the voice went', () => {
    for (const star of arcStars(line((at) => 48 + 24 * at))) {
      expect(out(star)).toBeGreaterThan(ARC.lowest - 0.001)
      expect(out(star)).toBeLessThan(ARC.highest + 0.001)
    }
  })

  it('has fewer stars than the ring, so that each can be seen', () => {
    const points = line(() => 60)
    const stars = arcStars(points)
    expect(stars.length).toBeGreaterThan(60)
    expect(stars.length).toBeLessThan(points.length / 2)
    // Still one line from end to end.
    expect(stars.filter(({ joined }) => joined)).toHaveLength(stars.length - 1)
  })

  it('takes the middle pitch of a step, and gold only if half of it was', () => {
    // One stray octave in every ten points, and on the note to the half.
    const points = line((at) => 60 + at).map(
      ([at, midi], n): PrintPoint => [
        at,
        n % 10 === 5 ? midi + 12 : midi,
        at < 0.5 ? 1 : 0,
      ],
    )
    const stars = arcStars(points)
    const ways = stars.map(out)
    expect(Math.max(...ways) - Math.min(...ways)).toBeLessThan(0.02)
    const gold = stars.filter(({ light }) => light === HIT)
    expect(gold.every(({ at }) => at < 0.51)).toBe(true)
    expect(gold.length).toBeCloseTo(stars.length / 2, -1)
  })

  it('has only its lines, and not the crumbs between them', () => {
    const points = line(() => 60).filter(
      ([at]) => at < 0.2 || (at > 0.305 && at < 0.325) || at > 0.5,
    )
    expect(coronaStars(points)).toHaveLength(points.length)
    const stars = arcStars(points)
    expect(stars.some(({ at }) => at > 0.25 && at < 0.45)).toBe(false)
    expect(stars.every(({ phrase }) => phrase >= 3)).toBe(true)
  })
})
