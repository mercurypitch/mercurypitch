// The room's own piece can be played on the glass: whole bars, and a melody
// that stays in reach of the keys on the screen.
import { describe, expect, it } from 'vitest'
import { roomScore } from '../run/room-score'
import { firstFrom } from '../run/room-score'
import { handParts } from './piano-hands'
import { bestStart, REST_BEATS, restsAt } from './piano-octave'
import { pianoPieces } from './piano-pieces'

const [piece] = pianoPieces()
const parts = handParts(piece!.song, null)

describe('the piece that comes with the Piano room', () => {
  it('has two hands and sixteen whole bars', () => {
    expect(parts.hands?.right.id).toBe('right')
    expect(parts.hands?.left.id).toBe('left')
    const score = roomScore(piece!.song, {
      askedOf: ['right', 'left'],
      heard: [],
    })
    expect(score.bars).toHaveLength(16)
  })

  it('never asks the right hand for a key that is not on the screen', () => {
    const { asked } = roomScore(piece!.song, { askedOf: ['right'], heard: [] })
    let start = bestStart(asked, 0, 12, null)
    const starts = new Set([start])
    for (let beat = 0; beat < 64; beat += 0.05) {
      if (restsAt(asked, beat)) start = bestStart(asked, beat, 12, start)
      starts.add(start)
      const next = asked[firstFrom(asked, beat)]
      if (next === undefined || next.startBeat > beat + REST_BEATS) continue
      expect(next.midi).toBeGreaterThanOrEqual(start)
      expect(next.midi).toBeLessThanOrEqual(start + 12)
    }
    expect([...starts].sort()).toEqual([60, 72])
  })
})
