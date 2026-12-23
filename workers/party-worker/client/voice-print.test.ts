import { describe, expect, it } from 'vitest'
import type { PrintReading } from './voice-print'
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
