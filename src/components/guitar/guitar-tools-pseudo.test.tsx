// ============================================================
// The Guitar room's tools in the pseudo-language
// ============================================================
//
// What the riff tracker, the drum machine, the tuner, the panel of audio
// devices and the map of the signal's way write comes through the language
// layer (guitar-tools.messages.ts), and the first and the third carry the
// name of their mode (guitar-modes.messages.ts). So a panel that stands open
// while the language changes shows none of it in plain English, in any phase
// of a riff, at any reading of a string, for any input.
//
// What still reads as it did is named: three tunings called by their notes,
// the unit of a pitch, and a device's own name.

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const env = vi.hoisted(() => ({
  frequency: 0,
  inputs: [] as MediaDeviceInfo[],
  outputs: [] as MediaDeviceInfo[],
}))

vi.mock('./guitar-tools.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { GUITAR_TOOLS } = await importOriginal<{ GUITAR_TOOLS: object }>()
  return { GUITAR_TOOLS: noteAsked('i18n:guitar-tools', GUITAR_TOOLS) }
})
vi.mock('@/lib/pitch-detector', () => ({
  PitchDetector: class {
    detect = () => ({ frequency: env.frequency, clarity: 0.9 })
  },
}))
vi.mock('@/lib/mic-manager', () => ({
  listAudioInputs: () => Promise.resolve(env.inputs),
  listAudioOutputs: () => Promise.resolve(env.outputs),
}))

import { riffAt } from '@/features/guitar-practice/riff-tracker.fixture'
import { createRiffTracker } from '@/features/guitar-practice/RiffTrackerState'
import { turned } from '@/tests/helpers/language-turned'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { AudioDeviceSettings } from './AudioDeviceSettings'
import { DrumMachinePanel } from './DrumMachinePanel'
import { deviceNamed, devicesAt, drumsAt } from './guitar-tools.fixture'
import { GuitarRiffTracker } from './GuitarRiffTracker'
import { GuitarSignalFlow } from './GuitarSignalFlow'
import { GuitarTuner } from './GuitarTuner'

/** What a tuner writes alike in every language: three tunings, the unit of a
 *  pitch, and the highest string, whose name is a small letter: "e (high)". */
const TUNER_NAMES = ['Drop D', 'Open G', 'DADGAD', 'Hz', 'e (']

let next: (() => void) | null = null

beforeEach(() => {
  env.frequency = 0
  env.inputs = []
  env.outputs = []
  vi.stubGlobal('requestAnimationFrame', (draw: () => void) => {
    next = draw
    return 1
  })
  vi.stubGlobal('cancelAnimationFrame', () => undefined)
})

afterEach(() => {
  cleanup()
  next = null
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("the Guitar room's tools in the pseudo-language", () => {
  it.each([
    ['before it records', () => createRiffTracker(), 10],
    ['while it records', () => riffAt('recording'), 10],
    ['over a riff', () => riffAt('reviewing'), 18],
    ['over a score', () => riffAt('scoring', [64, 67], [64, 67, 71]), 27],
  ])(
    'says nothing in plain English in the riff tracker %s',
    (_, riff, lines) => {
      const { container } = render(() => <GuitarRiffTracker state={riff()} />)

      expect(turned(container)).toEqual([lines, lines, []])
    },
  )

  it.each([false, true])(
    'says nothing in plain English in the drum machine, playing: %s',
    (playing) => {
      const { container } = render(() => (
        <DrumMachinePanel drumMachine={drumsAt(playing)} />
      ))

      expect(turned(container)).toEqual([181, 181, []])
    },
  )

  it.each([
    ['before a string is played', 0, 37],
    ['with a string in tune', 110, 40],
    ['with a string nearly in tune', 110.5, 40],
    ['with a string too high', 111.5, 40],
    ['with the lowest string too low', 81.5, 40],
    ['with the highest string in tune', 329.63, 40],
  ])('says nothing in plain English in the tuner %s', (_, hz, lines) => {
    env.frequency = hz
    const { container } = render(() => (
      <GuitarTuner
        isActive={() => true}
        getTimeData={() => new Float32Array(hz === 0 ? 0 : 8)}
        sampleRate={() => 48000}
      />
    ))
    next?.()

    expect(turned(container, TUNER_NAMES)).toEqual([lines, lines, []])
  })

  it('says nothing in plain English of a string that is held in tune', () => {
    env.frequency = 110
    const { container } = render(() => (
      <GuitarTuner
        isActive={() => true}
        getTimeData={() => new Float32Array(8)}
        sampleRate={() => 48000}
      />
    ))
    for (let i = 0; i < 9; i++) next?.()

    expect(turned(container, TUNER_NAMES)).toEqual([41, 41, []])
  })

  it.each([
    ['without names', '', 11],
    ['with names of their own', 'iRig HD 2', 9],
  ])(
    'says nothing in plain English of audio devices %s',
    async (_, label, lines) => {
      env.inputs = [deviceNamed(label), deviceNamed('')]
      env.outputs = [deviceNamed(label, 'audiooutput')]
      const { container } = render(() => (
        <AudioDeviceSettings {...devicesAt()} />
      ))
      await Promise.resolve()
      await Promise.resolve()
      await Promise.resolve()

      expect(turned(container, ['iRig HD 2'])).toEqual([lines, lines, []])
    },
  )

  it.each([
    ['mic', 0],
    ['midi', 12_400],
    ['keyboard', 0],
  ] as const)(
    "says nothing in plain English on the signal's way from the %s input",
    (mode, combo) => {
      const { container } = render(() => (
        <GuitarSignalFlow
          inputMode={() => mode}
          detectedMidi={() => 64}
          isPlaying={() => false}
          combo={() => combo}
        />
      ))

      expect(turned(container)).toEqual([7, 7, []])
    },
  )

  it('has come to every message', () => {
    expect(neverAsked('i18n:guitar-tools')).toEqual([])
  })
})
