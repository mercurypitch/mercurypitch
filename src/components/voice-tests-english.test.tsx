// ============================================================
// The two tests of a voice, held to their English
// ============================================================
//
// Every state of voice-tests.fixture.tsx, line by line. Written on the code
// as it was before its words became messages.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/contexts/EngineContext', () => ({ useEngines: vi.fn() }))

import { saidIn } from '@/tests/helpers/said-in'
import { VOICE_RANGE } from './voice-range.messages'
import type { RangeState, VoiceState } from './voice-tests.fixture'
import { RANGE_STATES, tuneIn, tuneOut, VOICE_STATES, } from './voice-tests.fixture'

const TAKES = ['1. Glide up', '2. Glide down', '3. Hold a note']
const UP =
  'Start at your lowest comfortable note and slide smoothly up to your highest, like a slow siren.'
const READY =
  "Start whenever you're ready. We begin recording when we hear you."
/** The ends and the middle of the scale under the range. */
const SCALE = ['E2', 'C4', 'C6']
const NARROW =
  'That span looks narrow. Try again and push a little further at both ends for a truer picture.'
const REFUSED = [
  "We couldn't access your microphone",
  'Allow microphone access in your browser, then try again.',
  'Allow & retry',
]

const RANGE: Record<RangeState, string[]> = {
  'before the test': [
    'Measure your true range',
    'Three short takes: glide up, glide down, and hold a note. We measure the lowest and highest notes you can actually sustain and match them against the classical voice types.',
    'Everything runs on this device, and the sound stays here.',
    'Start the test',
  ],
  'the first take waits': [...TAKES, 'Glide up', UP, READY],
  'the first take hears a note': [
    ...TAKES,
    'Glide up',
    UP,
    'Hearing C3. Keep going…',
  ],
  'the first take hears nothing any more': [
    ...TAKES,
    'Glide up',
    UP,
    'Keep going…',
  ],
  'the second take waits': [
    ...TAKES,
    'Glide down',
    'Now start high and slide smoothly all the way down to your lowest comfortable note.',
    READY,
  ],
  'the third take waits': [
    ...TAKES,
    'Hold a note',
    'Finally, hold one comfortable note steadily for a few seconds.',
    READY,
  ],
  'two octaves': [
    'E2 – E4',
    'You sustained a span of 24 semitones, over two octaves!',
    ...SCALE,
    'Your range overlaps most with:',
    'Bass',
    'Try Again',
    'Use This Preset',
  ],
  'more than an octave': [
    'C4 – F5',
    'You sustained a span of 17 semitones, more than an octave.',
    ...SCALE,
    'Your range overlaps most with:',
    'Mezzo-soprano',
    'Try Again',
    'Use This Preset',
  ],
  'an octave, no more': [
    'C3 – C4',
    'You sustained a span of 12 semitones, more than an octave.',
    ...SCALE,
    'Your range overlaps most with:',
    'Baritone',
    'Try Again',
    'Use This Preset',
  ],
  'less than an octave': [
    'C3 – F3',
    'You sustained a span of 5 semitones.',
    ...SCALE,
    'Your range overlaps most with:',
    'Bass',
    NARROW,
    'Try Again',
    'Use This Preset',
  ],
  'a note no voice type reaches': [
    'F#1 – G#1',
    'You sustained a span of 2 semitones.',
    ...SCALE,
    NARROW,
    'Try Again',
  ],
  'between two voices': [
    'E2 – G4',
    'You sustained a span of 27 semitones, over two octaves!',
    ...SCALE,
    'Your range overlaps most with:',
    'Bass-baritone',
    'Try Again',
    'Use This Preset',
  ],
  'nothing clear in any take': [
    "We couldn't get a clear reading",
    'We need a few seconds of clear, sustained singing per take. Find a quiet spot, sing out comfortably, and give it another go.',
    'Try Again',
  ],
  'no microphone': REFUSED,
}

/** What the test says once it heard a voice, by where it lies and its type. */
const heard = (around: string, type: string): string[] => [
  `We heard you around ${around}!`,
  'Based on your comfortable pitch, your likely voice type is:',
  type,
  'Want a precise low-to-high measurement? Run the Full Vocal Range Test in Settings → Singing Voice Range.',
  'Try Again',
  'Use This Preset',
]

const VOICE: Record<VoiceState, string[]> = {
  'the browser asks': ['Allow microphone access so we can hear your voice…'],
  'nobody sings': [
    'Sing a steady "Ah"',
    "Whenever you're ready, sing a comfortable, steady note.",
  ],
  'somebody hums': [
    'Sing a steady "Ah"',
    'A little louder, and hold a clear note…',
  ],
  'somebody sings': ['Sing a steady "Ah"', 'Hearing A3. Hold it steady…'],
  'a bass': heard('E3 or lower', 'bass'),
  'a baritone': heard('G3 area', 'baritone'),
  'a tenor': heard('C4 area', 'tenor'),
  'an alto': heard('E4 area', 'alto'),
  'a mezzo-soprano': heard('A4 area', 'mezzo-soprano'),
  'a soprano': heard('C5 or higher', 'soprano'),
  'no microphone': REFUSED,
}

beforeEach(tuneIn)
afterEach(tuneOut)

describe('the full vocal range test', () => {
  it.each(Object.keys(RANGE) as RangeState[])(
    'says this: %s',
    async (state) => {
      expect(saidIn(await RANGE_STATES[state]())).toEqual([
        'name: Full vocal range test',
        'Full Vocal Range Test',
        ...RANGE[state],
      ])
    },
  )
})

describe('the span of a voice', () => {
  it('counts one semitone as one', () => {
    expect(String(VOICE_RANGE.span(1))).toBe(
      'You sustained a span of 1 semitone.',
    )
    expect(String(VOICE_RANGE.span(0))).toBe(
      'You sustained a span of 0 semitones.',
    )
  })
})

describe('the voice type test', () => {
  it.each(Object.keys(VOICE) as VoiceState[])(
    'says this: %s',
    async (state) => {
      expect(saidIn(await VOICE_STATES[state]())).toEqual([
        'name: Voice type detector',
        'Find My Voice Type',
        ...VOICE[state],
      ])
    },
  )

  it('sets the Ah apart in the sentence', async () => {
    const dialog = await VOICE_STATES['nobody sings']()
    expect(dialog.querySelector('h3')?.innerHTML).toBe(
      'Sing a steady <strong>"Ah"</strong>',
    )
  })
})
