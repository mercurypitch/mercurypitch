// ============================================================
// First note: when a take starts, when it is over, and what it is named
// ============================================================

import { describe, expect, it } from 'vitest'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import { HINT_SEC, HOLD_SEC, noteSoFar, QUIET_SEC, readTake, RECENT_SEC, SHORT_HOLD_SEC, VOICE_ANY_SEC, VOICE_ENOUGH_SEC, } from './first-note'
import { DEMO_MIDI, laneFor, voiceStrokes } from './note-lane'

const RATE = 60

type At = (t: number) => Omit<PitchFrame, 't'>

/** Frames from `from` to `to` s, `rate` a second. */
function span(from: number, to: number, frame: At, rate = RATE): PitchFrame[] {
  const count = Math.round((to - from) * rate)
  return Array.from({ length: count }, (_, i) => {
    const t = from + i / rate
    return { t, ...frame(t - from) }
  })
}

const hz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12)
const room =
  (rms = 0.002): At =>
  () => ({ f0: 0, conf: 0, rms })
/** A note, by its MIDI number at each moment. */
const sung =
  (midi: number | ((t: number) => number), rms = 0.05): At =>
  (t) => ({
    f0: hz(typeof midi === 'number' ? midi : midi(t)),
    conf: 0.95,
    rms,
  })
const A3 = 57
const C4 = 60

/** How long after the first frame `frames` names a note, s; null for never. */
function namedAfter(frames: readonly PitchFrame[]): number | null {
  for (let i = 1; i <= frames.length; i++) {
    if (readTake(frames.slice(0, i)).kind === 'done') return frames[i - 1].t
  }
  return null
}

const noteIn = (frames: readonly PitchFrame[]): string | null => {
  const reading = readTake(frames)
  return reading.kind === 'done' ? reading.note.note : null
}

describe('a voice that is drawn', () => {
  // The run that was missed on a phone: the lane drew the line for as long
  // as the singer sang, and the take never began.
  it.each([
    ['soft', 0.007],
    ['at arm’s length', 0.02],
    ['full', 0.12],
  ])('is named after a second, singing %s as the mic opens', (_, rms) => {
    const frames = span(0, 3, sung(A3, rms))

    const at = namedAfter(frames)

    expect(at).not.toBeNull()
    expect(at ?? 0).toBeLessThan(HOLD_SEC + 0.1)
    expect(noteIn(frames)).toBe('A3')
  })

  it('is heard over the noise of the room it is in', () => {
    const frames = [...span(0, 1, room(0.006)), ...span(1, 3, sung(A3, 0.015))]

    expect(namedAfter(frames) ?? 0).toBeLessThan(1 + HOLD_SEC + 0.1)
  })

  it('counts whenever the lane has a line for it', () => {
    const lane = laneFor(390, 200)
    for (const rms of [0.004, 0.0059, 0.006, 0.008, 0.02, 0.3]) {
      const frames = span(0, 3, sung(A3, rms))
      const drawn = voiceStrokes(frames, 3, lane, DEMO_MIDI).length > 0

      expect([rms, readTake(frames).kind === 'done']).toEqual([rms, drawn])
    }
  })
})

describe('the hold', () => {
  it('fills while the note is held', () => {
    const at = (sec: number) => readTake(span(0, sec, sung(A3)))

    expect(at(0.3)).toMatchObject({ kind: 'taking' })
    const half = at(HOLD_SEC / 2)
    expect(half.kind === 'taking' ? half.progress : 0).toBeCloseTo(0.5, 1)
    expect(at(HOLD_SEC + 0.05).kind).toBe('done')
  })

  it('does not count the scoop up to the note, or name it', () => {
    // A slow scoop of a fifth, then the note.
    const scoop = sung((t) => A3 - 7 * (1 - Math.min(1, t / 0.6)))
    const frames = span(0, 3, scoop)

    expect(namedAfter(frames) ?? 0).toBeGreaterThan(HOLD_SEC + 0.4)
    expect(noteIn(frames)).toBe('A3')
  })

  it('names the note the voice moved to and held', () => {
    const frames = [...span(0, 0.9, sung(C4)), ...span(0.9, 2.1, sung(A3))]

    expect(noteIn(frames)).toBe('A3')
  })

  it('rides out vibrato, and an octave slip in the reading', () => {
    const vibrato = (t: number): number =>
      A3 + 0.8 * Math.sin(2 * Math.PI * 5.5 * t)
    const frames = span(0, 1.2, sung(vibrato)).map((frame, i) =>
      i === 30 || i === 31 ? { ...frame, f0: frame.f0 * 2 } : frame,
    )

    expect(noteIn(frames)).toBe('A3')
  })

  it('names a note let go of early, once it is clear it was let go of', () => {
    const note = span(0, SHORT_HOLD_SEC + 0.1, sung(A3))
    const end = SHORT_HOLD_SEC + 0.1

    expect(readTake(note).kind).toBe('taking')
    expect(noteIn([...note, ...span(end, end + 0.3, room())])).toBe('A3')
  })

  it('names a short note with a scoop up to it', () => {
    // A fourth up in a third of a second, and little more than half a second
    // on the note: the way up is not somebody talking.
    const scoop = sung((t) => A3 - 5 * (1 - Math.min(1, t / 0.35)))

    expect(noteIn([...span(0, 1, scoop), ...span(1, 1.5, room())])).toBe('A3')
  })

  it.each([60, 30])(
    'names a low voice through its vibrato as soon as any, at %i frames a second',
    (rate) => {
      // F2: the detector loses the pitch as it sweeps through the note, and
      // has it again at either end. The voice is as loud all the way.
      const shaken: At = (t) => {
        const turn = 2 * Math.PI * 5.5 * t
        const lost = Math.abs(Math.cos(turn)) > 0.5
        const frame = sung(41 + 0.6 * Math.sin(turn), 0.03)(t)
        return lost ? { ...frame, f0: 0, conf: 0 } : frame
      }

      expect(namedAfter(span(0, 2, shaken, rate)) ?? 99).toBeLessThan(
        HOLD_SEC + 0.15,
      )
    },
  )

  it('names a voice that never sits still by where most of it was', () => {
    // A wavering first try, a tone and a half either side.
    const waver = (t: number): number =>
      A3 + 1.8 * Math.sin(2 * Math.PI * 1.3 * t)
    const frames = span(0, 4, sung(waver))

    const at = namedAfter(frames)

    expect(at).not.toBeNull()
    expect(at ?? 0).toBeLessThan(VOICE_ENOUGH_SEC + 0.1)
    expect(['G#3', 'A3', 'A#3']).toContain(noteIn(frames))
  })

  it('names a voice that goes where it likes in the end, and not before', () => {
    // A siren, a fourth either side: it is on no note, and it is singing.
    const siren = (t: number): number => A3 + 5 * Math.sin(2 * t)

    const at = namedAfter(span(0, 7, sung(siren)))

    expect(at ?? 0).toBeGreaterThan(VOICE_ENOUGH_SEC + 0.5)
    expect(at ?? 99).toBeLessThan(VOICE_ANY_SEC + 0.1)
  })

  it('keeps a slow screen listening until it has heard enough to name', () => {
    // Four frames a second: a second of voice is four of them.
    const slow = (sec: number) => span(0, sec, sung(A3), 4)

    expect(readTake(slow(2))).toEqual({ kind: 'taking', progress: 1 })
    expect(noteIn(slow(3.5))).toBe('A3')
  })
})

/**
 * Talk, as a man reading aloud gives it: a syllable of about 0.14 s whose
 * pitch falls through it, a gap with no pitch in it, and on to the next,
 * higher or lower. `ends` is the MIDI number a phrase comes to rest on.
 */
function talk(from: number, to: number, ends: number | null = null) {
  const steps = [3, -1, 1.5, 4.5, 0, -2.5, 2, 5, -0.5, -3, 1, -2]
  const rests = ends === null ? to : to - 0.6
  return span(from, to, (t) => {
    const syllable = Math.floor(t / 0.22)
    const into = t - syllable * 0.22
    if (into > 0.14) return { f0: 0, conf: 0, rms: 0.01 }
    const midi =
      ends !== null && from + t >= rests
        ? ends
        : 46 + steps[syllable % steps.length] - 8 * (into - 0.07)
    return { f0: hz(midi), conf: 0.9, rms: 0.02 }
  })
}

describe('talk in the room', () => {
  it('is no note, for as long as anybody goes on without a breath', () => {
    const frames = talk(0, VOICE_ANY_SEC - 0.2)

    expect(namedAfter(frames)).toBeNull()
    // It is heard, and the ring shows it: there is no note in it.
    expect(readTake(frames).kind).toBe('taking')
  })

  it('is no note where a phrase comes to rest on one either', () => {
    const phrase = [...talk(0, 1.8, 44), ...span(1.8, 2.8, room())]

    expect(namedAfter(phrase)).toBeNull()
    expect(readTake(phrase)).toEqual({ kind: 'waiting', hint: 'longer' })
  })
})

describe('while there is no voice', () => {
  it('says nothing at first, and names no note in a noise', () => {
    expect(readTake([])).toEqual({ kind: 'waiting', hint: null })
    expect(readTake(span(0, 2, room()))).toEqual({
      kind: 'waiting',
      hint: null,
    })
    // A clap, a cough, a door: loud, and no pitch in it.
    expect(readTake(span(0, 4, room(0.2)))).toEqual({
      kind: 'waiting',
      hint: null,
    })
  })

  it('asks for a longer note after one let go of too soon', () => {
    const short = [...span(0, 0.3, sung(A3)), ...span(0.3, 1, room())]

    expect(readTake(short)).toEqual({ kind: 'waiting', hint: 'longer' })
  })

  it('asks for one longer note after a few short ones', () => {
    const three = [0, 1, 2].flatMap((i) =>
      span(0.6 * i, 0.6 * (i + 1), sung(A3 + 2 * i)),
    )

    expect(readTake([...three, ...span(1.8, 2.4, room())])).toEqual({
      kind: 'waiting',
      hint: 'longer',
    })
  })

  it('asks for something easier after a while of silence', () => {
    expect(readTake(span(0, HINT_SEC + 0.1, room()))).toEqual({
      kind: 'waiting',
      hint: 'easier',
    })
  })

  it('asks a singer it can only just hear to come closer', () => {
    // Singing under the level the lane draws from.
    const faint = span(0, HINT_SEC + 0.1, sung(A3, 0.004))

    expect(readTake(faint)).toEqual({ kind: 'waiting', hint: 'closer' })
  })

  it('gives the mic back after a long quiet, from the last voice on', () => {
    const quiet = span(0, QUIET_SEC + 0.1, room())
    expect(readTake(quiet)).toEqual({ kind: 'quiet' })

    const late = [
      ...span(0, 20, room()),
      ...span(20, 20.3, sung(A3)),
      ...span(20.3, QUIET_SEC + 0.1, room()),
    ]
    expect(readTake(late).kind).toBe('waiting')
  })
})

describe('noteSoFar', () => {
  it('has the note as soon as it could be named, and none before', () => {
    expect(noteSoFar([])).toBeNull()
    expect(noteSoFar(span(0, 1, room()))).toBeNull()
    expect(noteSoFar(span(0, 0.3, sung(A3)))).toBeNull()
    expect(noteSoFar(span(0, SHORT_HOLD_SEC + 0.05, sung(A3)))?.note).toBe('A3')
  })

  it('has it for a tap that comes as they stop, not for one long after', () => {
    const sangThen = (silence: number): PitchFrame[] => [
      ...span(0, 1, sung(A3)),
      ...span(1, 1 + silence, room()),
    ]

    expect(noteSoFar(sangThen(RECENT_SEC - 0.2))?.note).toBe('A3')
    expect(noteSoFar(sangThen(RECENT_SEC + 0.2))).toBeNull()
  })
})
