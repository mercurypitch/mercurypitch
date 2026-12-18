// ============================================================
// The singer sheet's words in English, word for word
// ============================================================
//
// The lines the sheet builds with a singer's name or a count, held to their
// whole English: each pane's title, the title and words of every way a
// report or a block can fail, and the note's count. Written before the
// English moved into messages, and left as it was by the move.

import { describe, expect, it } from 'vitest'
import type { ModerationProblem } from '@/db/services/moderation-service'
import type { SheetAction, SheetPane } from './singer-sheet-copy'
import { noteCount, paneTitle, problemWords, REASON_WORDS, } from './singer-sheet-copy'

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

/** Each problem's title and words, for one action. */
const said = (action: SheetAction): [string, string, string][] =>
  PROBLEMS.map((problem) => {
    const words = problemWords(action, problem, 'Ada')
    return [problem, words.title, words.body]
  })

describe('every way a report can fail, word for word', () => {
  it('titles it, and says what happened and what to do', () => {
    expect(said('report')).toEqual([
      [
        'account',
        'Sign in to report or block',
        'Reports and blocks are for registered singers. Sign in or create an account, or tell us about it through the contact form.',
      ],
      [
        'refused',
        'Sign in again',
        'This device is no longer signed in to your account. Sign in again to report or block.',
      ],
      [
        'suspended',
        'This account is suspended',
        'A suspended account cannot report or block. If you think this is a mistake, tell us through the contact form.',
      ],
      [
        'missing',
        'Could not send the report',
        'This is no longer there to report. It may have been taken down already.',
      ],
      ['self', 'Could not send the report', 'You cannot report yourself.'],
      [
        'invalid',
        'Could not send the report',
        'Part of this report could not be sent. Check it and try again.',
      ],
      [
        'busy',
        'Could not send the report',
        'You have sent a lot of reports in the last hour. Try again later.',
      ],
      [
        'full',
        'Could not send the report',
        'You have blocked as many singers as you can. Unblock someone in Settings, Blocked singers, first.',
      ],
      [
        'unreachable',
        'Could not send the report',
        'Could not reach Mercury Pitch. Check the connection and try again.',
      ],
      [
        'server',
        'Could not send the report',
        'Mercury Pitch could not answer just now. Try again in a moment.',
      ],
    ])
  })
})

describe('every way a block can fail, word for word', () => {
  it('names the singer in its title, and says what to do', () => {
    expect(said('block')).toEqual([
      [
        'account',
        'Sign in to report or block',
        'Reports and blocks are for registered singers. Sign in or create an account, or tell us about it through the contact form.',
      ],
      [
        'refused',
        'Sign in again',
        'This device is no longer signed in to your account. Sign in again to report or block.',
      ],
      [
        'suspended',
        'This account is suspended',
        'A suspended account cannot report or block. If you think this is a mistake, tell us through the contact form.',
      ],
      [
        'missing',
        'Could not block Ada',
        'This singer is no longer on Mercury Pitch.',
      ],
      ['self', 'Could not block Ada', 'You cannot block yourself.'],
      [
        'invalid',
        'Could not block Ada',
        'Part of this report could not be sent. Check it and try again.',
      ],
      [
        'busy',
        'Could not block Ada',
        'You have blocked or unblocked a lot of singers in the last hour. Try again later.',
      ],
      [
        'full',
        'Could not block Ada',
        'You have blocked as many singers as you can. Unblock someone in Settings, Blocked singers, first.',
      ],
      [
        'unreachable',
        'Could not block Ada',
        'Could not reach Mercury Pitch. Check the connection and try again.',
      ],
      [
        'server',
        'Could not block Ada',
        'Mercury Pitch could not answer just now. Try again in a moment.',
      ],
    ])
  })
})

describe('each pane’s title, word for word', () => {
  const PANES: SheetPane[] = [
    'choose',
    'report',
    'sent',
    'already',
    'block',
    'blocked',
    'account',
    'problem',
  ]

  it('names the singer where the pane is about them', () => {
    expect(PANES.map((pane) => [pane, paneTitle(pane, 'Ada', null)])).toEqual([
      ['choose', 'Ada'],
      ['report', 'Report Ada'],
      ['sent', 'Report sent'],
      ['already', 'We have your report already'],
      ['block', 'Block Ada?'],
      ['blocked', 'Ada is blocked'],
      ['account', 'Sign in to report or block'],
      ['problem', 'Ada'],
    ])
    expect(
      paneTitle('problem', 'Ada', { action: 'report', problem: 'busy' }),
    ).toBe('Could not send the report')
    expect(
      paneTitle('problem', 'Ada', { action: 'block', problem: 'server' }),
    ).toBe('Could not block Ada')
  })
})

describe('the note’s count and the reasons, word for word', () => {
  it('counts the note against the most the worker takes', () => {
    expect(noteCount('')).toBe('0 of 500')
    expect(noteCount('It was mean.')).toBe('12 of 500')
  })

  it('words each reason as the sheet asks it', () => {
    expect(Object.values(REASON_WORDS)).toEqual([
      'Offensive name or words',
      'Bullying or harassment',
      'Sexual content',
      'Spam',
      'Pretending to be someone else',
      'Something else',
    ])
  })
})
