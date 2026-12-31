// ============================================================
// The friends' two panels, in the pseudo-language
// ============================================================
//
// Every state friends-english.test.tsx holds to its words, opened in English
// and then turned with the panel open: a word read once, as the panel was
// made, would stay in English and show. The reason a code was not taken is on
// the screen as the language turns, so it has to follow, and the sentence our
// server gave in English may not be drawn.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Defaults from '@/lib/defaults'
import { failureWords } from '@/lib/failure-words'
import { setAppLocale } from '@/lib/i18n/locale'
import { sayFailures } from '@/lib/no-answer-copy'
import { closeAccountPage, openAccountPage, toasts, } from '@/tests/helpers/account-server'
import { ASKED, CODE, FRIEND, FRIEND_CODE, FRIEND_CODE_DONE, requestsOf, requestsPanel, } from '@/tests/helpers/friends-states'
import { inPseudo, leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { FriendCodePanel } from './FriendCodePanel'
import { FRIENDS } from './friends.messages'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  API_BASE_URL: 'http://api.test',
}))
vi.mock('./friends.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:friends',
    'FRIENDS',
    original,
  ),
)

let release: () => void = () => undefined
beforeEach(() => {
  openAccountPage()
  release = sayFailures(failureWords)
})
afterEach(() => {
  cleanup()
  release()
  closeAccountPage()
})

const draw = (): void => {
  render(() => <FriendCodePanel />)
}

describe('the friend code, turned', () => {
  /** The code, and what a code looks like. */
  const GIVEN = [CODE, 'XXXX-XXXX']

  it.each(Object.entries(FRIEND_CODE))('%s', async (_, reach) => {
    await reach(draw)

    expect(leftBehind(screen.getByTestId('friend-code-panel'), GIVEN)).toEqual(
      NOTHING,
    )
  })

  it.each<[keyof typeof FRIEND_CODE_DONE, () => string]>([
    ['the code copied', () => FRIENDS.copied('code')],
    ['the invite link copied', () => FRIENDS.copied('link')],
    ['a friend added', () => FRIENDS.added({ name: FRIEND })],
    ['a friend added, with no name', () => FRIENDS.addedNoName],
    // Their dash keeps these two out of the messages, so they stay in English.
    ['the code not copied', () => "Couldn't copy — select the code"],
    [
      'the invite link not copied',
      () => "Couldn't copy — select the invite link",
    ],
  ])('the word after it: %s', async (what, message) => {
    setAppLocale('en-XA')

    await FRIEND_CODE_DONE[what](draw)

    expect(await toasts()).toEqual([inPseudo(message)])
  })
})

describe('the friend requests, turned', () => {
  it.each([1, 2])('from so many singers: %i', (singers) => {
    render(() => requestsOf(singers))

    expect(leftBehind(requestsPanel(), ASKED)).toEqual(NOTHING)
  })
})

describe('the walk', () => {
  it('asked for every message but the reasons this panel cannot meet', () => {
    // With no server behind the site there is no code to add one by, and our
    // server answers a singer who types their own. Both belong to the button
    // on the leaderboard's rows, and src/tests/follow-service.test.ts holds
    // each to what the service says there.
    expect(neverAsked('i18n:friends')).toEqual([
      'stopped.no-connection',
      'stopped.yourself',
    ])
  })
})
