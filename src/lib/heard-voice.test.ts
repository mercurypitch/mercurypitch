// ============================================================
// Heard voice: a frame that is drawn, and the runs that make a voice
// ============================================================

import { describe, expect, it } from 'vitest'
import { AUDIBLE_RMS, heardFrame, lastVoice, SLIP_SEC, VOICE_GAP_SEC, VOICE_MIN_SEC, voiceRuns, } from './heard-voice'
import type { PitchFrame } from './pitch-f0-stream'

const RATE = 60

/** `seconds` of frames from `from`, RATE a second. */
function span(
  from: number,
  seconds: number,
  frame: Omit<PitchFrame, 't'>,
  rate = RATE,
): PitchFrame[] {
  return Array.from({ length: Math.round(seconds * rate) }, (_, i) => ({
    t: from + i / rate,
    ...frame,
  }))
}

const ROOM = { f0: 0, conf: 0, rms: 0.002 }
const SOFT = { f0: 220, conf: 0.9, rms: 0.008 }

describe('heardFrame', () => {
  it('hears a pitch it is sure of, louder than a quiet room', () => {
    expect(heardFrame({ t: 0, ...SOFT })).toBe(true)
    expect(heardFrame({ t: 0, ...SOFT, rms: AUDIBLE_RMS })).toBe(true)
  })

  it('hears nothing in a sound with no pitch, an unsure one, or a quiet one', () => {
    expect(heardFrame({ t: 0, f0: 0, conf: 0, rms: 0.3 })).toBe(false)
    expect(heardFrame({ t: 0, ...SOFT, conf: 0.4 })).toBe(false)
    expect(heardFrame({ t: 0, ...SOFT, rms: AUDIBLE_RMS / 2 })).toBe(false)
  })
})

describe('voiceRuns', () => {
  it('finds no voice in a quiet room, or in a loud one with no pitch', () => {
    expect(voiceRuns([])).toEqual([])
    expect(voiceRuns(span(0, 2, ROOM))).toEqual([])
    expect(voiceRuns(span(0, 2, { f0: 0, conf: 0, rms: 0.4 }))).toEqual([])
  })

  it('finds a soft voice that was already singing as the window opened', () => {
    const frames = span(0, 1, SOFT)

    expect(voiceRuns(frames)).toEqual([
      { first: 0, last: 59, from: 0, to: 59 / RATE },
    ])
  })

  it('passes over a click', () => {
    const click = span(1, VOICE_MIN_SEC - 0.05, { ...SOFT, rms: 0.3 })

    expect(voiceRuns([...span(0, 1, ROOM), ...click])).toEqual([])
  })

  it('keeps a voice whole over a consonant, and ends it at a silence', () => {
    const sung = (gap: number): PitchFrame[] => [
      ...span(0, 1, SOFT),
      ...span(1, gap, ROOM),
      ...span(1 + gap, 1, SOFT),
    ]

    expect(voiceRuns(sung(VOICE_GAP_SEC - 0.1))).toHaveLength(1)
    expect(voiceRuns(sung(VOICE_GAP_SEC + 0.1))).toHaveLength(2)
  })

  it('keeps a voice whole while the screen draws nothing', () => {
    // Two seconds with no frames at all: the app was busy, not the singer.
    const frames = [...span(0, 1, SOFT), ...span(3, 1, SOFT)]

    expect(voiceRuns(frames)).toHaveLength(1)
  })

  it('hears a voice on a screen that draws three frames a second', () => {
    const frames = [...span(0, 1, ROOM, 3), ...span(1, 2, SOFT, 3)]

    const runs = voiceRuns(frames)

    expect(runs).toHaveLength(1)
    expect(runs[0].from).toBe(1)
  })
})

describe('lastVoice', () => {
  const at = (midi: number) => ({
    ...SOFT,
    f0: 440 * 2 ** ((midi - 69) / 12),
  })

  it('has no voice to give in a room without one', () => {
    expect(lastVoice([])).toBeNull()
    expect(lastVoice(span(0, 2, ROOM))).toBeNull()
  })

  it('counts a note from where the voice settled on it, not the way up', () => {
    const scoop = Array.from({ length: 30 }, (_, i) => ({
      t: i / RATE,
      ...at(52 + i / 6),
    }))

    const voice = lastVoice([...scoop, ...span(0.5, 1, at(57))])

    expect(voice?.voiceSec).toBeCloseTo(1.5 - 1 / RATE, 6)
    // The last semitone of the scoop is within the note's own width.
    expect(voice?.heldSec).toBeGreaterThan(1)
    expect(voice?.heldSec).toBeLessThan(1.15)
    expect(voice?.to).toBeCloseTo(1.5 - 1 / RATE, 6)
  })

  it('holds a note through a slip, and starts over on another note', () => {
    const over = (sec: number): PitchFrame[] => [
      ...span(0, 1, at(57)),
      ...span(1, sec, at(60)),
      ...span(1 + sec, 0.5, at(57)),
    ]

    expect(lastVoice(over(SLIP_SEC - 0.04))?.heldSec).toBeGreaterThan(1.4)
    expect(lastVoice(over(SLIP_SEC + 0.1))?.heldSec).toBeLessThan(0.55)
  })

  it('counts the time on a note, not the gaps in it: a flat phrase is not a hold', () => {
    // A syllable, a consonant with no pitch in it, a syllable: all on one note.
    const flat = span(0, 1.5, at(46)).map((frame) =>
      frame.t % 0.2 < 0.12 ? frame : { ...frame, ...ROOM },
    )

    const voice = lastVoice(flat)

    expect(voice?.voiceSec).toBeGreaterThan(1.3)
    expect(voice?.heldSec).toBeLessThan(0.9)
    expect(voice?.voicedSec).toBeCloseTo(voice?.heldSec ?? 0, 6)
  })

  it('counts a note through readings lost for a frame, and on a slow screen', () => {
    // A soft voice, one frame in four not sure enough.
    const soft = span(0, 1.5, at(57)).map((frame, i) =>
      i % 4 === 2 ? { ...frame, conf: 0.2 } : frame,
    )
    const slow = Array.from({ length: 6 }, (_, i) => ({ t: i / 3, ...at(57) }))

    expect(lastVoice(soft)?.heldSec).toBeGreaterThan(1.4)
    expect(lastVoice(slow)?.heldSec).toBeCloseTo(5 / 3, 6)
  })

  it('counts a note through a pitch lost while the sound goes on, not through a dip', () => {
    // A low voice's vibrato: the detector loses the pitch as it sweeps, a
    // tenth of a second at a time, and the voice is as loud as ever.
    const low = span(0, 1.5, at(41)).map((frame, i) =>
      i % 11 < 6 ? frame : { ...frame, f0: 0, conf: 0 },
    )
    // The same gaps, half as loud: a consonant, and somebody talking.
    const talk = low.map((frame) =>
      frame.f0 > 0 ? frame : { ...frame, rms: frame.rms / 2 },
    )

    expect(lastVoice(low)?.heldSec).toBeGreaterThan(1.35)
    expect(lastVoice(talk)?.heldSec).toBeLessThan(0.75)
  })

  it('counts a note through a reading lost at 30 frames a second, dip and all', () => {
    // A phone in Low Power Mode draws 30: one lost is twice as long there.
    const saving = span(0, 1.5, at(57), 30).map((frame, i) =>
      i % 4 === 2 ? { ...frame, ...ROOM } : frame,
    )

    expect(lastVoice(saving)?.heldSec).toBeGreaterThan(1.4)
  })

  it('never holds talk, whose pitch moves on with every syllable', () => {
    const talk = Array.from({ length: 180 }, (_, i) => ({
      t: i / RATE,
      ...at(48 + 5 * Math.sin((2 * Math.PI * i) / 24)),
    }))

    const voice = lastVoice(talk)

    expect(voice?.voiceSec).toBeGreaterThan(2.9)
    expect(voice?.heldSec).toBeLessThan(0.3)
  })
})
