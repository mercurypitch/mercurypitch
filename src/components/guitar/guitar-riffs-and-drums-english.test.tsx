// ============================================================
// The riff tracker and the drum machine in English, word for word
// ============================================================
//
// What two of the Guitar room's tools write, held to their whole English:
// the riff tracker from its first screen to a scored riff, and the drum
// machine at rest and playing, with the name of every drum where it stands
// on its lane, over its volume and in the tips. Written before the English
// moved into messages, and left as it was by the move.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { riffAt } from '@/features/guitar-practice/riff-tracker.fixture'
import type { RiffTrackerState } from '@/features/guitar-practice/RiffTrackerState'
import { createRiffTracker } from '@/features/guitar-practice/RiffTrackerState'
import { saidIn } from '@/tests/helpers/said-in'
import { DrumMachinePanel } from './DrumMachinePanel'
import { drumsAt } from './guitar-tools.fixture'
import { GuitarRiffTracker } from './GuitarRiffTracker'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

/** A button whose name is not what stands on it. */
const button = (name: string, face: string): string[] => [`name: ${name}`, face]

describe('the riff tracker in English', () => {
  const said = (riff: RiffTrackerState): string[] =>
    saidIn(render(() => <GuitarRiffTracker state={riff} />).container)

  /** The line a target melody is written in. */
  const TARGET = [
    'Target melody (notes or MIDI):',
    'name: Target melody notes',
    'hint: e.g. E4, G4, A4 or 64, 67, 69',
    ...button('Set target melody', 'Set'),
  ]

  /** What a riff that has been recorded can have done to it. */
  const DONE = [
    ...button('Record new riff', ' Re-record'),
    ...button('Score riff', 'Score'),
    ...button('Clear', 'Clear'),
  ]

  it('says what it is for, before a riff is recorded', () => {
    expect(said(createRiffTracker())).toEqual([
      'Riff Tracker',
      'Ready',
      ...button('Start recording riff', ' Record'),
      ...TARGET,
      'Record a riff: play your guitar into the mic, then score it against a target melody.',
    ])
  })

  it('counts the notes while it records', () => {
    expect(said(riffAt('recording'))).toEqual([
      'Riff Tracker',
      ' Recording...',
      ...button('Stop recording', ' Stop'),
      '0.0s',
      'Recorded (2 notes)',
      'tip: E4 · 329.6Hz · 0.5s',
      'E4',
      'tip: G4 · 392.0Hz · 1.2s',
      'G4',
    ])
  })

  it('counts one note as it counts two', () => {
    expect(said(riffAt('recording', [64]))[5]).toBe('Recorded (1 notes)')
  })

  it('says how long a riff was, and what can be done with it', () => {
    expect(said(riffAt('reviewing'))).toEqual([
      'Riff Tracker',
      'Review',
      ...DONE,
      ...TARGET,
      'Recorded (2 notes) · 2.6s',
      'tip: E4 · 329.6Hz · 0.5s',
      'E4',
      'tip: G4 · 392.0Hz · 1.2s',
      'G4',
    ])
  })

  it('scores a riff against its target', () => {
    expect(said(riffAt('scoring', [64, 67], [64, 67, 71]))).toEqual([
      'Riff Tracker',
      'Score',
      ...DONE,
      ...TARGET,
      'E4',
      'G4',
      'B4',
      'Recorded (2 notes) · 2.6s',
      'tip: E4 · 329.6Hz · 0.5s',
      'E4',
      'tip: G4 · 392.0Hz · 1.2s',
      'G4',
      'Score',
      '50 pts',
      '67%',
      'E4',
      'G4',
      'B4',
    ])
  })
})

describe('the drum machine in English', () => {
  /** Each drum as its lane, its volume and its tips name it. */
  const DRUMS = [
    'Kick',
    'Snare',
    'HH C',
    'HH O',
    'Tom H',
    'Tom M',
    'Tom L',
    'Crash',
  ]

  /** A lane: the drum to try, and a button for each of the sixteen steps. */
  const lane = (drum: string): string[] => [
    `tip: Test ${drum}`,
    drum,
    ...Array.from({ length: 16 }, (_, i) => `tip: ${drum} step ${i + 1}`),
  ]

  it.each([
    [false, 'Play', 'Stopped'],
    [true, 'Stop', 'Playing'],
  ])('names every control and every drum, playing: %s', (on, does, is) => {
    const { container } = render(() => (
      <DrumMachinePanel drumMachine={drumsAt(on)} />
    ))

    expect(saidIn(container)).toEqual([
      'Drum Machine',
      does,
      is,
      'Preset',
      'Basic Rock',
      'Funk',
      'Hip Hop',
      'Jazz',
      'Latin',
      'Empty',
      'Clear',
      'BPM',
      '120',
      ...Array.from({ length: 16 }, (_, i) => `${i + 1}`),
      ...DRUMS.flatMap(lane),
      ...DRUMS,
    ])
  })

  it('loads the preset its name stands for', () => {
    const drums = drumsAt()
    const load = vi.spyOn(drums, 'loadPreset')
    render(() => <DrumMachinePanel drumMachine={drums} />)
    const presets = screen.getByRole<HTMLSelectElement>('combobox')

    for (const option of presets.options) {
      fireEvent.change(presets, { target: { value: option.value } })
      expect(presets.selectedOptions[0]?.textContent).toBe(option.textContent)
    }
    expect(load.mock.calls.flat()).toEqual([
      'basic-rock',
      'funk',
      'hip-hop',
      'jazz',
      'latin',
      'empty',
    ])
  })
})
