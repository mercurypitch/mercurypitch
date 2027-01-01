// ============================================================
// The guided warm-up, in English
// ============================================================
//
// Every screen of guided-warmup.fixture.tsx, word for word: what it shows,
// what it says to a screen reader, and the words painted on its canvas.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../exercise-voice-take', () => ({ keepExerciseVoiceTake: vi.fn() }))
vi.mock('@/components/NoteDial', () => ({
  NoteDial: (props: { label: string }) => <span>{props.label}</span>,
}))
vi.mock('@/lib/analytics', () => ({ trackEvent: () => undefined }))
vi.mock('@/lib/merc/gpu-gate', () => ({
  canRunLiveMerc: () => false,
  waitForLiveMerc: () => () => undefined,
}))
vi.mock('@/lib/use-viewport', async (original) => ({
  ...(await original<object>()),
  isPhoneStage: vi.fn(),
}))
vi.mock('@/stores/exercise-history-store', async (original) => ({
  ...(await original<object>()),
  recordExerciseResult: vi.fn(),
}))

import { saidIn } from '@/tests/helpers/said-in'
import type { Screen } from './guided-warmup.fixture'
import { clearAway, painted, SCREENS } from './guided-warmup.fixture'

beforeEach(clearAway)
afterEach(clearAway)

/** The frame's head, and the warm-up's own line under it. */
const HEAD = [
  '← Back',
  'name: What is this exercise?',
  'tip: Guided Warmup',
  'Guided Warmup',
  'picture: ',
  'A coached warmup: breathing, hums, lip trills, sirens, a light scale. No grades, just get the voice moving.',
]
const SETTINGS = [
  'Routine',
  'Full warmup',
  'Gentle (breath + hums)',
  'Lip trills',
  'Sirens',
  'Scales',
  'Cool-down',
  'Comfort note',
]
const FOOT = [
  'Runs save without audio. After the run, choose whether to keep its temporary local replay.',
  'Start Warmup',
]

/** The row above the canvas, and the canvas's own name. */
const ROW = [
  'name: Mute guide sounds',
  'Guide on',
  'name: Live singing pitch moving from left to right',
]

const BREATH = [
  'Step 1 of 9',
  'Settle the breath',
  'In slowly through the nose, low into the belly. Hold gently with the shoulders down. Then release on a long, steady hiss ("sssss") and let it run out evenly.',
]
const BREATH_TOLD = 'Settle the breath, step 1 of 9; waiting for your voice.'

const SAID: Record<Screen, string[]> = {
  'the setup': [...HEAD, ...SETTINGS, ...FOOT],
  'the setup on a phone': [
    ...HEAD,
    'Full warmup · ~2 min · around E3',
    'Routine & comfort note',
    ...FOOT,
  ],
  'the routine and the note of a phone': [
    'name: Routine & comfort note',
    ...SETTINGS,
  ],

  'the breath, before it begins': [
    ...BREATH,
    'Get ready…',
    ...ROW,
    BREATH_TOLD,
    'painted: Sssss',
  ],
  'the breath, coming in': [
    ...BREATH,
    ...ROW,
    BREATH_TOLD,
    'painted: Breathe in',
    'painted: Sssss',
  ],
  'the breath, held': [
    ...BREATH,
    ...ROW,
    BREATH_TOLD,
    'painted: Hold',
    'painted: Sssss',
  ],
  'the breath, going out': [...BREATH, ...ROW, BREATH_TOLD, 'painted: Sssss'],
  'the hum': [
    'Step 2 of 9',
    'Gentle hum',
    'Hum the falling line softly: lips closed, feel the buzz on the front of the face.',
    ...ROW,
    'Gentle hum, step 2 of 9; waiting for your voice.',
    'painted: Mmm',
  ],
  'the hum, a step higher': [
    'Step 3 of 9',
    'Gentle hum',
    'Again, a step higher. Keep it light and easy.',
    ...ROW,
    'Gentle hum, step 3 of 9; waiting for your voice.',
    'painted: Mmm',
  ],
  'the lip trill': [
    'Step 4 of 9',
    'Lip trill',
    'Loose lips, "brrr" up to the top note and back down.',
    ...ROW,
    'Lip trill, step 4 of 9; waiting for your voice.',
    'painted: Brrr',
  ],
  'the lip trill, a step higher': [
    'Step 5 of 9',
    'Lip trill',
    'One step up. Keep the air flowing evenly.',
    ...ROW,
    'Lip trill, step 5 of 9; waiting for your voice.',
    'painted: Brrr',
  ],
  'the siren, up first': [
    'Step 6 of 9',
    'Siren',
    'Glide smoothly up an octave and back, like a slow siren.',
    ...ROW,
    'Siren, step 6 of 9; waiting for your voice.',
    'painted: Ooo',
  ],
  'the siren, down first': [
    'Step 7 of 9',
    'Siren',
    'Now start high, swoop down, and rise again.',
    ...ROW,
    'Siren, step 7 of 9; waiting for your voice.',
    'painted: Ooo',
  ],
  'the scale': [
    'Step 8 of 9',
    'Five-note scale',
    'Sing "mah" up and down the five notes, nice and even.',
    ...ROW,
    'Five-note scale, step 8 of 9; waiting for your voice.',
    'painted: Mah',
  ],
  'the scale, a step higher': [
    'Step 9 of 9',
    'Five-note scale',
    'Up a step. Stay relaxed as it rises.',
    ...ROW,
    'Five-note scale, step 9 of 9; waiting for your voice.',
    'painted: Mah',
  ],
  'the last hum': [
    'Step 1 of 3',
    'Soft hum down',
    'Hum gently down the line, letting the voice settle.',
    ...ROW,
    'Soft hum down, step 1 of 3; waiting for your voice.',
    'painted: Mmm',
  ],
  'the sigh': [
    'Step 2 of 3',
    'Sigh it out',
    'A relaxed sliding sigh from high to low. Let everything go.',
    ...ROW,
    'Sigh it out, step 2 of 3; waiting for your voice.',
    'painted: Haa',
  ],
  'the last breath': [
    'Step 3 of 3',
    'Breathe out',
    'One last slow exhale. Done, great session.',
    ...ROW,
    'Breathe out, step 3 of 3; waiting for your voice.',
    'painted: Sssss',
  ],

  'the pause between two steps': [
    ...BREATH,
    'Nice. Next: Gentle hum',
    ...ROW,
    BREATH_TOLD,
    'painted: Sssss',
  ],
  'a voice that is heard': [
    'Step 2 of 9',
    'Gentle hum',
    'Hum the falling line softly: lips closed, feel the buzz on the front of the face.',
    ...ROW,
    'Gentle hum, step 2 of 9; current pitch A3.',
    'painted: Mmm',
  ],
  'the guide muted': ['name: Unmute guide sounds', 'Guide muted'],
  'the button that ends it': ['name: End Warmup', 'tip: End Warmup'],

  'a warm-up that is over': [
    'Warmup complete',
    'Steps: 3/3',
    'No replay was captured.',
  ],
  'a warm-up that was ended': [
    'Warmup ended',
    'Steps: 1/9',
    'No replay was captured.',
  ],
}

describe('the guided warm-up, in English', () => {
  it.each(Object.keys(SCREENS) as Screen[])(
    'says what %s says',
    async (name) => {
      const root = await SCREENS[name]()
      expect([
        ...saidIn(root),
        ...painted(root).map((word) => `painted: ${word}`),
      ]).toEqual(SAID[name])
    },
  )
})
