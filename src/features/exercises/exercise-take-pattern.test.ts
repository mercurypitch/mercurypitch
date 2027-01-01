// ============================================================
// What a kept recording says of its run, whatever the page says
// ============================================================
//
// A kept take stores its title and its context beside the recording, in Hear
// Yourself on this device, and a later take of the same kind is filed with
// it. Both say which routine, style or level it was. Those words are data, in
// English for good, and the screens say the same in words of their own.

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { EXERCISE_DRONE_INTONATION, EXERCISE_DYNAMIC_SWELL, EXERCISE_LONG_NOTE, EXERCISE_PITCH_HOLD, EXERCISE_PITCH_PURSUIT, EXERCISE_SING_IN_TIME, EXERCISE_SIREN, EXERCISE_SLIDE, EXERCISE_STACCATO, EXERCISE_VIBRATO, EXERCISE_WARMUP, } from '@/lib/domain/exercise-contracts'
import { withLocale } from '@/lib/i18n/testing'
import { encodeVoiceAtlasContour } from '@/lib/voice-contour'
import { exerciseRunRecord } from './exercise-comparability'
import { keepExerciseVoiceTake } from './exercise-voice-take'
import type { ExerciseConfig } from './types'

const { saveVoiceTake } = vi.hoisted(() => ({ saveVoiceTake: vi.fn() }))
vi.mock('@/db/services/voice-take-service', () => ({ saveVoiceTake }))

beforeEach(() => saveVoiceTake.mockReset())

/** What is stored for a run of this kind, the whole of it. */
async function kept(config: ExerciseConfig): Promise<unknown> {
  await keepExerciseVoiceTake({
    exerciseTitle: 'The drill',
    take: {
      blob: new Blob(['voice'], { type: 'audio/webm' }),
      durationMs: 4200,
      peaks: new Float32Array([0.2, 0.8]),
      capturedAt: '2027-01-01T12:00:00.000Z',
      contour: encodeVoiceAtlasContour([], { source: 'practice-engine-v1' }),
      config,
      result: {
        type: config.type,
        score: 72,
        metrics: {},
        completedAt: 1_798_804_800_000,
      },
    },
  })
  return saveVoiceTake.mock.lastCall?.[0]
}

describe('the words a kept take stores', () => {
  it.each([
    [EXERCISE_WARMUP, 'full', 'Full warmup'],
    [EXERCISE_WARMUP, 'gentle', 'Gentle (breath + hums)'],
    [EXERCISE_WARMUP, 'lip-trill', 'Lip trills'],
    [EXERCISE_WARMUP, 'sirens', 'Sirens'],
    [EXERCISE_WARMUP, 'ascending-scale', 'Scales'],
    [EXERCISE_WARMUP, 'cooldown', 'Cool-down'],
    [EXERCISE_VIBRATO, 'slow', 'Slow & Wide'],
    [EXERCISE_VIBRATO, 'medium', 'Natural'],
    [EXERCISE_VIBRATO, 'fast', 'Fine & Fast'],
    [EXERCISE_SING_IN_TIME, 'level:1', 'Level 1'],
    [EXERCISE_SING_IN_TIME, 'level:5', 'Level 5'],
    [EXERCISE_SING_IN_TIME, 'level:10', 'Level 10'],
  ] as const)(
    'files a run of %s, %s, under "%s" in every language',
    async (type, pattern, words) => {
      const run = { type, targetNote: 'E3', pattern }
      const english = await kept(run)

      const title = `The drill · E3 · ${words}`
      expect(english).toMatchObject({
        title,
        context: { threadTitle: title, configuration: { type, pattern } },
      })
      expect(await withLocale('en-XA', async () => await kept(run))).toEqual(
        english,
      )
    },
  )

  it.each([
    [{ type: EXERCISE_LONG_NOTE, targetNote: 'E3' }, 'The drill · E3'],
    [{ type: EXERCISE_PITCH_HOLD, targetNote: 'E3' }, 'The drill · E3'],
    [{ type: EXERCISE_DRONE_INTONATION, targetNote: 'E3' }, 'The drill · E3'],
    [{ type: EXERCISE_SIREN, targetNote: 'E3' }, 'The drill · E3'],
    [{ type: EXERCISE_DYNAMIC_SWELL, targetNote: 'E3' }, 'The drill · E3'],
    [{ type: EXERCISE_STACCATO, targetNote: 'E3' }, 'The drill · E3'],
    [
      { type: EXERCISE_SLIDE, targetNotes: ['E3', 'G3'] },
      'The drill · E3 to G3',
    ],
    [{ type: EXERCISE_PITCH_PURSUIT }, 'The drill'],
  ] satisfies [ExerciseConfig, string][])(
    'files %o as "%s" in every language',
    async (run, title) => {
      const english = await kept(run)
      expect(english).toMatchObject({
        title,
        context: { threadTitle: title, exerciseType: run.type },
      })
      expect(await withLocale('en-XA', async () => await kept(run))).toEqual(
        english,
      )
    },
  )

  it('calls a run in Pure tuning that in the history of every language', () => {
    const record = (): unknown =>
      exerciseRunRecord(EXERCISE_DRONE_INTONATION, { pureTuning: 1 })
    expect(record()).toEqual({ key: 'pure', words: 'Pure tuning' })
    expect(withLocale('en-XA', record)).toEqual(record())
  })
})
