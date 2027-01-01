// ============================================================
// What the drills of notes, scales and chords file a recording under
// ============================================================
//
// The frame stores a drill's name with a recording that is kept: `takeTitle`,
// or the title where a drill gives none (exercise-take-title.test.tsx). The
// recordings on a visitor's device have these names already, so they are the
// same in every language, and "Mirror Melody" stays one word shorter than the
// drill's name in the list of exercises.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setAppLocale } from '@/lib/i18n/locale'
import { resetLocaleForTests } from '@/lib/i18n/testing'
import { clearAway, open } from './note-drills.fixture'

vi.mock('@/lib/analytics', () => ({ trackEvent: () => undefined }))
vi.mock('./use-base-exercise', async () => ({
  useBaseExercise: (await import('@/tests/helpers/exercise-run')).standIn,
}))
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

describe('the name a recording is filed under', () => {
  it.each([
    ['arpeggios', 'Arpeggio Jumper'],
    ['chords', 'Chord Stacker'],
    ['intervals', 'Interval Trainer'],
    ['scales', 'Scale Runner'],
    ['sight', 'Sight-Singing'],
    ['reading', 'Read the Note'],
    ['cadences', 'Name the Cadence'],
    ['phrases', 'Call & Response'],
    ['mirror', 'Mirror Melody'],
  ] as const)('is the same for %s in every language: %s', (drill, name) => {
    expect(open(drill).textContent).toBe(name)
    clearAway()
    setAppLocale('en-XA')
    expect(open(drill).textContent).toBe(name)
  })
})
