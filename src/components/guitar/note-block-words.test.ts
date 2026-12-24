// ============================================================
// A note's fret and its name, never on one another
// ============================================================
//
// One beat of the Practice view is 31.5 px long on a phone 390 px wide. The
// fret stood at the block's left end and the name in its middle all the same,
// so that the 3 of an A#3 could not be read at all.

import { describe, expect, it } from 'vitest'
import type { NoteBlock } from './note-block-words'
import { noteWordPlaces } from './note-block-words'

/** A note of one beat as the Practice view draws it 390 px wide. */
const block = (over: Partial<NoteBlock> = {}): NoteBlock => {
  const noteW = over.noteW ?? 31.5
  return {
    x: 120,
    midY: 40,
    height: 46.8,
    noteW,
    drawW: noteW,
    fret: '3',
    name: 'A#3',
    ...over,
  }
}

const atTheLeft = { x: 6, y: 0, align: 'left' }

describe('the words in a note’s block', () => {
  it('stand side by side where the note is long enough', () => {
    expect(noteWordPlaces(block({ noteW: 84 }))).toEqual({
      fret: atTheLeft,
      name: { x: 42, y: 0, align: 'center' },
    })
  })

  it('stand one above the other in a beat on a phone, the fret on top', () => {
    expect(noteWordPlaces(block())).toEqual({
      fret: { x: 15.75, y: -8, align: 'center' },
      name: { x: 15.75, y: 8, align: 'center' },
    })
  })

  it.each([
    ['the lane is too low for two lines', { height: 18 }],
    ['the note is shorter than its name', { noteW: 15.75, drawW: 24 }],
    ['the names are switched off', { name: null }],
  ])('leave the fret alone at the left where %s', (_, over) => {
    expect(noteWordPlaces(block(over))).toEqual({ fret: atTheLeft, name: null })
  })

  it('stay as they stood while a hit eats the block, the name first to go', () => {
    const long = (drawW: number) => noteWordPlaces(block({ noteW: 84, drawW }))
    const short = (drawW: number) => noteWordPlaces(block({ drawW }))

    expect([long(40), long(16)]).toEqual([
      { fret: atTheLeft, name: null },
      { fret: null, name: null },
    ])
    expect([short(22), short(16)]).toEqual([
      { fret: { x: 11, y: -8, align: 'center' }, name: null },
      { fret: null, name: null },
    ])
  })

  it('never touch one another, nor run out of the block, at any size', () => {
    const faults: string[] = []
    for (const fret of ['0', '12']) {
      for (const name of ['C4', 'A#3']) {
        for (let noteW = 8; noteW <= 160; noteW += 0.5) {
          for (const height of [14, 18, 26, 30, 46.8, 60]) {
            const at = noteWordPlaces(block({ fret, name, noteW, height }))
            if (at.fret === null || at.name === null) continue
            const fretW = fret.length * 6.1
            const nameW = name.length * 6.71
            const fretEnd =
              at.fret.align === 'left'
                ? at.fret.x + fretW
                : noteW / 2 + fretW / 2
            const apart =
              at.name.x - nameW / 2 - fretEnd >= 3 ||
              at.name.y - at.fret.y >= (10 + 11) / 2
            const inside =
              nameW <= noteW && Math.abs(at.name.y) + 11 / 2 <= height / 2
            if (!apart || !inside) {
              faults.push(`${fret} ${name} in ${noteW} by ${height}`)
            }
          }
        }
      }
    }
    expect(faults).toEqual([])
  })
})
