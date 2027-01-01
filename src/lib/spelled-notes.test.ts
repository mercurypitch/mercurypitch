// A fourth above F is B flat. Written "A♯" it is a third by its letter, and
// a singer who reads music reads the wrong leap. These two name the notes of
// an interval, and the notes of a major key, as a singer reads them.

import { describe, expect, it } from 'vitest'
import { nameInMajor, nameInterval } from './spelled-notes'

const LETTERS = 'CDEFGAB'
const letterStep = (name: string): number =>
  LETTERS.indexOf(name[0]) + 7 * Number(name.slice(-1))

describe('the two notes of a leap', () => {
  it('names a fourth above F as B flat, and a minor third above G', () => {
    expect(nameInterval(53, 58)).toEqual({ from: 'F3', to: 'B♭3' })
    expect(nameInterval(55, 58)).toEqual({ from: 'G3', to: 'B♭3' })
  })

  it('keeps the sharps wherever they fit', () => {
    expect(nameInterval(52, 56)).toEqual({ from: 'E3', to: 'G♯3' })
    expect(nameInterval(54, 59)).toEqual({ from: 'F♯3', to: 'B3' })
    expect(nameInterval(58, 63)).toEqual({ from: 'A♯3', to: 'D♯4' })
  })

  it('names a leap down by the same letters as the leap up', () => {
    expect(nameInterval(58, 53)).toEqual({ from: 'B♭3', to: 'F3' })
  })

  it('puts the letters as far apart as the interval is, from every note', () => {
    // Semitones to letters: thirds, the fourth, the fifth, sixths, the octave.
    const letters = { 3: 2, 4: 2, 5: 3, 7: 4, 8: 5, 9: 5, 12: 7 }
    for (let from = 48; from <= 76; from += 1) {
      for (const [size, apart] of Object.entries(letters)) {
        const pair = nameInterval(from, from + Number(size))
        expect(
          letterStep(pair.to) - letterStep(pair.from),
          `${pair.from} to ${pair.to}`,
        ).toBe(apart)
      }
    }
  })
})

describe('a note of a major key', () => {
  it('is written as the key writes it', () => {
    // F major's fourth, E major's third, E flat major's tonic.
    expect(nameInMajor(58, 53)).toBe('B♭3')
    expect(nameInMajor(56, 52)).toBe('G♯3')
    expect(nameInMajor(51, 51)).toBe('E♭3')
  })

  it('keeps its octave where the letter crosses none', () => {
    // F sharp major's seventh is E sharp, the key an F on the piano.
    expect(nameInMajor(65, 54)).toBe('E♯4')
    expect(nameInMajor(60, 48)).toBe('C4')
  })

  it('has a letter of its own for each of the seven', () => {
    for (let tonic = 48; tonic < 60; tonic += 1) {
      const scale = [0, 2, 4, 5, 7, 9, 11].map((step) =>
        nameInMajor(tonic + step, tonic),
      )
      expect(new Set(scale.map((name) => name[0])).size, scale.join(' ')).toBe(
        7,
      )
    }
  })
})
