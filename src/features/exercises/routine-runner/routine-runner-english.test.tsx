// ============================================================
// The Routine Runner, in English
// ============================================================
//
// Every screen of routine-runner.fixture.tsx, word for word: what it shows
// and what it says to a screen reader.
//
// Written before the English moved into messages, and left as it was by the
// move.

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

import { saidIn } from '@/tests/helpers/said-in'
import type { Screen } from './routine-runner.fixture'
import { clearAway, SCREENS } from './routine-runner.fixture'

beforeEach(clearAway)
afterEach(clearAway)

const TRACKER = ['name: Hide pitch tracker', 'tip: Hide pitch tracker']
const STOP = ['name: Stop', 'tip: Stop']

const SAID: Record<Screen, string[]> = {
  'the setup': [
    '← Back',
    'name: What is this exercise?',
    'tip: Routine Runner',
    'Routine Runner',
    'tip: Adaptive difficulty level (1-10). It adjusts to your recent scores.',
    'Lv 5',
    '—',
    'picture: ',
    'Complete a full warm-up routine: gentle scales, arpeggios, and cool-down phrases.',
    '5 phases · Warm-up → Scale Up → Scale Down → Arpeggio → Cool Down',
    'Key',
    'Scores save without audio. After the run, choose whether to keep its temporary local replay.',
    'Start Routine',
  ],
  'the warm-up, played': [' Warm-up: Listen...', 'Note 1/5'],
  'the warm-up, sung': [' Warm-up: Sing E3', 'Note 1/5'],
  'the scale up, played': [' Scale Up: Listen...', 'Note 1/8'],
  'the scale up, sung': [' Scale Up: Sing E4', 'Note 8/8'],
  'the scale down, played': [' Scale Down: Listen...', 'Note 1/8'],
  'the scale down, sung': [' Scale Down: Sing E4', 'Note 1/8'],
  'the arpeggio, played': [' Arpeggio: Listen...', 'Note 1/7'],
  'the arpeggio, sung': [' Arpeggio: Sing E3', 'Note 1/7'],
  'the cool-down, played': [' Cool Down: Listen...', 'Note 1/4'],
  'the cool-down, sung': [' Cool Down: Sing A3', 'Note 1/4'],
  'the stage before a note was sung': [...TRACKER, ...STOP],
  'the stage after a note': [...TRACKER, 'Last note: 70%', ...STOP],
  'a routine that is over': ['Avg Accuracy: 99% · Best Note: 100% · Notes: 32'],
  'a routine that was stopped': [
    'Avg Accuracy: 85% · Best Note: 100% · Notes: 2',
  ],
}

describe('the Routine Runner, in English', () => {
  it.each(Object.keys(SCREENS) as Screen[])(
    'says what %s says',
    async (name) => {
      expect(saidIn(await SCREENS[name]())).toEqual(SAID[name])
    },
  )
})
