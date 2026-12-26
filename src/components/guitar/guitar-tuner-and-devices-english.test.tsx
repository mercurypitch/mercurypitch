// ============================================================
// The tuner, the devices and the signal's way in English
// ============================================================
//
// What the Guitar room's tuner, its panel of audio devices and the map of
// where the signal goes write, held to their whole English: the tuner
// before a string is played and at every reading, in each of its tunings,
// the devices with and without a name, and the map for each input. Written
// before the English moved into messages, and left as it was by the move.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { saidIn } from '@/tests/helpers/said-in'
import type { AudioDeviceSettingsProps } from './AudioDeviceSettings'
import { AudioDeviceSettings } from './AudioDeviceSettings'
import { deviceNamed, devicesAt } from './guitar-tools.fixture'
import type { GuitarSignalFlowProps } from './GuitarSignalFlow'
import { GuitarSignalFlow } from './GuitarSignalFlow'
import { GuitarTuner } from './GuitarTuner'

const env = vi.hoisted(() => ({
  frequency: 0,
  inputs: [] as MediaDeviceInfo[],
  outputs: [] as MediaDeviceInfo[],
}))

vi.mock('@/lib/pitch-detector', () => ({
  PitchDetector: class {
    detect = () => ({ frequency: env.frequency, clarity: 0.9 })
  },
}))
vi.mock('@/lib/mic-manager', () => ({
  listAudioInputs: () => Promise.resolve(env.inputs),
  listAudioOutputs: () => Promise.resolve(env.outputs),
}))

let next: (() => void) | null = null

/** Let `count` frames go by. */
function frames(count: number): void {
  for (let i = 0; i < count; i++) next?.()
}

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
})

describe('the tuner in English', () => {
  /** The tuner, listening to a string at `hz` for `count` frames. */
  function tuner(hz = 0, count = 1): HTMLElement {
    env.frequency = hz
    const { container } = render(() => (
      <GuitarTuner
        isActive={() => true}
        getTimeData={() => new Float32Array(hz === 0 ? 0 : 8)}
        sampleRate={() => 48000}
      />
    ))
    frames(count)
    return container
  }

  /** The needle's scale, which stands between the tunings and the reading. */
  const SCALE = ['-50', '-25', '0', '+25', '+50']

  /** What the tuner says of the string it hears. */
  const reading = (root: Element): string[] => {
    const said = saidIn(root)
    return said.slice(
      said.indexOf('+50') + 1,
      said.findIndex((line) => line.startsWith('name: Play and tune')),
    )
  }

  /** A string's button: its name, its note alone, and the pitch it wants. */
  const string = (name: string, hz: string): string[] => {
    const note = name.replace(/\d/u, '')
    return [
      `name: Play and tune ${name}`,
      `tip: Play ${note} reference tone`,
      note,
      hz,
    ]
  }

  it('names its tunings and its strings before one is played', () => {
    expect(saidIn(tuner())).toEqual([
      'Tuner',
      'name: Tuning preset',
      'Standard',
      'Drop D',
      '½ Step Down',
      'Open G',
      'DADGAD',
      ...SCALE,
      'Play a string...',
      ...string('E2', '82.4'),
      ...string('A2', '110.0'),
      ...string('D3', '146.8'),
      ...string('G3', '196.0'),
      ...string('B3', '246.9'),
      ...string('E4', '329.6'),
    ])
  })

  it.each([
    [110, ['0.0¢', 'A', '110.0\u00a0Hz', ' In Tune']],
    [110.5, ['+7.9¢', 'A', '110.0\u00a0Hz', ' Close']],
    [109.5, ['−7.9¢', 'A', '110.0\u00a0Hz', ' Close']],
    [111.5, ['+23.4¢', 'A', '110.0\u00a0Hz', ' Sharp']],
    [108.5, ['−23.8¢', 'A', '110.0\u00a0Hz', ' Flat']],
    [83.5, ['+22.7¢', 'E (low)', '82.4\u00a0Hz', ' Sharp']],
    [329.63, ['0.0¢', 'e (high)', '329.6\u00a0Hz', ' In Tune']],
  ])('reads a string at %d Hz', (hz, said) => {
    expect(reading(tuner(hz))).toEqual(said)
  })

  it('says a string is held once it has stood in tune', () => {
    expect(reading(tuner(110, 8))).toEqual([
      '0.0¢',
      'A',
      '110.0\u00a0Hz',
      ' In Tune',
    ])
    cleanup()

    expect(reading(tuner(110, 9))).toEqual([
      '0.0¢',
      'A',
      '110.0\u00a0Hz',
      ' In Tune',
      'Locked',
    ])
  })

  it.each([
    ['Standard', 'Standard', 'E2 A2 D3 G3 B3 E4'],
    ['Drop D', 'Drop D', 'D2 A2 D3 G3 B3 E4'],
    ['Half Step Down', '½ Step Down', 'D#2 G#2 C#3 F#3 A#3 D#4'],
    ['Open G', 'Open G', 'D2 G2 D3 G3 B3 D4'],
    ['DADGAD', 'DADGAD', 'D2 A2 D3 G3 A3 D4'],
  ])('tunes to %s, named %s', (value, name, strings) => {
    const root = tuner()
    const tunings = screen.getByRole<HTMLSelectElement>('combobox', {
      name: 'Tuning preset',
    })
    fireEvent.change(tunings, { target: { value } })

    expect(tunings.selectedOptions[0]?.textContent).toBe(name)
    expect(
      saidIn(root).filter((line) => line.startsWith('name: Play and tune')),
    ).toEqual(strings.split(' ').map((note) => `name: Play and tune ${note}`))
  })

  it('names a string of another tuning by its note', () => {
    const root = tuner(73.42, 0)
    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: 'Drop D' },
    })
    frames(1)

    expect(reading(root)).toEqual(['0.0¢', 'D2', '73.4\u00a0Hz', ' In Tune'])
  })
})

describe('the audio devices in English', () => {
  /** The panel, once the devices are listed. */
  async function devices(
    over: Partial<AudioDeviceSettingsProps> = {},
  ): Promise<string[]> {
    const { container } = render(() => (
      <AudioDeviceSettings {...devicesAt(over)} />
    ))
    await Promise.resolve()
    await Promise.resolve()
    await Promise.resolve()
    return saidIn(container)
  }

  it('counts devices without a name, and says how to see their names', async () => {
    env.inputs = [deviceNamed(''), deviceNamed('')]
    env.outputs = [deviceNamed('', 'audiooutput')]

    expect(await devices()).toEqual([
      'Input',
      'System default',
      'Input 1',
      'Input 2',
      'Output',
      'System default',
      'Output 1',
      'Signal',
      'tip: Live input level',
      'Turn the input on to see device names and signal.',
      'Enable input',
    ])
  })

  it('leaves a device the name its maker gave it', async () => {
    env.inputs = [deviceNamed('iRig HD 2'), deviceNamed('')]
    env.outputs = [deviceNamed('Speaker', 'audiooutput')]

    expect(await devices()).toEqual([
      'Input',
      'System default',
      'iRig HD 2',
      'Input 2',
      'Output',
      'System default',
      'Speaker',
      'Signal',
      'tip: Live input level',
    ])
  })

  it('offers no output where the phone chooses it', async () => {
    env.inputs = [deviceNamed('iPhone Microphone')]

    expect(await devices({ outputSupported: false })).toEqual([
      'Input',
      'System default',
      'iPhone Microphone',
      'Signal',
      'tip: Live input level',
    ])
  })
})

describe("the signal's way in English", () => {
  const flow = (over: Partial<GuitarSignalFlowProps> = {}): string[] =>
    saidIn(
      render(() => (
        <GuitarSignalFlow
          inputMode={() => 'mic'}
          detectedMidi={() => null}
          isPlaying={() => false}
          combo={() => 0}
          {...over}
        />
      )).container,
    )

  it.each([
    ['mic', 'Audio in'],
    ['midi', 'MIDI'],
    ['keyboard', 'Keys'],
  ] as const)('names its three stops, from the %s input', (mode, source) => {
    expect(flow({ inputMode: () => mode })).toEqual([
      'name: Signal flow',
      'Source',
      source,
      'Detected',
      '--',
      'Scoring',
      'Ready',
    ])
  })

  it('says the note heard and the combo it counts for', () => {
    expect(flow({ detectedMidi: () => 64, combo: () => 4 })).toEqual([
      'name: Signal flow',
      'Source',
      'Audio in',
      'Detected',
      'E4',
      'Scoring',
      '4× combo',
    ])
  })
})
