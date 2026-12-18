// ============================================================
// The Blocked singers list's words in English, word for word
// ============================================================
//
// The lines the list builds with a singer's name or a count, held to their
// whole English: when each singer was blocked, why an unblock failed, and
// the title and words of each note that stands in for the list (the screen
// draws the title in bold, the words after it). Written before the English
// moved into messages, and left as it was by the move.

import { describe, expect, it } from 'vitest'
import type { ModerationProblem } from '@/db/services/moderation-service'
import type { ListStop } from './blocked-list-copy'
import { blockedWhen, listFailedWords, unblockFailedWords, } from './blocked-list-copy'

/** Noon on 20 September, in UTC: every "Blocked" below counts from it. */
const NOW = Date.parse('2026-09-20T12:00:00Z')

describe('when a singer was blocked, word for word', () => {
  it('says today, yesterday, days, a month or months, or only Blocked', () => {
    expect(
      [
        '2026-09-21T08:00:00Z',
        '2026-09-20T08:00:00Z',
        '2026-09-19T08:00:00Z',
        '2026-09-18T12:00:00Z',
        '2026-08-22T12:00:00Z',
        '2026-08-21T12:00:00Z',
        '2026-07-22T12:00:00Z',
        '2026-07-01T12:00:00Z',
        '2025-09-20T12:00:00Z',
        'not a date',
      ].map((createdAt) => blockedWhen(createdAt, NOW)),
    ).toEqual([
      'Blocked today',
      'Blocked today',
      'Blocked yesterday',
      'Blocked 2 days ago',
      'Blocked 29 days ago',
      'Blocked a month ago',
      'Blocked 2 months ago',
      'Blocked 3 months ago',
      'Blocked 12 months ago',
      'Blocked',
    ])
  })
})

describe('why an unblock failed, word for word', () => {
  const PROBLEMS: ModerationProblem[] = [
    'account',
    'refused',
    'suspended',
    'missing',
    'self',
    'invalid',
    'busy',
    'full',
    'unreachable',
    'server',
  ]

  it('names the singer wherever it says what to do about them', () => {
    expect(
      PROBLEMS.map((problem) => [problem, unblockFailedWords(problem, 'Ada')]),
    ).toEqual([
      ['account', 'Sign in again to unblock Ada.'],
      ['refused', 'Sign in again to unblock Ada.'],
      [
        'suspended',
        'Could not unblock Ada. Check the connection and try again.',
      ],
      ['missing', 'Could not unblock Ada. Check the connection and try again.'],
      ['self', 'Could not unblock Ada. Check the connection and try again.'],
      ['invalid', 'Could not unblock Ada. Check the connection and try again.'],
      [
        'busy',
        'You have blocked or unblocked a lot of singers in the last hour. Try again later.',
      ],
      ['full', 'Could not unblock Ada. Check the connection and try again.'],
      [
        'unreachable',
        'Could not unblock Ada. Check the connection and try again.',
      ],
      [
        'server',
        'Could not unblock Ada. Mercury Pitch could not answer just now. Try again in a moment.',
      ],
    ])
  })
})

describe('the note that stands in for the list, word for word', () => {
  const STOPS: ListStop[] = [
    'signed-out',
    'refused',
    'account',
    'suspended',
    'server',
    'unreachable',
    'missing',
  ]

  it('gives each stop its bold title, its words and its one way on', () => {
    expect(STOPS.map((stop) => [stop, listFailedWords(stop)])).toEqual([
      [
        'signed-out',
        {
          title: 'Sign in to see whom you blocked',
          body: 'Your blocks are kept with your account.',
          next: 'sign-in',
        },
      ],
      [
        'refused',
        {
          title: 'Sign in again',
          body: 'This device is no longer signed in to your account. Sign in again to see whom you blocked.',
          next: 'sign-in',
        },
      ],
      [
        'account',
        {
          title: 'Blocking is for registered singers',
          body: 'Sign in or create an account to block a singer and see whom you blocked.',
          next: 'sign-in',
        },
      ],
      [
        'suspended',
        {
          title: 'This account is suspended',
          body: 'A suspended account cannot see or change its blocks. If you think this is a mistake, tell us through the contact form.',
          next: 'contact',
        },
      ],
      [
        'server',
        {
          title: 'Could not load the singers you blocked.',
          body: 'Mercury Pitch could not answer just now. Try again in a moment.',
          next: 'retry',
        },
      ],
      [
        'unreachable',
        {
          title: 'Could not load the singers you blocked.',
          body: 'Check the connection and try again.',
          next: 'retry',
        },
      ],
      [
        'missing',
        {
          title: 'Could not load the singers you blocked.',
          body: 'Check the connection and try again.',
          next: 'retry',
        },
      ],
    ])
  })
})
