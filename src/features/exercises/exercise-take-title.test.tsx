// ============================================================
// The name a kept recording is filed under, whatever the page says
// ============================================================
//
// Keeping a run's recording stores the drill's name beside it, in Hear
// Yourself on this device. What is stored stays English: it is read again in
// whatever language the page is in by then. So a drill whose title is a
// message hands the frame the English as `takeTitle` too.

import { cleanup, fireEvent, render, waitFor } from '@solidjs/testing-library'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ExerciseSessionVoiceTake } from '@/lib/domain/exercise-voice-capture'
import { setAppLocale } from '@/lib/i18n/locale'
import { resetLocaleForTests } from '@/lib/i18n/testing'
import { encodeVoiceAtlasContour } from '@/lib/voice-contour'
import { EXERCISE_TITLES } from '@/stores/exercise-titles.messages'
import { ExerciseShell } from './ExerciseShell'
import { EXERCISE_PITCH_HOLD } from './types'

const { keepMock } = vi.hoisted(() => ({ keepMock: vi.fn() }))

vi.mock('./exercise-voice-take', () => ({ keepExerciseVoiceTake: keepMock }))
vi.mock('@/lib/analytics', () => ({ trackEvent: () => {} }))
vi.mock('@/lib/merc/gpu-gate', () => ({
  canRunLiveMerc: () => false,
  waitForLiveMerc: () => () => undefined,
}))

const take: ExerciseSessionVoiceTake = {
  blob: new Blob(['voice'], { type: 'audio/webm' }),
  durationMs: 4200,
  peaks: new Float32Array([0.2, 0.8]),
  capturedAt: '2026-11-15T12:00:00.000Z',
  contour: encodeVoiceAtlasContour([], { source: 'practice-engine-v1' }),
  config: { type: EXERCISE_PITCH_HOLD, targetNote: 'E3' },
  result: {
    type: EXERCISE_PITCH_HOLD,
    score: 72,
    metrics: {},
    completedAt: Date.UTC(2026, 10, 15, 12),
  },
}

/** A finished drill, its recording waiting for an answer. */
function finished(names: { title: string; takeTitle?: string }) {
  return render(() => (
    <ExerciseShell
      type={EXERCISE_PITCH_HOLD}
      title={names.title}
      takeTitle={names.takeTitle}
      status={() => 'complete'}
      currentScore={() => 72}
      resultScore={() => 72}
      voiceCapture={{
        state: () => 'ready',
        take: () => take,
        awaitOutcome: async () => ({ state: 'ready', take }),
        discard: () => {},
      }}
      onBack={() => {}}
      onStart={() => {}}
      activeContent={<div />}
      onStop={() => {}}
      resultSummary={<></>}
      onTryAgain={() => {}}
      onChangeTarget={() => {}}
    />
  ))
}

const keep = (view: ReturnType<typeof finished>): void => {
  fireEvent.click(
    view
      .getByTestId('exercise-take-notice')
      .querySelector('button:not([aria-label])')!,
  )
}

afterEach(() => {
  cleanup()
  resetLocaleForTests()
  keepMock.mockReset()
})

describe('the name a kept recording is filed under', () => {
  it('is the title of a drill that gives no other', async () => {
    keepMock.mockResolvedValue({ ok: true })

    keep(finished({ title: 'Pitch Hold' }))

    await waitFor(() =>
      expect(keepMock).toHaveBeenCalledWith({
        exerciseTitle: 'Pitch Hold',
        take,
      }),
    )
  })

  it('stays the English of a drill whose title is in another language', async () => {
    keepMock.mockResolvedValue({ ok: true })
    setAppLocale('en-XA')

    const view = finished({
      title: EXERCISE_TITLES.title(EXERCISE_PITCH_HOLD),
      takeTitle: 'Pitch Hold',
    })
    expect(view.getByRole('heading', { level: 2 }).textContent).toMatch(/^⟦/u)
    keep(view)

    await waitFor(() =>
      expect(keepMock).toHaveBeenCalledWith({
        exerciseTitle: 'Pitch Hold',
        take,
      }),
    )
  })

  it('is given by every drill whose title is not its English in the source', () => {
    const folder = 'src/features/exercises'
    const drills = readdirSync(folder, { recursive: true, encoding: 'utf8' })
      .filter((path) => /Exercise\.tsx$/u.test(path))
      .map((path) => join(folder, path))
    expect(drills.length).toBeGreaterThan(20)

    const unnamed = drills.filter((path) => {
      const shell = readFileSync(path, 'utf8').split('<ExerciseShell')[1]
      expect(shell, path).toBeDefined()
      const named = /^ {6}(?:title|takeTitle)="[^"]+"$/mu
      return !named.test(shell)
    })
    expect(unnamed).toEqual([])
  })
})
