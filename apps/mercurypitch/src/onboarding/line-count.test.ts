// ============================================================
// The count-in: four, three, two, one, and nothing over the first note
// ============================================================

import { describe, expect, it } from 'vitest'
import { COUNT_IN_BEAT_SEC, COUNT_IN_BEATS, COUNT_IN_SEC as SHARED_COUNT_IN_SEC, } from '@/lib/count-in'
import { COUNT_BEATS, COUNT_IN_SEC, COUNT_LEAD_SEC, COUNT_TONE_SEC, countNow, soundCount, } from './line-count'
import { EARLY_SEC } from './line-trace'
import { LINE_BEAT_SEC } from './sung-line'

describe('countNow', () => {
  const turn = (at: number) => countNow({ pass: 'turn', at })

  it('shares the four-beat, one-second count-in rule with the website', () => {
    expect(COUNT_BEATS).toBe(COUNT_IN_BEATS)
    expect(LINE_BEAT_SEC).toBe(COUNT_IN_BEAT_SEC)
    expect(COUNT_IN_SEC).toBe(SHARED_COUNT_IN_SEC)
    expect(COUNT_BEATS).toBe(4)
  })

  it('counts four beats down to the first note, a number a beat', () => {
    expect(
      [-4, -3.01, -3, -2.01, -2, -1.5, -1.01, -1, -0.5, -0.01].map(turn),
    ).toEqual([4, 4, 3, 3, 2, 2, 2, 1, 1, 1])
  })

  it('counts nothing before the first beat, nor once the note is due', () => {
    expect(turn(-COUNT_IN_SEC - 0.01)).toBeNull()
    expect(turn(0)).toBeNull()
    expect(turn(4)).toBeNull()
    expect(countNow(null)).toBeNull()
  })

  it("counts no one into Merc's call", () => {
    expect(countNow({ pass: 'call', at: -0.3 })).toBeNull()
  })
})

describe('soundCount', () => {
  it('puts a tone on each beat, on the note the tune starts on', () => {
    const played: { midi: number; seconds: number; at: number }[] = []
    soundCount(
      {
        play: (_ctx, midi, seconds, startAt) => {
          played.push({ midi, seconds, at: startAt ?? Number.NaN })
        },
      },
      { currentTime: 10 } as AudioContext,
      64,
    )

    expect(played.map((tone) => tone.midi)).toEqual([64, 64, 64, 64])
    expect(played.map((tone) => tone.at)).toEqual(
      [0, 1, 2, 3].map((beat) => 10 + COUNT_LEAD_SEC + beat * LINE_BEAT_SEC),
    )
    expect(played.every((tone) => tone.seconds === COUNT_TONE_SEC)).toBe(true)
  })

  it('is quiet again well before a voice is drawn or scored', () => {
    // The mic is raw: a count still sounding would be heard as the singer.
    const lastEnds = -LINE_BEAT_SEC + COUNT_TONE_SEC
    expect(lastEnds).toBeLessThan(-EARLY_SEC - 0.3)
    expect(COUNT_BEATS * LINE_BEAT_SEC).toBe(COUNT_IN_SEC)
  })
})
