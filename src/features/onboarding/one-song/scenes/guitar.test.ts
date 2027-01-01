import { describe, expect, it } from 'vitest'
import { freshLook } from '../canvas-ink'
import { layoutFor } from '../geometry'
import { NOTES } from '../song'
import { guitar } from './guitar'

describe('the discs on the strings', () => {
  // An open string's fret is 0, and on a disc that read as no points.
  it('say the word that is sung, and no number', () => {
    const layout = layoutFor(390, 844)
    const words = NOTES.map((note) => {
      const look = freshLook()
      guitar.place(note, { now: note.at, clock: 0, still: false }, layout, look)
      return look.text
    })
    expect(words.length).toBeGreaterThan(10)
    expect(new Set(words)).toEqual(new Set(['oh']))
  })
})
