// ── The Riff Tracker, from the sound of the strings to its notes ─────
// The whole Guitar in the riff tracker's mode, with its own detector, over
// plucked strings that are drawn here: what the microphone's buffer holds
// at each frame, and the notes the tracker writes of it.

import { cleanup, render } from '@solidjs/testing-library'
import type { Component } from 'solid-js'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { GuitarContextValue } from '@/contexts/GuitarContext'
import { GuitarProvider, useGuitar } from '@/contexts/GuitarContext'
import { TAB_GUITAR, TAB_HOME } from '@/features/tabs/constants'
import { midiToFreq } from '@/lib/scale-data'
import { setActiveTab } from '@/stores/ui-store'

const RATE = 48_000
const SIZE = 2048
const FRAME_MS = 16

const heard = vi.hoisted(() => ({ buffer: new Float32Array(0) }))

vi.mock('@/contexts/EngineContext', () => ({
  useEngines: () => ({
    audioEngine: {
      audioCtx: { sampleRate: 48_000 },
      getTimeData: () => heard.buffer,
      onMicLost: () => () => undefined,
      playTone: vi.fn(),
      setInstrument: vi.fn(),
      startMic: async () => Promise.resolve(true),
      stopAllNotes: vi.fn(),
      stopMic: vi.fn(),
      stopTone: vi.fn(),
    },
    ready: () => true,
  }),
}))

/** One plucked string, in ms from the start of the riff. */
interface Pluck {
  readonly midi: number
  readonly at: number
  /** When a finger stops it. It rings on without one. */
  readonly until?: number
}

const pluck = (midi: number, at: number, until?: number): Pluck => ({
  midi,
  at,
  until,
})

/** How loud these strings are together at `ms`: four partials that die away. */
function strings(plucks: readonly Pluck[], ms: number): number {
  let sum = 0
  for (const { midi, at, until } of plucks) {
    const age = ms - at
    if (age < 0) continue
    const over = until === undefined ? 0 : ms - until
    if (over > 8) continue
    const fade = Math.min(1, age / 2) * (over > 0 ? 1 - over / 8 : 1)
    const turn = 2 * Math.PI * midiToFreq(midi) * (age / 1000)
    const partials =
      Math.sin(turn) +
      0.5 * Math.sin(2 * turn) +
      0.3 * Math.sin(3 * turn) +
      0.15 * Math.sin(4 * turn)
    sum += 0.2 * fade * Math.exp(-age / 300) * partials
  }
  return sum
}

/** The Guitar in the riff tracker's mode, its microphone on. */
async function riffTracker(): Promise<GuitarContextValue> {
  let guitar: GuitarContextValue | undefined
  const Probe: Component = () => {
    guitar = useGuitar()
    return null
  }
  render(() => (
    <GuitarProvider>
      <Probe />
    </GuitarProvider>
  ))
  if (guitar === undefined) throw new Error('GuitarProvider did not render')
  setActiveTab(TAB_GUITAR)
  guitar.fretboard.setGuitarView('interactive')
  guitar.fretboard.setFretboardMode('riffTracker')
  await vi.advanceTimersByTimeAsync(0)
  expect(guitar.guitar.isMicActive()).toBe(true)
  return guitar
}

/** Plays the strings to the open microphone for `ms`, a frame at a time. */
function play(plucks: readonly Pluck[], ms: number, onFrame = () => {}): void {
  for (let now = 0; now < ms; now += FRAME_MS) {
    const from = now - (SIZE / RATE) * 1000
    heard.buffer = Float32Array.from({ length: SIZE }, (_, i) =>
      strings(plucks, from + (i / RATE) * 1000),
    )
    vi.advanceTimersByTime(FRAME_MS)
    onFrame()
  }
}

beforeEach(() => {
  localStorage.clear()
  setActiveTab(TAB_HOME)
  vi.useFakeTimers()
})

afterEach(() => {
  cleanup()
  setActiveTab(TAB_HOME)
  vi.useRealTimers()
})

it.each([
  [
    'on one string',
    [pluck(57, 100, 500), pluck(60, 500, 900), pluck(64, 900, 1300)],
    'A3 C4 E4',
  ],
  [
    'on strings that ring on',
    [pluck(57, 100), pluck(62, 500), pluck(67, 900)],
    'A3 D4 G4',
  ],
  [
    'with a rest between them',
    [pluck(57, 100, 300), pluck(60, 500, 700), pluck(64, 900, 1100)],
    'A3 C4 E4',
  ],
  [
    'the same one three times',
    [pluck(64, 100, 500), pluck(64, 500, 900), pluck(64, 900, 1300)],
    'E4 E4 E4',
  ],
])('writes each note of a riff once, %s', async (_, plucks, notes) => {
  const { riffTracker: riff } = (await riffTracker()).modes
  riff.startRecording()
  play(plucks, 1400)

  expect(riff.recordedNotes().map((note) => note.noteName)).toEqual(
    notes.split(' '),
  )
})

it('begins a riff with its own first note, not the last one of the riff before', async () => {
  const { riffTracker: riff } = (await riffTracker()).modes
  riff.startRecording()
  play([pluck(64, 100, 400)], 500)
  riff.stopRecording()
  riff.startRecording()
  play([pluck(57, 100, 400)], 500)

  expect(riff.recordedNotes().map((note) => note.noteName)).toEqual(['A3'])
})

it('never hears the note before a rest again as the next one begins', async () => {
  const { guitar } = await riffTracker()
  const heardAfterRest = new Set<number | null>()
  play([pluck(64, 0, 300)], 400)
  play([pluck(57, 100, 400)], 500, () => {
    heardAfterRest.add(guitar.detectedMidi())
  })

  expect([...heardAfterRest]).toEqual([null, 57])
})
