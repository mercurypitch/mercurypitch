// ============================================================
// The account in Settings, in the pseudo-language
// ============================================================
//
// Every state account-section-english.test.tsx holds to its words, opened in
// English and then turned with the screen open: a word read once, as the
// section was made, would stay in English and show. A failure's line is on the
// screen as the language turns, so it has to follow, and what the server said
// in English may not be drawn.
//
// The parts that stand inside the section have walks of their own
// (account-parts-pseudo.test.tsx, voice-section-pseudo.test.tsx).

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Defaults from '@/lib/defaults'
import { failureWords } from '@/lib/failure-words'
import { formatDate } from '@/lib/i18n/format'
import { setAppLocale } from '@/lib/i18n/locale'
import { sayFailures } from '@/lib/no-answer-copy'
import { ADDRESS, closeAccountPage, openAccountPage, toasts, } from '@/tests/helpers/account-server'
import { askToSignOut, DONE, ENDS, NEXT, RELAY, SECTION, } from '@/tests/helpers/account-states'
import { inPseudo, leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { ACCOUNT_SECTION } from './account-section.messages'
import { AccountSection } from './AccountSection'
import { HEADER_ACCOUNT } from './header-account.messages'

const server = vi.hoisted(() => ({
  address: 'http://api.test' as string | null,
}))

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  get API_BASE_URL() {
    return server.address
  },
}))
vi.mock('./account-section.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:account-section',
    'ACCOUNT_SECTION',
    original,
  ),
)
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

let release: () => void = () => undefined
beforeEach(() => {
  openAccountPage()
  release = sayFailures(failureWords)
})
afterEach(() => {
  cleanup()
  release()
  closeAccountPage()
  server.address = 'http://api.test'
})

const draw = (): void => {
  render(() => <AccountSection />)
}

/** Written alike in every language: names, addresses and a day. */
const GIVEN = [
  ADDRESS,
  RELAY,
  NEXT.email,
  NEXT.name,
  'Alex',
  formatDate(new Date(ENDS), { dateStyle: 'medium', timeStyle: 'short' }),
]

describe('the account in Settings, turned', () => {
  it.each(Object.entries(SECTION))('%s', async (_, reach) => {
    await reach(draw)

    expect(leftBehind(screen.getByTestId('account-section'), GIVEN)).toEqual(
      NOTHING,
    )
  })

  it('a build with no server to ask', () => {
    server.address = null

    draw()

    expect(leftBehind(screen.getByTestId('account-section'), GIVEN)).toEqual(
      NOTHING,
    )
  })

  it('the question before a sign-out', async () => {
    await askToSignOut(draw)

    expect(leftBehind(screen.getByTestId('confirm-overlay'), GIVEN)).toEqual(
      NOTHING,
    )
  })

  it.each([
    ['a new name', () => ACCOUNT_SECTION.nameSaved],
    ['on the public board', () => ACCOUNT_SECTION.boardOn],
    ['off the public board', () => ACCOUNT_SECTION.boardOff],
    ['product updates on', () => ACCOUNT_SECTION.newsOn],
    ['product updates off', () => ACCOUNT_SECTION.newsOff],
    ['signed out', () => HEADER_ACCOUNT.signedOut],
  ] as const)('the word after it: %s', async (what, message) => {
    setAppLocale('en-XA')

    await DONE[what](draw)

    expect(await toasts()).toEqual([inPseudo(message)])
  })
})

describe('the walk', () => {
  it('asked for every message but the title over the blocked singers', () => {
    // Drawn by the list itself (account-parts-pseudo.test.tsx).
    expect(neverAsked('i18n:account-section')).toEqual(['blockedSingers'])
  })
})
