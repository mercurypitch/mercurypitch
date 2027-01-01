// ============================================================
// First Light's frame and its ways out, in the pseudo-language
// ============================================================
//
// Every state of ways-out.fixture.tsx, opened in English and turned with it
// up: each line of it comes through the language layer, but the day, which
// the pseudo-language writes as English does, and what the plan says of its
// own questions. The walk is held to every message of ways-out.messages.ts.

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
vi.mock('./ways-out.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:first-light-ways-out',
    'WAYS_OUT',
    original,
  ),
)

import { setAppLocale } from '@/lib/i18n/locale'
import { leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import type { Handed, Question } from './ways-out.fixture'
import { BEATS, begin, clearAway, frameOf, HANDED, QUESTIONS, } from './ways-out.fixture'

const EVERY_QUESTION = Object.keys(QUESTIONS) as Question[]
const EVERY_LINE = Object.keys(HANDED) as Handed[]

/** The day of the newest voiceprint. */
const DAY = ['Oct 10, 2026']
/** Words of others: what the plan asks before its questions are skipped. */
const OF_OTHERS = [
  'Skip your plan?',
  'Four quick questions, and Merc lays out where to start, what to learn and what to play.',
]
const GIVEN = [...DAY, ...OF_OTHERS]

beforeEach(begin)
afterEach(async () => {
  await clearAway()
  setAppLocale('en')
})

describe("First Light's frame, in the pseudo-language", () => {
  it.each(BEATS)('turns its name and its way out around %s', async (beat) => {
    expect(leftBehind(await frameOf(beat), GIVEN)).toEqual(NOTHING)
  })

  it.each(EVERY_QUESTION)('turns the question about %s', async (name) => {
    expect(leftBehind(await QUESTIONS[name](), GIVEN)).toEqual(NOTHING)
  })

  it.each(EVERY_LINE)('turns what it hands a beat: %s', async (name) => {
    expect(leftBehind(await HANDED[name](), GIVEN)).toEqual(NOTHING)
  })

  // The pseudo-language writes a day as English does, so this one is asked in
  // Spanish. A browser's own language never comes into it.
  it('writes the day as the language of the page does', async () => {
    const line = await HANDED['the day of the newest voiceprint']()
    setAppLocale('es')
    expect(line.textContent).toContain('10 oct 2026')
  })

  it('has no message that none of these shows', async () => {
    forgetAsked()
    for (const beat of BEATS) {
      await frameOf(beat)
      await clearAway()
      begin()
    }
    for (const name of EVERY_QUESTION) {
      await QUESTIONS[name]()
      await clearAway()
      begin()
    }
    expect(neverAsked('i18n:first-light-ways-out')).toEqual([])
  })
})
