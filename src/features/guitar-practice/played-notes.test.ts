// ── The notes a player plays, frame by frame ─────────────────────────
// Each case is what the listening loop heard, a frame of a 60 Hz screen to
// a line, and the notes that are written down of it.

import { describe, expect, it } from 'vitest'
import { createPlayedNotes } from './played-notes'

const A3 = 57
const C4 = 60
const A4 = 69

/** A frame: a pitch, `null` for none, or a pitch as its string is picked. */
type Heard = number | null | { readonly picked: number | null }

/** The notes played in these frames, each with the frame it stood in. */
function played(frames: readonly Heard[], frameMs = 1000 / 60) {
  const hears = createPlayedNotes()
  const notes: Array<[midi: number | null, frame: number]> = []
  frames.forEach((heard, frame) => {
    const picked = heard !== null && typeof heard === 'object'
    const midi = picked ? heard.picked : heard
    if (hears({ midi, picked, atMs: frame * frameMs })) {
      notes.push([midi, frame])
    }
  })
  return notes
}

const pick = (picked: number | null): Heard => ({ picked })

describe('a note that is played', () => {
  it('is written once its pitch stands, however long it rings', () => {
    expect(played([pick(A3), A3, A3, A3, A3])).toEqual([[A3, 1]])
  })

  it('is not the one still heard as its string is picked', () => {
    // The loop hears the string before for a frame or two after the pick.
    expect(played([pick(A3), A3, A3, pick(A3), C4, C4, C4])).toEqual([
      [A3, 1],
      [C4, 5],
    ])
  })

  it('is written again when it is picked again', () => {
    expect(played([pick(A3), A3, A3, A3, pick(A3), A3, A3])).toEqual([
      [A3, 1],
      [A3, 5],
    ])
  })

  it('needs no pick, as in a hammer-on', () => {
    expect(played([pick(A3), A3, A3, C4, C4, C4])).toEqual([
      [A3, 1],
      [C4, 4],
    ])
  })

  it('is known by its pick even where the pick itself has no pitch', () => {
    expect(played([pick(A3), A3, pick(null), A3, A3])).toEqual([
      [A3, 1],
      [A3, 4],
    ])
  })

  it('waits as long on a screen that draws faster', () => {
    const [[, frame]] = played([pick(A3), A3, A3, A3, A3], 1000 / 120)
    expect(frame).toBe(2)
  })
})

describe('what is no note', () => {
  it('is a pitch that passes', () => {
    expect(played([pick(A3), A3, C4, A3, A3, A3])).toEqual([[A3, 1]])
  })

  it('is the same one an octave off, as its string dies away', () => {
    expect(played([pick(A3), A3, A3, A4, A4, A4, A3, A3])).toEqual([[A3, 1]])
  })

  it('is a string that is lost for a frame or two', () => {
    expect(played([pick(A3), A3, null, null, A3, A3])).toEqual([[A3, 1]])
  })

  it('is silence, which ends the note before it', () => {
    expect(played([pick(A3), A3, null, null, null, A3, A3])).toEqual([
      [A3, 1],
      [A3, 6],
    ])
  })
})
