// The microphone answers for what is struck while nothing else is held.
import { describe, expect, it } from 'vitest'
import { pianoPieces } from '../piano/piano-pieces'
import type { ScoreNote } from '../run/room-score'
import { roomScore } from '../run/room-score'
import { alone, canFollow } from './answerable'

const note = (startBeat: number, duration = 1, midi = 60): ScoreNote =>
  ({ id: `${startBeat}/${midi}`, startBeat, duration, midi }) as ScoreNote
const ids = (notes: readonly ScoreNote[]) => notes.map(({ id }) => id)

describe('the notes struck alone', () => {
  it('are a line played one after another, held a touch into the next', () => {
    const line = [note(0, 1.04), note(1, 1), note(2, 1)]
    expect(alone(line)).toEqual(line)
  })

  it('take a chord as one, and leave out what comes under a held note', () => {
    const notes = [note(0), note(0, 1, 64), note(1, 3), note(2), note(5)]
    expect(ids(alone(notes))).toEqual(['0/60', '0/64', '1/60', '5/60'])
  })
})

describe('whether a hand can be followed', () => {
  const [piece] = pianoPieces()
  const [right, left] = ['Right', 'Left'].map(
    (name) => piece!.song.tracks.find((track) => track.name.includes(name))!.id,
  )
  const asked = (...askedOf: string[]) =>
    roomScore(piece!.song, { askedOf, heard: [] }).asked

  it('holds for either hand of the room’s piece, and not for both', () => {
    expect(canFollow(asked(right!))).toBe(true)
    expect(canFollow(asked(left!))).toBe(true)
    expect(canFollow(asked(right!, left!))).toBe(false)
  })

  it('does not hold for a part with nothing in it', () => {
    expect(canFollow([])).toBe(false)
  })
})
