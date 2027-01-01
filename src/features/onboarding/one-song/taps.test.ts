import { describe, expect, it } from 'vitest'
import { NEVER } from './play-state'
import { CHORDS, LOOP_SEC, NOTES } from './song'
import { chordForStrum, noteForStrum, noteForTap, stringCrossed, timingOfNote, } from './taps'

const untouched = (): number[] => NOTES.map(() => NEVER)

describe('a tap on the piano', () => {
  it('plays the note that is due', () => {
    const note = NOTES[3]
    expect(noteForTap(note.at + 0.02, untouched(), null)).toBe(3)
    expect(noteForTap(note.at + 5 * LOOP_SEC, untouched(), null)).toBe(3)
  })

  it('goes on to the next note when the visitor is ahead of the song', () => {
    const played = untouched()
    const at = NOTES[3].at
    const taps = [0, 0.1, 0.2].map((later) => {
      const index = noteForTap(at + later, played, null)
      if (index !== null) played[index] = at + later
      return index
    })
    expect(taps).toEqual([3, 4, 5])
  })

  it('on a key takes only that key’s note, and only close to its time', () => {
    const note = NOTES[3]
    expect(noteForTap(note.at - 0.3, untouched(), note.midi)).not.toBeNull()
    expect(noteForTap(note.at, untouched(), 1)).toBeNull()
  })

  it('plays a note again the next time it comes round', () => {
    const played = untouched()
    played[3] = NOTES[3].at
    expect(noteForTap(NOTES[3].at + LOOP_SEC, played, null)).toBe(3)
  })
})

describe('how a key sat on its note', () => {
  it('is said near the note, in every round of the song', () => {
    for (const round of [0, LOOP_SEC, 4 * LOOP_SEC]) {
      const at = NOTES[3].at + round
      const said = [-0.2, -0.06, 0.01, 0.06, 0.2].map((off) =>
        timingOfNote(3, at + off),
      )
      expect(said).toEqual(['early', 'bitEarly', 'on', 'bitLate', 'late'])
    }
  })

  it('is not said far from it: that tap only asked for the next note', () => {
    expect(timingOfNote(3, NOTES[3].at - 0.4)).toBeNull()
  })
})

describe('a strum', () => {
  it('counts the strings a finger goes over', () => {
    expect(stringCrossed(-1, 6)).toBe(5)
    expect(stringCrossed(1.4, 1.6)).toBeNull()
    expect(stringCrossed(1.6, 2.4)).toBe(2)
    expect(stringCrossed(2.4, 1.6)).toBe(2)
    expect(stringCrossed(9, 12)).toBeNull()
  })

  it('plays the chord that sounds, and the next one a shade early', () => {
    const second = CHORDS[1]
    expect(chordForStrum(second.at + 0.1)).toBe(`g${second.name}`)
    expect(chordForStrum(second.at - 0.03)).toBe(`g${second.name}`)
    expect(chordForStrum(second.at - 0.2)).toBe(`g${CHORDS[0].name}`)
  })

  it('brings out the melody where a note is due, once', () => {
    const played = untouched()
    const at = NOTES[5].at
    const index = noteForStrum(at, played)
    expect(index).not.toBeNull()
    played[index ?? 0] = at
    expect(noteForStrum(at + 0.2, played)).not.toBe(index)
  })
})
