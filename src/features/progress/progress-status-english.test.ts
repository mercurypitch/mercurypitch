// ============================================================
// What the Progress record says of its own reading, in English
// ============================================================
//
// The line a page shows when the record could not be read, or only in part,
// and the way in from an empty one (useProgressRecord.ts). The names of what
// could not be read are the model's own. Written before the words moved into
// messages, and left as it was by the move.

import { cleanup, renderHook, waitFor } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ loadProgressModel: vi.fn() }))

vi.mock('@/db/services/auth-service', () => ({ accountHeld: () => false }))
vi.mock('@/db/services/session-service', () => ({
  sessionRecordVersion: () => 0,
}))
vi.mock('@/lib/analytics', () => ({ trackEvent: vi.fn() }))
vi.mock('./progress-data', () => ({
  loadProgressModel: mocks.loadProgressModel,
}))

import type { SessionRecord } from '@/db/entities'
import type { ProgressModel, ProgressModelInput } from './model'
import { buildProgressModel } from './model'
import { PROGRESS_EMPTY_ACTION, useProgressRecord } from './useProgressRecord'

const AT = '2026-08-09T10:00:00.000Z'

/** A run whose length was measured, so the record can say how long it was. */
const MEASURED: SessionRecord = {
  id: 'run',
  createdAt: AT,
  updatedAt: AT,
  userId: 'user-1',
  melodyName: 'Long Note',
  startedAt: AT,
  endedAt: AT,
  score: 82,
  accuracy: 80,
  notesHit: 9,
  notesTotal: 10,
  streak: 1,
  source: 'exercise',
  results: [],
  durationMs: 60_000,
}

const modelOf = (over: Partial<ProgressModelInput> = {}): ProgressModel =>
  buildProgressModel(
    {
      records: [MEASURED],
      voiceprints: [],
      badgeDefinitions: [],
      userBadges: [],
      achievementDefinitions: [],
      userAchievements: [],
      challengeDefinitions: [],
      activityRows: [],
      recentActivity: [],
      league: null,
      ...over,
    },
    { now: new Date('2026-08-11T12:00:00.000Z') },
  )

/** The line under the record once it has settled, and how it settled. */
async function said(): Promise<[string, string]> {
  const { result } = renderHook(() => useProgressRecord())
  await waitFor(() => expect(result.status()).not.toBe('loading'))
  return [result.status(), result.errorMessage()]
}

afterEach(() => {
  cleanup()
  mocks.loadProgressModel.mockReset()
})

describe('what the record says of its own reading, word for word', () => {
  it('says that nothing could be read, and that nothing was lost', async () => {
    mocks.loadProgressModel.mockRejectedValue('refused')
    expect(await said()).toEqual([
      'error',
      'Progress could not load. Your saved practice is unchanged.',
    ])
  })

  it("passes on a failure's own words, as they are", async () => {
    mocks.loadProgressModel.mockRejectedValue(new Error('Offline.'))
    expect(await said()).toEqual(['error', 'Offline.'])
  })

  it('names the one thing it could not read', async () => {
    mocks.loadProgressModel.mockResolvedValue(
      modelOf({ availability: { account: false } }),
    )
    expect(await said()).toEqual([
      'error',
      'Earned marks unavailable. The available record is still shown.',
    ])
  })

  it('names the first two, of two and of more', async () => {
    mocks.loadProgressModel.mockResolvedValue(
      modelOf({ availability: { voiceprints: false, activity: false } }),
    )
    expect(await said()).toEqual([
      'error',
      'Voiceprint history unavailable and Account activity unavailable. The available record is still shown.',
    ])
    cleanup()

    mocks.loadProgressModel.mockResolvedValue(
      modelOf({
        availability: { voiceprints: false, activity: false, account: false },
      }),
    )
    expect(await said()).toEqual([
      'error',
      'Voiceprint history unavailable and Account activity unavailable. The available record is still shown.',
    ])
  })

  it('has a line for a record it read whole, which no page draws', async () => {
    mocks.loadProgressModel.mockResolvedValue(modelOf())
    expect(await said()).toEqual(['ready', 'Some updates could not be loaded.'])
  })

  it('names the way in from an empty record', () => {
    expect(PROGRESS_EMPTY_ACTION).toEqual({
      id: 'start-exercise',
      label: 'Start an exercise',
      href: '#/exercises',
    })
  })
})
