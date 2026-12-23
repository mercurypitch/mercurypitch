import { describe, expect, it } from 'vitest'
import { neckPlaces } from './neck-places'

describe('neckPlaces', () => {
  it('counts every place a pitch stands on, and a note in every octave', () => {
    expect([
      neckPlaces((midi) => midi === 40),
      neckPlaces((midi) => midi === 60),
      neckPlaces((midi) => midi % 12 === 0),
      neckPlaces(() => true),
      neckPlaces(() => false),
    ]).toEqual([1, 4, 8, 96, 0])
  })
})
