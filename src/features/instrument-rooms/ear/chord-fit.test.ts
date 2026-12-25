// What rings, against the chord asked for.
import { describe, expect, it } from 'vitest'
import { fitOf, FITS, octaveFor, octaveOf } from './chord-fit'

const RATE = 48_000
const BINS = 4096
const C = [48, 52, 55, 60, 64]

/** A spectrum in decibels with these notes in it, each with overtones. */
function spectrumOf(notes: readonly number[]): Float32Array {
  const spectrum = new Float32Array(BINS).fill(-90)
  for (const midi of notes)
    for (let overtone = 1; overtone <= 6; overtone += 1) {
      const hertz = 440 * 2 ** ((midi - 69) / 12) * overtone
      const bin = Math.round(hertz / (RATE / 2 / BINS))
      spectrum[bin] = Math.max(spectrum[bin]!, -20 - overtone * 4)
    }
  return spectrum
}
const fit = (rings: readonly number[], asked: readonly number[]): number =>
  fitOf(octaveOf(spectrumOf(rings), RATE), octaveFor(asked))

describe('the fit of a chord', () => {
  it('is there for the chord itself, at any loudness', () => {
    expect(fit(C, C)).toBeGreaterThan(FITS)
    const loud = spectrumOf(C).map((level) => level + 15)
    expect(fitOf(octaveOf(loud, RATE), octaveFor(C))).toBeCloseTo(fit(C, C))
  })

  it.each([-2, -1, 1, 2])('is not there %i semitones away', (by) => {
    const moved = C.map((midi) => midi + by)
    expect(fit(moved, C)).toBeLessThan(FITS)
  })

  it('is nothing in silence', () => {
    expect(fitOf(new Float64Array(12), octaveFor(C))).toBe(0)
  })
})
