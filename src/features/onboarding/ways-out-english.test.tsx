// ============================================================
// First Light's frame and its ways out, in English
// ============================================================
//
// Every state of ways-out.fixture.tsx, word for word: what the flow says
// around its beats, what a way out asks before it skips something, and the
// two lines the flow hands to a beat.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/jam/media-errors', async () =>
  (await import('./FirstLight.fixture')).fake.micPermission(),
)
vi.mock('@/lib/voice-session', async () =>
  (await import('./FirstLight.fixture')).fake.voiceSession(),
)
vi.mock('./one-song/newcomer', async () =>
  (await import('./FirstLight.fixture')).fake.newcomer(),
)
vi.mock('./StarField', async () =>
  (await import('./FirstLight.fixture')).fake.starField(),
)
vi.mock('@/features/mirror/TaskDemo', async () =>
  (await import('./FirstLight.fixture')).fake.taskDemo(),
)
vi.mock('@/features/mirror/LiveViz', async () =>
  (await import('./FirstLight.fixture')).fake.liveViz(),
)
vi.mock('@/features/mic-check/MicCheckStage', async () =>
  (await import('./FirstLight.fixture')).fake.micStage(),
)
vi.mock('@/features/mirror/voiceprint-share', async () =>
  (await import('./FirstLight.fixture')).fake.voiceprintCard(),
)
vi.mock('./funnel', async (importOriginal) =>
  (await import('./FirstLight.fixture')).fake.funnel(importOriginal),
)
vi.mock('@/stores/promo-store', async () =>
  (await import('./FirstLight.fixture')).fake.promoStore(),
)
vi.mock('@/stores/launch-gift-store', async () =>
  (await import('./FirstLight.fixture')).fake.giftStore(),
)
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) =>
  (await import('./FirstLight.fixture')).fake.gpuGate(importOriginal),
)
vi.mock('@/stores/app-store', async (importOriginal) =>
  (await import('./FirstLight.fixture')).fake.appStore(importOriginal),
)

import { saidIn } from '@/tests/helpers/said-in'
import type { Beat } from './flow'
import type { Handed, Question } from './ways-out.fixture'
import { BEATS, begin, clearAway, frameOf, HANDED, QUESTIONS, } from './ways-out.fixture'

beforeEach(begin)
afterEach(clearAway)

/** The beats with no "Not now": the hall has its own way out, the plan asks
 *  from inside, and nothing is left to skip on the Map. */
const NO_WAY_OUT: readonly Beat[] = ['sky', 'questions', 'map']

const FROM_SINGING =
  'Your range, your voiceprint and your legend twin, from about 90 seconds of singing'
const FROM_QUESTIONS =
  'A plan from four quick questions: where to start, what to learn and what to play'
const FROM_ONE_SONG = 'One song to sing, play and take apart, room by room'
const ANSWERS = ['Keep going', 'Yes, skip']
const ONCE_AND_FOR_ALL = ["Don't show the intro again", ...ANSWERS]

const ASKED: Record<Question, string[]> = {
  'the intro, with everything ahead': [
    'Skip the intro?',
    'Stay, and you get:',
    FROM_SINGING,
    FROM_QUESTIONS,
    'Up to 5 free song separations with a free account',
    ...ONCE_AND_FOR_ALL,
  ],
  'the intro, with a gift of one song': [
    'Skip the intro?',
    'Stay, and you get:',
    FROM_SINGING,
    FROM_QUESTIONS,
    '1 free song separation with a free account',
    ...ONCE_AND_FOR_ALL,
  ],
  'the intro, with a voiceprint saved': [
    'Skip the intro?',
    'Stay, and you get:',
    FROM_QUESTIONS,
    ...ONCE_AND_FOR_ALL,
  ],
  'the intro, for somebody new': [
    'Skip the intro?',
    'Stay, and you get:',
    FROM_SINGING,
    FROM_ONE_SONG,
    ...ONCE_AND_FOR_ALL,
  ],
  'the intro, with the plan answered': [
    'Skip the intro?',
    'Stay, and you get:',
    FROM_SINGING,
    ...ONCE_AND_FOR_ALL,
  ],
  'the voiceprint': [
    'Skip your voiceprint?',
    'About 90 seconds of singing gets you your range, your voiceprint and your legend twin. You can make one later in the Voice Mirror.',
    ...ANSWERS,
  ],
  'the plan': [
    'Skip your plan?',
    'Four quick questions, and Merc lays out where to start, what to learn and what to play.',
    ...ANSWERS,
  ],
}

const SAID: Record<Handed, string[]> = {
  'the day of the newest voiceprint': [
    'Your voiceprint from Oct 10, 2026 is on file. Open it to see your twin and range again.',
  ],
  'a card saved, its link on the clipboard': [
    'Saved, and the link is copied. Paste it beside the picture.',
  ],
}

describe("First Light's frame, in English", () => {
  it.each(BEATS)('says its name and its way out around %s', async (beat) => {
    expect(saidIn(await frameOf(beat))).toEqual([
      'name: Welcome to MercuryPitch',
      ...(NO_WAY_OUT.includes(beat) ? [] : ['Not now']),
    ])
  })

  it.each(Object.keys(QUESTIONS) as Question[])(
    'asks before it skips %s',
    async (name) => {
      expect(saidIn(await QUESTIONS[name]())).toEqual(ASKED[name])
    },
  )

  it.each(Object.keys(HANDED) as Handed[])('hands a beat %s', async (name) => {
    expect(saidIn(await HANDED[name]())).toEqual(SAID[name])
  })
})
