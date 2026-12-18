// ============================================================
// What was left on the device, pinned: each line built with a count
// ============================================================
//
// The words for the practice left behind, at the counts that pick each
// form, alone and joined, and the note drafted for support around them,
// written out in full. Written before the move of this English into a
// messages module (CONVENTIONS.md section 9) and left as it is by it.

import { describe, expect, it, vi } from 'vitest'

vi.mock('@/db/services/user-service', () => ({
  getDeviceId: () => 'device-a',
  getUserId: () => 'account-b',
  authVersion: () => 0,
}))

const { describeLocalProgress, progressHandoffUrl } =
  await import('@/features/account/local-progress-notice')

describe('describeLocalProgress', () => {
  it('counts sessions and days of The Ascent, one or several, alone or joined', () => {
    expect([
      describeLocalProgress({ sessions: 1, ascentDays: 0 }),
      describeLocalProgress({ sessions: 2, ascentDays: 0 }),
      describeLocalProgress({ sessions: 0, ascentDays: 1 }),
      describeLocalProgress({ sessions: 0, ascentDays: 5 }),
      describeLocalProgress({ sessions: 1, ascentDays: 1 }),
      describeLocalProgress({ sessions: 3, ascentDays: 4 }),
      describeLocalProgress({ sessions: 0, ascentDays: 0 }),
    ]).toEqual([
      '1 practice session',
      '2 practice sessions',
      '1 day of The Ascent',
      '5 days of The Ascent',
      '1 practice session and 1 day of The Ascent',
      '3 practice sessions and 4 days of The Ascent',
      'your practice so far',
    ])
  })
})

describe('progressHandoffUrl', () => {
  it('drafts the note for support in full, the counts in its fourth line', () => {
    const message = new URL(
      progressHandoffUrl('device-a', 'account-b', {
        sessions: 3,
        ascentDays: 4,
      }),
    ).searchParams.get('message')

    expect(message?.split('\n')).toEqual([
      'Move my practice history to my account.',
      '',
      'I signed in and my earlier practice stayed on my old device identity.',
      'What is on the device: 3 practice sessions and 4 days of The Ascent.',
      '',
      'Please can you move it across?',
      '',
      '--- for Mercury Pitch, please leave this in ---',
      'device: device-a',
      'account: account-b',
    ])
  })
})
