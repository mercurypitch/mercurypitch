// ============================================================
// "Your earlier practice stayed here", pinned: its counted sentence
// ============================================================
//
// The notice's first paragraph holds the practice left behind, in bold,
// and its verb follows the count: one thing "is", anything more "are".
// Read whole, as a singer reads it, for each kind of count. Written before
// the move of this English into a messages module (CONVENTIONS.md section
// 9) and left as it is by it.

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type * as LocalProgressNoticeModule from '@/features/account/local-progress-notice'

const stand = vi.hoisted(() => ({
  progress: { sessions: 1, ascentDays: 0 },
}))

vi.mock('@/db/services/user-service', () => ({
  getDeviceId: () => 'device-a',
  getUserId: () => 'account-b',
  authVersion: () => 0,
}))
vi.mock('@/features/account/local-progress-notice', async (importOriginal) => ({
  ...(await importOriginal<typeof LocalProgressNoticeModule>()),
  localProgressNoticeDue: () => true,
  localProgressAtSignIn: () => stand.progress,
}))

const { LocalProgressNotice } = await import('./LocalProgressNotice')

afterEach(cleanup)

/** The notice's first paragraph, and the words in bold within it. */
function opening(): [string | null | undefined, string | null | undefined] {
  const { getByTestId } = render(() => <LocalProgressNotice />)
  const first = getByTestId('local-progress-notice').querySelector('p')
  return [first?.textContent, first?.querySelector('strong')?.textContent]
}

describe('the notice', () => {
  it.each([
    [{ sessions: 1, ascentDays: 0 }, '1 practice session', 'is'],
    [{ sessions: 2, ascentDays: 0 }, '2 practice sessions', 'are'],
    [{ sessions: 0, ascentDays: 1 }, '1 day of The Ascent', 'is'],
    [{ sessions: 0, ascentDays: 4 }, '4 days of The Ascent', 'are'],
    [
      { sessions: 3, ascentDays: 4 },
      '3 practice sessions and 4 days of The Ascent',
      'are',
    ],
    [
      { sessions: 1, ascentDays: 1 },
      '1 practice session and 1 day of The Ascent',
      'are',
    ],
  ])('says what is still here for %o', (progress, counted, verb) => {
    stand.progress = progress

    expect(opening()).toEqual([
      `This account was created on another device, so it starts with its own history. The ${counted} you did here ${verb} still on this device, and still on screen.`,
      counted,
    ])
  })
})
