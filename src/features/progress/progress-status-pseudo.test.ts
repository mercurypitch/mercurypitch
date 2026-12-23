// ============================================================
// What the Progress record says of its own reading, in the pseudo-language
// ============================================================
//
// Each line useProgressRecord.ts says of a record that could not be read, or
// only in part, read in English and then again once the app has turned to
// the pseudo-language: a message (progress-status.messages.ts) each time.
// The names inside two of them, of what could not be read, are messages too
// (progress-coverage.messages.ts), so no letter of a line stays plain. The
// way in from an empty record is read the same way, though the object it is
// on is made once.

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
vi.mock('./progress-status.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { PROGRESS_STATUS } = await importOriginal<{
    PROGRESS_STATUS: object
  }>()
  return {
    PROGRESS_STATUS: noteAsked('i18n:progress-status', PROGRESS_STATUS),
  }
})

import { setAppLocale } from '@/lib/i18n/locale'
import { neverAsked } from '@/tests/helpers/messages-asked'
import type { ProgressDataAvailability, ProgressModel } from './model'
import { buildProgressModel } from './model'
import { PROGRESS_EMPTY_ACTION, useProgressRecord } from './useProgressRecord'

const AT = '2026-08-09T10:00:00.000Z'

const modelOf = (
  availability: Partial<ProgressDataAvailability>,
): ProgressModel =>
  buildProgressModel(
    {
      records: [
        {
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
        },
      ],
      voiceprints: [],
      badgeDefinitions: [],
      userBadges: [],
      achievementDefinitions: [],
      userAchievements: [],
      challengeDefinitions: [],
      activityRows: [],
      recentActivity: [],
      league: null,
      availability,
    },
    { now: new Date('2026-08-11T12:00:00.000Z') },
  )

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** A letter it did not write: it accents every one of a message's. */
const PLAIN = /[a-z]/iu

/** The line under the record, in English and then in the pseudo-language. */
async function said(): Promise<[english: string, pseudo: string]> {
  const { result } = renderHook(() => useProgressRecord())
  await waitFor(() => expect(result.status()).not.toBe('loading'))
  const english = result.errorMessage()
  setAppLocale('en-XA')
  const pseudo = result.errorMessage()
  setAppLocale('en')
  cleanup()
  return [english, pseudo]
}

afterEach(() => {
  cleanup()
  mocks.loadProgressModel.mockReset()
})

describe('what the record says of its own reading, in the pseudo-language', () => {
  it('follows the language in every line it has', async () => {
    const lines: Array<[string, string]> = []
    mocks.loadProgressModel.mockRejectedValue('refused')
    lines.push(await said())
    for (const missing of [
      { account: false },
      { voiceprints: false, activity: false },
      {},
    ]) {
      mocks.loadProgressModel.mockResolvedValue(modelOf(missing))
      lines.push(await said())
    }

    for (const [english, pseudo] of lines) {
      expect(english).not.toMatch(PSEUDO)
      expect(pseudo).toMatch(PSEUDO)
      expect(pseudo).not.toMatch(PLAIN)
    }
    expect(neverAsked('i18n:progress-status')).toEqual([])
  })

  it('follows it in the way in from an empty record', () => {
    expect(PROGRESS_EMPTY_ACTION.label).toBe('Start an exercise')
    setAppLocale('en-XA')
    expect(PROGRESS_EMPTY_ACTION.label).toMatch(PSEUDO)
  })
})
