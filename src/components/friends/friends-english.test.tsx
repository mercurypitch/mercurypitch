// ============================================================
// What the friends' two panels say, in English, word for word
// ============================================================
//
// The panel with a singer's friend code and the one with the requests that
// wait for an answer, in every state each can be in: every line, and every
// name and hint, in order, with the word after what is pressed. How each
// state is reached is src/tests/helpers/friends-states.tsx's.
//
// Written before this English moved into messages, and left as it was by the
// move.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Defaults from '@/lib/defaults'
import { closeAccountPage, openAccountPage, toasts, } from '@/tests/helpers/account-server'
import { FRIEND_CODE, FRIEND_CODE_DONE, requestsOf, requestsPanel, } from '@/tests/helpers/friends-states'
import { saidIn } from '@/tests/helpers/said-in'
import { FriendCodePanel } from './FriendCodePanel'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  API_BASE_URL: 'http://api.test',
}))

beforeEach(openAccountPage)
afterEach(() => {
  cleanup()
  closeAccountPage()
})

const draw = (): void => {
  render(() => <FriendCodePanel />)
}

const panel = (...error: string[]): string[] => [
  'Your friend code',
  'K7QM-2X4B',
  ' Copy code',
  ' Copy invite link',
  'Add a friend',
  'name: Friend code',
  'hint: XXXX-XXXX',
  ' Add',
  ...error,
]

const SAYS: Record<keyof typeof FRIEND_CODE, string[]> = {
  'no account to hold one': [
    'Friends need an account',
    'An anonymous profile goes when the browser is cleared, and cannot be signed into from a second device to answer you.',
    ' Create an account',
  ],
  'the code, to be sent': panel(),
  'a code nobody has': panel('No one found for that code'),
  'a code our server says nothing of': panel('Could not add friend'),
  'a code that reached nobody': panel('Could not reach the server'),
  'a code sent after the session ended': panel(
    'Create an account to add friends',
  ),
}

describe('the friend code, word for word', () => {
  it.each(Object.entries(FRIEND_CODE))('%s', async (state, reach) => {
    await reach(draw)

    expect(saidIn(screen.getByTestId('friend-code-panel'))).toEqual(
      SAYS[state as keyof typeof FRIEND_CODE],
    )
  })

  it.each([
    ['the code copied', 'Code copied'],
    ['the invite link copied', 'Invite link copied'],
    ['the code not copied', "Couldn't copy — select the code"],
    ['the invite link not copied', "Couldn't copy — select the invite link"],
    ['a friend added', 'Alice added'],
    ['a friend added, with no name', 'Friend added'],
  ] as const)('the word after it: %s', async (what, line) => {
    await FRIEND_CODE_DONE[what](draw)

    expect(await toasts()).toEqual([line])
  })
})

describe('the friend requests, word for word', () => {
  const row = (name: string): string[] => [
    name,
    `name: Accept ${name}`,
    ' Accept',
    `name: Decline ${name}`,
    ' Decline',
    `name: More about ${name}`,
  ]
  const NOTE =
    'Accepting shares your streak and scores with them, and theirs with you.'

  it.each([
    ['one', 1, ['One singer wants to be friends', NOTE, ...row('Ada')]],
    [
      'two',
      2,
      ['2 singers want to be friends', NOTE, ...row('Ada'), ...row('Grace')],
    ],
  ])('%s', (_, singers, lines) => {
    render(() => requestsOf(singers))

    expect(saidIn(requestsPanel())).toEqual(['name: Friend requests', ...lines])
  })
})
