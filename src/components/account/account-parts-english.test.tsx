// ============================================================
// What the lists of Settings' account say, in English, word for word
// ============================================================
//
// The devices the account is signed in on, the singers it blocked and the row
// that deletes it, in every state each can be in: every line, and every name,
// in order, with the word after what went as it was asked. How each state is
// reached is src/tests/helpers/account-part-states.ts's.
//
// Written before this English moved into messages, and left as it was by the
// move.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BlockedSingersList } from '@/components/moderation/BlockedSingersList'
import type * as Defaults from '@/lib/defaults'
import { askToDelete, BLOCKED, deleteIt, deleteRow, DEVICES, phoneSignedOut, } from '@/tests/helpers/account-part-states'
import { closeAccountPage, openAccountPage, toasts, } from '@/tests/helpers/account-server'
import { saidIn } from '@/tests/helpers/said-in'
import { DeleteAccountRow } from './DeleteAccountRow'
import { SessionList } from './SessionList'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  API_BASE_URL: 'http://api.test',
}))

beforeEach(openAccountPage)
afterEach(() => {
  cleanup()
  closeAccountPage()
})

const said = (id: string): string[] => saidIn(screen.getByTestId(id))
const NOBODY =
  "Couldn't reach Mercury Pitch's servers. Check your connection and try again."

describe('the devices in Settings, word for word', () => {
  const draw = (): void => {
    render(() => <SessionList />)
  }

  const SIGNED_IN_ON = 'Signed in on'
  const HINT =
    "Signing out here ends that device only. Anything you don't recognize should be signed out, and your password changed."
  const rows = (first = 'Sign out'): string[] => [
    'Chrome on Mac',
    'This device',
    'Last used today',
    'Safari on iPhone',
    'Last used yesterday',
    first,
    'Firefox on Windows',
    'Last used 3 days ago',
    'Sign out',
    'Edge on Windows',
    'Last used a month ago',
    'Sign out',
    'Chrome on Android',
    'Last used 2 months ago',
    'Sign out',
    'Safari on iPad',
    'Last used recently',
    'Sign out',
  ]

  const SAYS: Record<keyof typeof DEVICES, string[]> = {
    'every one': [SIGNED_IN_ON, ...rows(), HINT],
    'a list that would not load': [
      SIGNED_IN_ON,
      'Could not load your devices',
      HINT,
    ],
    'a list that reached nobody': [SIGNED_IN_ON, NOBODY, HINT],
    'one being signed out': [SIGNED_IN_ON, ...rows('Signing out…'), HINT],
    'one that would not sign out': [
      SIGNED_IN_ON,
      'Could not sign that device out',
      ...rows(),
      HINT,
    ],
    'one that reached nobody to sign out': [
      SIGNED_IN_ON,
      NOBODY,
      ...rows(),
      HINT,
    ],
  }

  it.each(Object.entries(DEVICES))('%s', async (state, reach) => {
    await reach(draw)

    expect(said('session-list')).toEqual(SAYS[state as keyof typeof DEVICES])
  })

  it('the word after one is signed out', async () => {
    await phoneSignedOut(draw)

    expect(await toasts()).toEqual(['Signed out Safari on iPhone.'])
  })
})

describe('the blocked singers in Settings, word for word', () => {
  const card = (...lines: string[]): string[] => [
    'Blocked singers',
    "You and a singer you blocked do not see each other's names or posts. Unblock them to see each other again.",
    ...lines,
  ]
  const ada = (button = 'Unblock'): string[] => [
    'Ada',
    'Blocked today',
    'name: Unblock Ada',
    button,
  ]

  const SAYS: Record<keyof typeof BLOCKED, string[]> = {
    'the list being read': card('Loading the singers you blocked'),
    nobody: card(
      'You have not blocked anyone. A singer you block from a board shows here.',
    ),
    'a singer': card(...ada()),
    'a singer being unblocked': card(...ada('Unblocking…')),
    'a singer who stays blocked': card(
      ...ada(),
      'Could not unblock Ada. Mercury Pitch could not answer just now. Try again in a moment.',
    ),
    'a list that would not load': card(
      'Could not load the singers you blocked. Mercury Pitch could not answer just now. Try again in a moment.',
      'Try again',
    ),
    'nobody signed in': card(
      'Sign in to see whom you blocked Your blocks are kept with your account.',
      'Sign in',
    ),
    'a suspended account': card(
      'This account is suspended A suspended account cannot see or change its blocks. If you think this is a mistake, tell us through the contact form.',
      'Contact us',
    ),
  }

  it.each(Object.entries(BLOCKED))('%s', async (state, reach) => {
    await reach(() => {
      render(() => <BlockedSingersList />)
    })

    expect(said('blocked-singers')).toEqual(SAYS[state as keyof typeof BLOCKED])
  })
})

// The last of the file: an account that is deleted lets nobody in again
// before the page is loaded anew.
describe('the row that deletes the account, word for word', () => {
  const draw = (): void => {
    render(() => <DeleteAccountRow />)
  }

  // The notice that our servers are out of reach, which every page raises.
  const NO_SERVER =
    "Can't reach Mercury Pitch's servers from this network. Recordings still save on this device, but your streak won't update."

  it('the row', async () => {
    await deleteRow(draw)

    expect(saidIn(document.body)).toEqual([
      'Delete Account',
      'Permanently erase your profile, scores, streaks, badges and settings from our servers. Unspent credits are lost. Files on this device are not affected.',
      'Delete',
    ])
  })

  it('the question before it goes', async () => {
    await askToDelete(draw)

    expect(said('confirm-overlay')).toEqual([
      'Delete account',
      'This permanently erases your profile, scores, streaks, badges, settings and any unspent credits from our servers. It cannot be undone.',
      'Type delete to confirm',
      'Cancel',
      ' Delete forever',
    ])
  })

  it('sets in bold that it cannot be undone, and the word to type', async () => {
    await askToDelete(draw)

    const bold = [
      ...screen.getByTestId('confirm-overlay').querySelectorAll('strong, b'),
    ]
    expect(bold.map((it) => it.textContent)).toEqual([
      'It cannot be undone.',
      'delete',
    ])
  })

  it.each([
    ['fails', ['Could not delete account (502)']],
    ['reaches nobody', [NO_SERVER, NOBODY]],
    ['goes', ['Account deleted']],
  ] as const)('the word when it %s', async (how, lines) => {
    // The page is left a moment after the word, which no test waits for.
    vi.useFakeTimers({ shouldAdvanceTime: true })

    await deleteIt(draw, how)

    expect(await toasts()).toEqual(lines)
  })
})
