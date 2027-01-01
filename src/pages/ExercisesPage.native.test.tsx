// ── The website's Exercises page, in the phone app ───────────────────
//
// The app's exercises are Merc's nine, on its Sing screen. This page and the
// drills on it are the website's, and App.tsx compiles the page into both, so
// a native build draws nothing here and carries none of it. What would lead
// to the page is held to a list in
// apps/mercurypitch/src/exercises-page-fold.test.ts.

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))

import type { ExerciseType } from '@/features/exercises/types'
import { ExercisesPage } from './ExercisesPage'

afterEach(cleanup)

describe('the Exercises page in the phone app', () => {
  it.each<[string, ExerciseType | null]>([
    ['no list of exercises', null],
    ['no drill, though one is chosen', 'long-note'],
    ['no room, though one is chosen', 'lip-roll-bay'],
  ])('draws %s', (_what, chosen) => {
    const { container } = render(() => (
      <ExercisesPage
        subscribeFrames={() => () => {}}
        selectedExercise={() => chosen}
        autoStartExercise={() => true}
        onSelect={() => {}}
        onQuickStart={() => {}}
        onBack={() => {}}
        onOpenZen={() => {}}
      />
    ))

    expect(container.innerHTML).toBe('')
    expect(document.body.textContent).toBe('')
  })
})
