import { describe, expect, it } from 'vitest'
import { CORONA_REACH, coronaStars } from './voice-corona'
import type { PrintPoint, PrintReading } from './voice-print'
import { PRINT_POINTS, printPoints } from './voice-print'

/** A minute of a voice, thirty readings a second. */
function sing(
  midiAt: (time: number) => number,
  hit: PrintReading['hit'] = true,
): PrintReading[] {
  return Array.from({ length: 1800 }, (_, n) => ({
    time: n / 30,
    midi: midiAt(n / 30),
    hit: midiAt(n / 30) === 0 ? false : hit,
  }))
}

describe('a voiceprint', () => {
  it('has one point for each stretch of a song, however long it is', () => {
    const points = printPoints(sing(() => 60))
    expect(points).toHaveLength(239)
    expect(points[0][0]).toBeGreaterThan(0)
    expect(points[238][0]).toBeLessThan(1)
    const long = sing(() => 60).map((one) => ({ ...one, time: one.time * 5 }))
    expect(printPoints(long)).toHaveLength(PRINT_POINTS)
  })

  it('goes from the first sound to the last, and has fewer for a few lines', () => {
    const few = printPoints(sing((time) => (time > 20 && time < 35 ? 60 : 0)))
    expect(few.length).toBeGreaterThan(50)
    expect(few.length).toBeLessThanOrEqual(60)
    expect(few[0][0]).toBeLessThan(0.02)
    expect(few[few.length - 1][0]).toBeGreaterThan(0.98)
  })

  it('leaves out where nobody sang', () => {
    const points = printPoints(
      sing((time) => (time < 20 || time > 40 ? 60 : 0)),
    )
    expect(points.some(([at]) => at > 0.35 && at < 0.65)).toBe(false)
    expect(points.length).toBeGreaterThan(150)
    expect(printPoints([])).toEqual([])
    expect(printPoints(sing(() => 0))).toEqual([])
    // One cough is no voice.
    expect(printPoints(sing((time) => (time === 10 ? 50 : 0)))).toEqual([])
  })

  it('takes the middle pitch, so an octave slip for a moment is not in it', () => {
    const slipping = sing(() => 60).map((one, n) =>
      n % 5 === 0 ? { ...one, midi: 72 } : one,
    )
    const points = printPoints(slipping)
    expect(points.filter(([, midi]) => midi !== 60)).toEqual([])
  })

  it('says where the voice was on the note, and nothing where nobody judged', () => {
    const half = sing(() => 60).map((one) => ({ ...one, hit: one.time < 30 }))
    const points = printPoints(half)
    const share = points.filter(([, , hit]) => hit === 1).length / points.length
    expect(share).toBeCloseTo(0.5, 1)
    expect(points.every(([, , hit]) => hit !== null)).toBe(true)
    const own = printPoints(sing(() => 60, null))
    expect(own.every(([, , hit]) => hit === null)).toBe(true)
  })
})

describe('the corona of a voice', () => {
  const line = (midiAt: (at: number) => number): PrintPoint[] =>
    Array.from({ length: PRINT_POINTS }, (_, n) => {
      const at = (n + 0.5) / PRINT_POINTS
      return [at, midiAt(at), 1]
    })
  const out = ({ x, y }: { x: number; y: number }): number => Math.hypot(x, y)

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
})
