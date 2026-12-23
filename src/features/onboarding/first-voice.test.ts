// ============================================================
// First Light: what starts the take by itself, and what does not
// ============================================================

import { describe, expect, it } from 'vitest'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import { HELD_SEC, LOUD_RMS, startedSinging, WAIT_SEC } from './first-voice'

const RATE = 60
const hzOf = (midi: number): number => 440 * 2 ** ((midi - 69) / 12)

/** `seconds` of frames, each from its own time. */
function sound(
  seconds: number,
  frameAt: (t: number) => Omit<PitchFrame, 't'>,
): PitchFrame[] {
  return Array.from({ length: Math.round(seconds * RATE) }, (_, i) => ({
    t: i / RATE,
    ...frameAt(i / RATE),
  }))
}

/** One note held at `rms`. */
const note = (rms: number) => () => ({ f0: hzOf(57), conf: 0.9, rms })
/** Somebody talking in the room: a pitch that never stays. */
const talk = (rms: number) => (t: number) => ({
  f0: hzOf(48 + 5 * Math.sin(2 * Math.PI * 2.5 * t)),
  conf: 0.9,
  rms,
})

const QUIET_ROOM = 0.0015
/** A television across the room. */
const TALKING_ROOM = 0.012

describe('startedSinging', () => {
  it.each([
    ['a soft voice in a quiet room', QUIET_ROOM, 0.008],
    ['a voice well over a room with talk in it', TALKING_ROOM, 0.06],
  ])('hears %s at once', (_what, room, rms) => {
    expect(startedSinging(sound(0.1, note(rms)), room)).toBe(false)
    expect(startedSinging(sound(0.25, note(rms)), room)).toBe(true)
  })

  it('leaves the talk in the room to itself, however long it goes on', () => {
    for (const seconds of [0.5, 1, WAIT_SEC]) {
      expect(
        startedSinging(sound(seconds, talk(TALKING_ROOM)), TALKING_ROOM),
      ).toBe(false)
    }
  })

  it('hears somebody who was singing before it asked, once a note is held', () => {
    // The room was measured with their voice in it.
    const singing = (seconds: number) => sound(seconds, note(0.02))

    expect(startedSinging(singing(HELD_SEC / 2), 0.02)).toBe(false)
    expect(startedSinging(singing(HELD_SEC + 0.05), 0.02)).toBe(true)
  })

  it('never asks for more than a loud voice, whatever the room was', () => {
    expect(startedSinging(sound(0.25, note(LOUD_RMS + 0.01)), 0.5)).toBe(true)
  })

  it('waits for a voice that is in now, not one that has gone', () => {
    const gone = [
      ...sound(1.5, note(0.05)),
      { t: 1.5, f0: 0, conf: 0, rms: QUIET_ROOM },
    ]

    expect(startedSinging(gone, QUIET_ROOM)).toBe(false)
    expect(startedSinging([], QUIET_ROOM)).toBe(false)
  })
})
