// ============================================================
// The Routine Runner, in the pseudo-language
// ============================================================
//
// Every screen of routine-runner.fixture.tsx, opened in English and turned
// with it up: each line comes through the language layer. The walk is held to
// every message, so one that no screen shows would be named here.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../exercise-voice-take', () => ({ keepExerciseVoiceTake: vi.fn() }))
vi.mock('@/components/NoteDial', () => ({
  NoteDial: (props: { label: string }) => <span>{props.label}</span>,
}))
vi.mock('@/components/PitchOverTimeCanvas', () => ({
  PitchOverTimeCanvas: () => null,
}))
vi.mock(
  '@/features/practice-intelligence/difficulty-store',
  async (original) => ({
    ...(await original<object>()),
    updateDifficultyFromEma: vi.fn(),
  }),
)
vi.mock('@/lib/analytics', () => ({ trackEvent: () => undefined }))
vi.mock('@/lib/merc/gpu-gate', () => ({
  canRunLiveMerc: () => false,
  waitForLiveMerc: () => () => undefined,
}))
vi.mock('@/stores/exercise-history-store', async (original) => ({
  ...(await original<object>()),
  recordExerciseResult: vi.fn(),
}))
vi.mock('./routine-runner.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:routine-runner',
    'ROUTINE_RUNNER',
    original,
  ),
)

import { setAppLocale } from '@/lib/i18n/locale'
import { turned } from '@/tests/helpers/language-turned'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import type { Screen } from './routine-runner.fixture'
import { clearAway, SCREENS } from './routine-runner.fixture'

const EVERY = Object.keys(SCREENS) as Screen[]

beforeEach(() => {
  clearAway()
  setAppLocale('en')
})
afterEach(clearAway)

describe('the Routine Runner, in the pseudo-language', () => {
  it.each(EVERY)('turns %s', async (name) => {
    const [before, after, plain] = turned(await SCREENS[name]())
    expect(before).toBeGreaterThan(0)
    expect(after).toBe(before)
    expect(plain).toEqual([])
  })

  it('has no message that none of these shows', async () => {
    forgetAsked()
    for (const name of EVERY) {
      clearAway()
      await SCREENS[name]()
    }
    expect(neverAsked('i18n:routine-runner')).toEqual([])
  })
})
