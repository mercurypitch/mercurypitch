// ============================================================
// What the drills of one note and of time file a recording under
// ============================================================
//
// The frame stores a drill's name with a recording that is kept: `takeTitle`,
// or the title where a drill gives none (exercise-take-title.test.tsx). Beside
// it stands what the drill says of its run: the note, the style, the level.
// The recordings on a visitor's device have these already, and a later one is
// filed with them, so they are the same in every language.

import { render } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setAppLocale } from '@/lib/i18n/locale'
import { resetLocaleForTests } from '@/lib/i18n/testing'
import SingInTimeExercise from './sing-in-time/SingInTimeExercise'
import { clearAway, open } from './tone-drills.fixture'
import type { ExerciseConfig } from './types'

const { asked } = vi.hoisted(() => ({
  /** What the drill on the page says of a run it would start now. */
  asked: { run: (): ExerciseConfig => ({ type: 'long-note' }) },
}))
vi.mock('@/lib/analytics', () => ({ trackEvent: () => undefined }))
vi.mock('./use-base-exercise', async () => {
  const { standIn } = await import('./tone-run.fixture')
  return {
    useBaseExercise: (drill: { config: () => ExerciseConfig }) => {
      asked.run = drill.config
      return standIn()
    },
  }
})
// The name alone, out of all that the drill hands the frame.
vi.mock('./ExerciseShell', () => ({
  ExerciseShell: (props: { title: string; takeTitle?: string }) => (
    <p class="exercise-runner">{props.takeTitle ?? props.title}</p>
  ),
}))

beforeEach(clearAway)
afterEach(() => {
  clearAway()
  resetLocaleForTests()
})

const inTime = (): HTMLElement =>
  render(() => (
    <SingInTimeExercise
      audioEngine={{} as never}
      practiceEngine={{} as never}
      onBack={() => undefined}
    />
  )).container

describe('the name a recording is filed under, and its run', () => {
  it.each([
    ['longNote', 'Long Note Practice', { targetNote: 'E3' }],
    ['pitchHold', 'Pitch Hold', { targetNote: 'E3' }],
    ['vibrato', 'Vibrato Practice', { targetNote: 'E3', pattern: 'fast' }],
    ['slide', 'Slide Practice', { targetNotes: ['E3', 'G3'] }],
    ['drone', 'Drone Intonation', { targetNote: 'E3' }],
    ['siren', 'Siren', { targetNote: 'E3' }],
    ['swell', 'Dynamic Swell', { targetNote: 'E3' }],
    ['staccato', 'Staccato Precision', { targetNote: 'E3' }],
    ['pursuit', 'Pitch Pursuit', {}],
    ['inTime', 'Sing It in Time', { pattern: 'level:5' }],
  ] as const)(
    'are the same for %s in every language: %s',
    (drill, name, run) => {
      const filed = (): [string | null, ExerciseConfig] => [
        (drill === 'inTime' ? inTime() : open(drill)).textContent,
        asked.run(),
      ]
      const english = filed()
      expect(english).toEqual([name, { ...run, type: english[1].type }])
      clearAway()
      setAppLocale('en-XA')
      expect(filed()).toEqual(english)
    },
  )
})
