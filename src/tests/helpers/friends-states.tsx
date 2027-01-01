// ============================================================
// Every state of the friends' two panels, for the tests that read them all
// ============================================================
//
// The panel with a singer's friend code and the one with the requests that
// wait for an answer, each by the way a person comes to it.
// friends-english.test.tsx holds each one to its words and
// friends-pseudo.test.tsx turns the language under it, and both go by these
// lists, so neither can leave out a state the other has.

import { screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { FriendRequests } from '@/components/friends/FriendRequests'
import { setAuthToken } from '@/db/services/user-service'
import type { Answer, Draw, State } from './account-server'
import { json, noWords, press, routes, seen, signedIn, type, unplugged, withClipboard, } from './account-server'

// ------------------------------------------------------------
// The friend code
// ------------------------------------------------------------

/** The code as it is read aloud, and one a friend sent. */
export const CODE = 'K7QM-2X4B'
const THEIRS = 'ABCD-1234'

/** The singer whose code was typed. */
export const FRIEND = 'Alice'

const withCode: State = async (draw) => {
  signedIn()
  routes.set('GET /api/friends/code', json({ code: 'K7QM2X4B' }))
  draw()
  await seen('my-friend-code')
}

/** A friend's code typed and sent, and what the server makes of it. */
async function add(draw: Draw, answer: Answer): Promise<void> {
  await withCode(draw)
  routes.set('POST /api/friends/redeem', answer)
  await type('friend-code-input', THEIRS)
  await press('add-friend')
}

export const FRIEND_CODE = {
  'no account to hold one': async (draw) => {
    draw()
    await seen('friend-code-signin')
  },
  'the code, to be sent': withCode,
  'a code nobody has': async (draw) => {
    await add(draw, json({ error: 'No one found for that code' }, 404))
    await seen('friend-code-error')
  },
  'a code our server says nothing of': async (draw) => {
    await add(draw, noWords)
    await seen('friend-code-error')
  },
  'a code that reached nobody': async (draw) => {
    await add(draw, unplugged)
    await seen('friend-code-error')
  },
  'a code sent after the session ended': async (draw) => {
    await withCode(draw)
    setAuthToken(null)
    await type('friend-code-input', THEIRS)
    await press('add-friend')
    await seen('friend-code-error')
  },
} satisfies Record<string, State>

const copy = (id: string, takes: boolean): State => {
  return async (draw) => {
    withClipboard(takes)
    await withCode(draw)
    await press(id)
  }
}

/** What is pressed, up to the word that says what came of it. */
export const FRIEND_CODE_DONE = {
  'the code copied': copy('copy-code', true),
  'the invite link copied': copy('copy-invite', true),
  'the code not copied': copy('copy-code', false),
  'the invite link not copied': copy('copy-invite', false),
  'a friend added': (draw) => add(draw, json({ displayName: FRIEND })),
  'a friend added, with no name': (draw) => add(draw, json({})),
} satisfies Record<string, State>

// ------------------------------------------------------------
// The requests
// ------------------------------------------------------------

/** The singers who asked. */
export const ASKED = ['Ada', 'Grace']

/** The panel with the requests of so many singers. */
export const requestsOf = (singers: number): JSX.Element => (
  <FriendRequests
    requests={ASKED.slice(0, singers).map((displayName) => ({
      userId: displayName,
      displayName,
      avatarUrl: null,
      createdAt: '2026-08-09T12:00:00.000Z',
    }))}
    onAccept={() => Promise.resolve()}
    onDecline={() => Promise.resolve()}
  />
)

/** The panel as it is drawn. */
export const requestsPanel = (): HTMLElement =>
  screen.getByTestId('friend-requests')
