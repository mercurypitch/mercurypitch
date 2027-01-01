// ============================================================
// What Settings says of the account, in English, word for word
// ============================================================
//
// The account section in every state it can be in: every line it shows, and
// every name and tip, in order, with the question before a sign-out and the
// word after each thing that went as it was asked. How each state is reached
// is src/tests/helpers/account-states.ts's. The parts that stand inside it
// (the devices, the blocked singers, two-step verification, the passkeys, the
// voice) are held by tests of their own, so they draw nothing here.
//
// Written before this English moved into messages, and left as it was by the
// move.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Defaults from '@/lib/defaults'
import { formatDate } from '@/lib/i18n/format'
import { NO_ANSWER_TEXT } from '@/lib/no-answer-copy'
import { ADDRESS, closeAccountPage, openAccountPage, toasts, } from '@/tests/helpers/account-server'
import { askToSignOut, DONE, ENDS, NEXT, RELAY, SECTION, } from '@/tests/helpers/account-states'
import { saidIn } from '@/tests/helpers/said-in'
import { AccountSection } from './AccountSection'

const server = vi.hoisted(() => ({
  address: 'http://api.test' as string | null,
}))

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  get API_BASE_URL() {
    return server.address
  },
}))
vi.mock('./SessionList', () => ({ SessionList: () => null }))
vi.mock('./TwoFactorSettings', () => ({ TwoFactorSettings: () => null }))
vi.mock('./PasskeySettings', () => ({ PasskeySettings: () => null }))
vi.mock('./VoiceSection', () => ({ VoiceSection: () => null }))
vi.mock('@/components/moderation/BlockedSingersList', () => ({
  BlockedSingersList: () => null,
}))
// Signing out loads these two behind the page, and a file whose last test signs
// out could end while they are still on their way. Each has tests of its own.
vi.mock('@/db/services/grant-flush', () => ({
  flushGrants: vi.fn(),
  discardPendingGrants: vi.fn(),
}))
vi.mock('@/features/challenges/weekly-service', () => ({
  setAdminKey: vi.fn(),
}))

beforeEach(openAccountPage)
afterEach(() => {
  cleanup()
  closeAccountPage()
  server.address = 'http://api.test'
})

const draw = (): void => {
  render(() => <AccountSection />)
}
const said = (id = 'account-section'): string[] =>
  saidIn(screen.getByTestId(id))

const HELLO = [
  'Say hello',
  'Questions, ideas, or something broken? We read everything.',
  'Share feedback',
  'Contact us',
  'Report a bug',
  'Support the project',
]

const LISTING = [
  'Show me on the public leaderboard',
  "Off by default. Exercise and challenge results rank once you've practiced a few days running; free practice and your streak are never published. Friends you add see more.",
]

/** The words of a consent: held here to the letter. */
const NEWS = [
  'Email me product updates',
  'Off by default, and never your practice data. Unsubscribe anytime: every email has a link, and turning this off here stops them immediately.',
]

/** The same, of the mails about one's own practice (PracticeMailRow.tsx). */
const PRACTICE = [
  'Practice mails',
  "Two in your first week, then one a week at most: what you practiced, or that week's challenge. Every mail has a link that stops them.",
]

const out = (lead: string): string[] => [
  lead,
  'Create a free account to keep your progress, scores and credits across devices.',
  'Sign in or create account',
]

const namePill = (name: string): string[] => [
  name,
  'name: Edit display name',
  'tip: Edit display name',
]

const NAME_FIELD = [
  'name: Display name',
  'name: Save display name',
  'tip: Save display name',
  'name: Cancel',
  'tip: Cancel',
]

/** The card of somebody signed in and all that stands under it, with what
 *  differs by its state. */
const card = ({
  way = 'Signed in with email',
  name = namePill('Alex'),
  test = [] as string[],
  address = ADDRESS,
  under = [] as string[],
  error = [] as string[],
} = {}): string[] => [
  way,
  ...name,
  ...test,
  address,
  'name: Sign out',
  'tip: Sign out',
  ...under,
  'Challenges, scores and leaderboard entries sync with this account. Karaoke audio stays on this device.',
  ...error,
  ...LISTING,
  ...NEWS,
  ...PRACTICE,
  ...HELLO,
]

const FOR_THE_NAME = 'Shown on leaderboards and shared content.'
const ON_TEST = { way: 'Managed test account', test: ['Test account'] }
const endsAt = formatDate(new Date(ENDS), {
  dateStyle: 'medium',
  timeStyle: 'short',
})

const SAYS: Record<keyof typeof SECTION, string[]> = {
  'before it knows who is here': ['Checking your sign-in status…', ...HELLO],
  'signed out': [...out('You are signed out.'), ...HELLO],
  'a device with no account': [
    ...out('You are practicing on an anonymous account.'),
    ...LISTING,
    ...HELLO,
  ],
  'an account with a password': card(),
  'an account with Google': card({ way: 'Signed in with Google' }),
  'an account with Apple, at its private address': card({
    way: 'Signed in with Apple',
    address: RELAY,
    under: [
      'Your private Apple address. Keep a note of it: it signs you in with an email code on the web or Android.',
    ],
  }),
  'an account with no name': card({ name: namePill('Signed in') }),
  'a test account': card({
    ...ON_TEST,
    under: [
      `Campaign access expires ${endsAt}. Purchases are disabled for this account.`,
    ],
  }),
  'a test account with no end': card(ON_TEST),
  "a founder's account": card({
    under: [
      'Founder tools',
      'Open the admin console',
      'The Content Studio unlocks with the admin key.',
    ],
  }),
  'the name being changed': card({ name: NAME_FIELD, under: [FOR_THE_NAME] }),
  'the name emptied': card({
    name: NAME_FIELD,
    under: ['A display name cannot be empty.'],
  }),
  'a name with a word that is not allowed': card({
    name: NAME_FIELD,
    under: [FOR_THE_NAME],
    error: ["That name uses a word we don't allow. Try another."],
  }),
  'a name that reached nobody': card({
    name: NAME_FIELD,
    under: [FOR_THE_NAME],
    error: [NO_ANSWER_TEXT],
  }),
  'a name for the account that was here before': card({
    name: NAME_FIELD,
    address: NEXT.email,
    under: [FOR_THE_NAME],
    error: [
      'Your account changed. Check the current profile before saving a name.',
    ],
  }),
  'a listing for a session that was renewed': card({
    error: ['Sign in to change your leaderboard listing.'],
  }),
  // What the server said, as the layer under the screen puts it.
  'a listing that is refused': card({
    error: [
      'ServerAdapter: 403  on http://api.test/api/userProfiles/user-1 — {"error":"Forbidden"}',
    ],
  }),
  'product updates that would not go on': card({
    error: ['Could not turn product updates on'],
  }),
  'product updates that would not go off': card({
    error: ['Could not turn product updates off'],
  }),
}

describe('the account in Settings, word for word', () => {
  it.each(Object.entries(SECTION))('%s', async (state, reach) => {
    await reach(draw)

    expect(said()).toEqual(SAYS[state as keyof typeof SECTION])
  })

  it('a build with no server to ask', () => {
    server.address = null

    draw()

    expect(said()).toEqual([
      'Cloud accounts are not available in this build (no API configured). Your data is stored on this device.',
      ...HELLO,
    ])
  })

  it('the question before a sign-out', async () => {
    await askToSignOut(draw)

    expect(said('confirm-overlay')).toEqual([
      'Sign out?',
      "Your practice stays on this device. While signed out you keep practicing with the device's own history; sign in again any time to see your account's history and sync.",
      'Cancel',
      ' Sign out',
    ])
  })

  it.each([
    ['a new name', 'Display name updated'],
    ['on the public board', 'You’re on the public leaderboard'],
    ['off the public board', 'Removed from the public leaderboard'],
    ['product updates on', 'You’ll hear from us when something big ships'],
    ['product updates off', 'You’re off the product updates list'],
    ['signed out', 'Signed out'],
  ] as const)('the word after it: %s', async (what, line) => {
    await DONE[what](draw)

    expect(await toasts()).toEqual([line])
  })
})
