// ============================================================
// Merc's glide: one line through a slide's notes, in his voice or the synth's
// ============================================================

import { describe, expect, it, vi } from 'vitest'
import type { VoicePoint } from '@/lib/demo-voice'
import type { PhraseNote } from '@/lib/sequence/sequence-engine'
import type { LoadedVoice } from './merc-sampler'
import { FLOOR, SAMPLED_GAIN } from './merc-sampler'
import { MERC_SAMPLES } from './merc-voice-set'

const played = vi.hoisted(() => ({
  calls: [] as { points: unknown; options: unknown }[],
  stops: 0,
}))
const ROOM_OUTPUT = vi.hoisted(() => ({ kind: 'room output' }))
vi.mock('@/components/room-kit/room-output', () => ({
  roomOutput: () => ROOM_OUTPUT,
}))
vi.mock('@/lib/demo-voice', () => ({
  playVoiceContour: (_ctx: unknown, points: unknown, options: unknown) => {
    played.calls.push({ points, options })
    return {
      stop: () => {
        played.stops += 1
      },
    }
  },
}))

const { GLIDE_HIGHEST, GLIDE_LOWEST, glideCall, glideLine, MOVE_SEC } =
  await import('./merc-glide')

const RATE = 48_000

/** A slide of nine semitones from `from`, as the range's demo gives it. */
function slide(from: number, sign: 1 | -1 = -1): PhraseNote[] {
  const notes: PhraseNote[] = [{ midi: from, at: 0, seconds: 0.4 }]
  for (let step = 1; step <= 9; step++) {
    notes.push({
      midi: from + sign * step,
      at: 0.4 + (step - 1) * 0.11,
      seconds: step === 9 ? 0.45 : 0.11,
    })
  }
  return notes
}

/** The set as decoded, each note a plain tone at its own pitch. */
function loadedVoice(): LoadedVoice {
  const buffers = new Map<number, AudioBuffer>()
  const priming = new Map<number, number>()
  for (const { midi } of MERC_SAMPLES) {
    const data = new Float32Array(Math.round(1.5 * RATE))
    const hz = 440 * 2 ** ((midi - 69) / 12)
    for (let n = 0; n < data.length; n++) {
      data[n] = 0.2 * Math.sin((2 * Math.PI * hz * n) / RATE)
    }
    buffers.set(midi, {
      sampleRate: RATE,
      getChannelData: () => data,
    } as unknown as AudioBuffer)
    priming.set(midi, 0)
  }
  return { buffers, priming }
}

/** A context that records what is scheduled on it. */
function fakeContext(now = 0) {
  const gain: (readonly [string, ...number[]])[] = []
  const starts: number[] = []
  const stops: number[] = []
  const wires: unknown[] = []
  let drawn = new Float32Array(0)
  const ctx = {
    currentTime: now,
    createBuffer: (_channels: number, length: number, sampleRate: number) => {
      drawn = new Float32Array(length)
      return { sampleRate, getChannelData: () => drawn }
    },
    createBufferSource: () => ({
      buffer: null,
      onended: null,
      connect: () => undefined,
      disconnect: () => undefined,
      start: (at: number) => starts.push(at),
      stop: (at: number) => stops.push(at),
    }),
    createGain: () => ({
      connect: (to: unknown) => wires.push(to),
      disconnect: () => undefined,
      gain: new Proxy(
        { value: SAMPLED_GAIN },
        {
          get: (target, name) =>
            name === 'value'
              ? target.value
              : (...args: number[]) => gain.push([String(name), ...args]),
        },
      ),
    }),
  }
  return {
    ctx: ctx as unknown as AudioContext,
    clock: ctx,
    gain,
    starts,
    stops,
    wires,
    drawn: () => drawn,
  }
}

describe('glideLine', () => {
  it('holds the first note, moves in one line, and holds the last', () => {
    const line = glideLine(slide(52))

    expect(line(0)).toBe(52)
    expect(line(0.4 - MOVE_SEC)).toBe(52)
    // Even steps, two to a move: a straight slide between them.
    const speed = (t: number): number => (line(t + 0.01) - line(t)) / 0.01
    for (let t = 0.35; t < 1.1; t += 0.03) {
      expect(speed(t)).toBeGreaterThan(-10.5)
      expect(speed(t)).toBeLessThan(-7.5)
    }
    // On the last note as it starts, then on it, with a little vibrato.
    expect(line(1.28)).toBeCloseTo(43, 6)
    for (let t = 1.28; t < 1.73; t += 0.02) {
      expect(Math.abs(line(t) - 43)).toBeLessThanOrEqual(0.14)
    }
  })

  it('goes up as it goes down', () => {
    const up = glideLine(slide(52, 1))
    const down = glideLine(slide(52, -1))

    for (let t = 0; t < 1.28; t += 0.05) {
      expect(up(t) - 52).toBeCloseTo(52 - down(t), 9)
    }
  })
})

describe('glideCall', () => {
  it('plays one sound for the whole slide, on its start, through the room output', () => {
    played.calls = []
    const { ctx, gain, starts, stops, wires, drawn } = fakeContext()

    const sung = glideCall(loadedVoice).sing(ctx, slide(52), 2)

    expect(starts).toEqual([2])
    expect(sung.endAt).toBeCloseTo(2 + 1.73, 9)
    expect(sung.onsets).toHaveLength(10)
    expect(stops[0]).toBeGreaterThan(sung.endAt)
    expect(wires).toContain(ROOM_OUTPUT)
    expect(played.calls).toHaveLength(0)
    // Drawn to its last moment, release and all, with nothing silent in it.
    const x = drawn()
    expect(x.length / RATE).toBeCloseTo(stops[0] - 2, 3)
    for (let from = 0; from + 960 < x.length; from += 960) {
      const loudest = x.slice(from, from + 960).reduce((a, b) => Math.max(a, b))
      expect(loudest).toBeGreaterThan(0.1)
    }
    // One opening and one release: the level is never touched in between.
    expect(gain.map(([name]) => name)).toEqual([
      'setValueAtTime',
      'exponentialRampToValueAtTime',
      'setValueAtTime',
      'setTargetAtTime',
    ])
  })

  it('starts when it is drawn, opening and all, on a phone too slow for its start', () => {
    const fake = fakeContext(1)
    const { createBuffer } = fake.clock
    fake.clock.createBuffer = (...args) => {
      fake.clock.currentTime = 1.35
      return createBuffer(...args)
    }

    const sung = glideCall(loadedVoice).sing(fake.ctx, slide(52), 1.1)

    const [start] = fake.starts
    expect(start).toBeGreaterThan(1.35)
    expect(start).toBeLessThan(1.4)
    expect(fake.gain[0]).toEqual(['setValueAtTime', FLOOR, start])
    // What his face and the singer's turn go by.
    expect(sung.onsets[0]).toBe(start)
    expect(sung.endAt).toBeCloseTo(start + 1.73, 9)
  })

  it('closes on its release when it is stopped, once', () => {
    const fake = fakeContext()
    const sung = glideCall(loadedVoice).sing(fake.ctx, slide(52), 0.1)
    fake.clock.currentTime = 0.8

    sung.stop()
    sung.stop()

    expect(fake.gain.at(-1)?.[0]).toBe('setTargetAtTime')
    expect(fake.gain.at(-1)?.[2]).toBe(0.8)
    expect(fake.stops).toHaveLength(2)
    expect(fake.stops[1]).toBeLessThan(1.1)
  })

  it.each([
    ['his voice has not loaded', () => null, 52],
    ['the slide goes past his voice', loadedVoice, GLIDE_LOWEST + 5],
  ])('slides the same line on the synth when %s', (_why, loaded, from) => {
    played.calls = []
    played.stops = 0
    const { ctx, starts } = fakeContext()

    const sung = glideCall(loaded).sing(ctx, slide(from), 0)

    expect(starts).toHaveLength(0)
    expect(played.calls).toHaveLength(1)
    const points = played.calls[0].points as VoicePoint[]
    const line = glideLine(slide(from))
    for (const { t, cents } of points) {
      expect(cents).toBeCloseTo((line(t) - from) * 100, 6)
    }
    // Loud to its end, then closed: a slide has no rest in it.
    expect(points.slice(0, -1).every(({ level }) => level > 0)).toBe(true)
    expect(points.at(-1)?.level).toBe(0)
    sung.stop()
    expect(played.stops).toBe(1)
  })

  it('reaches a slide to either end of his voice', () => {
    played.calls = []
    const { ctx } = fakeContext()

    glideCall(loadedVoice).sing(ctx, slide(GLIDE_LOWEST, 1), 0)
    glideCall(loadedVoice).sing(ctx, slide(GLIDE_HIGHEST, -1), 0)

    expect(played.calls).toHaveLength(0)
  })

  it('reports which voice slid when it changes, not every slide', () => {
    const said: unknown[] = []
    let voice: LoadedVoice | null = null
    const call = glideCall(
      () => voice,
      (_event, detail) => said.push(detail),
    )
    const { ctx } = fakeContext()

    call.sing(ctx, slide(52), 0)
    call.sing(ctx, slide(52), 3)
    voice = loadedVoice()
    call.sing(ctx, slide(52), 6)

    expect(said).toEqual([{ voice: 'synth' }, { voice: 'sampler' }])
  })

  it('has nothing to do for no notes', () => {
    const { ctx, starts } = fakeContext()

    expect(glideCall(loadedVoice).sing(ctx, [], 1).endAt).toBe(1)
    expect(starts).toHaveLength(0)
  })
})
