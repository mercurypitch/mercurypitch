// ============================================================
// The guide voices and the singer's own, in English
// ============================================================
//
// The nine voices a singer picks a guide from, with what each tip and each
// info button says of them, and the voice type the dial of notes names in its
// line. Written on the code as it was before its words became messages.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it } from 'vitest'
import type { VocalRangePreset } from '@/stores/settings-store'
import { setVocalRangePreset } from '@/stores/settings-store'
import { saidIn } from '@/tests/helpers/said-in'
import { CharacterIcons } from './CharacterIcons'
import { NoteDial } from './NoteDial'

const VOICES = [
  [
    'Aria',
    'Loud Guide',
    'Boosted piano guide to help you stay on track and hear notes clearly over your own voice.',
  ],
  [
    'Echo',
    'Quiet Whisper',
    'Low-volume piano backdrop that stays out of your way, perfect if you already know the melody.',
  ],
  [
    'Harmony',
    'Harmonic Blend',
    'Plays a matching third on top of your target note, making singing exercises feel like a duet!',
  ],
  [
    'Nova',
    'Octave Anchor',
    'Plays a sub-octave double to provide a deep harmonic foundation, ideal for lower registers.',
  ],
  [
    'Spark',
    'Percussive Tap',
    'Plays short, staccato plucked notes to help you practice rhythmic timing and precise pitch onset.',
  ],
  [
    'Blaze',
    'Playful Synth',
    'A fun, energetic retro synthesizer voice with a lively wobble to keep practice engaging.',
  ],
  [
    'Luna',
    'Lush Strings',
    'A rich, warm ensemble that pads the background with sustained harmony.',
  ],
  [
    'Flux',
    'Retro Organ',
    'A steady, sustained organ tone that provides solid pitch guidance.',
  ],
  [
    'Glint',
    'Pure Tone',
    'A clean, simple sine wave with no harmonics for precise, undistracted pitch matching.',
  ],
] as const

const TYPES: VocalRangePreset[] = [
  'soprano',
  'mezzo-soprano',
  'alto',
  'tenor',
  'baritone',
  'bass',
]

afterEach(() => {
  cleanup()
  setVocalRangePreset('tenor')
})

describe('the guide voices', () => {
  it('say what each is like in its tip', () => {
    const { container } = render(() => <CharacterIcons />)
    expect(saidIn(container)).toEqual(
      VOICES.flatMap(([name, title, about]) => [
        `tip: ${name} (${title}) - ${about}`,
        `picture: ${name}`,
        `name: About ${name}`,
      ]),
    )
  })

  it.each(VOICES)('tell of %s when asked', (name, title, about) => {
    render(() => <CharacterIcons />)
    fireEvent.click(screen.getByLabelText(`About ${name}`))
    expect(saidIn(screen.getByRole('note'))).toEqual([name, title, about])
  })
})

describe('the dial of notes', () => {
  it.each(TYPES)('names a %s in its line', (type) => {
    setVocalRangePreset(type)
    const { container } = render(() => (
      <NoteDial
        notes={['C4', 'D4', 'E4', 'F4', 'G4']}
        selected="E4"
        onChange={() => undefined}
      />
    ))
    expect(container.textContent).toMatch(
      new RegExp(`% up your ${type} range \\(`, 'u'),
    )
  })
})
