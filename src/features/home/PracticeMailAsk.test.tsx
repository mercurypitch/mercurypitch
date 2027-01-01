// ============================================================
// PracticeMailAsk tests — ask once on Home for registered accounts
// ============================================================

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthService from '@/db/services/auth-service'
import type * as Defaults from '@/lib/defaults'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  API_BASE_URL: 'http://api.test',
}))

const mocks = vi.hoisted(() => ({
  accountHeld: vi.fn(() => true),
  fetchMe: vi.fn(),
  setPracticeMailOptIn: vi.fn(async () => undefined),
}))

vi.mock('@/db/services/auth-service', async (importOriginal) => {
  const actual = await importOriginal<typeof AuthService>()
  return {
    isRegisteredProvider: actual.isRegisteredProvider,
    accountHeld: () => mocks.accountHeld(),
    fetchMe: () => mocks.fetchMe(),
  }
})

vi.mock('@/db/services/practice-mail-service', () => ({
  setPracticeMailOptIn: mocks.setPracticeMailOptIn,
}))

import { PracticeMailAsk } from './PracticeMailAsk'

function meFor(
  provider: 'password' | 'google' | 'apple' | 'anonymous',
  overrides: Partial<{
    email: string | null
    practiceMailOptIn: boolean
    practiceMailPrompted: boolean
  }> = {},
) {
  return {
    user: {
      id: 'user-1',
      createdAt: '2026-12-01T00:00:00.000Z',
      updatedAt: '2026-12-01T00:00:00.000Z',
      authProvider: provider,
      email: 'singer@example.com',
      emailVerified: true,
      lastLoginAt: '2026-12-27T00:00:00.000Z',
      isTestAccount: false,
      testAccountExpiresAt: null,
      newsletterOptIn: false,
      practiceMailOptIn: false,
      practiceMailPrompted: false,
      ...overrides,
    },
    profile: { displayName: 'Singer' },
  }
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.accountHeld.mockReturnValue(true)
})

afterEach(() => {
  cleanup()
})

describe('PracticeMailAsk', () => {
  it('stays hidden when signed out or already answered', async () => {
    mocks.accountHeld.mockReturnValue(false)
    const first = render(() => <PracticeMailAsk />)
    expect(mocks.fetchMe).not.toHaveBeenCalled()
    expect(screen.queryByTestId('practice-mail-ask')).toBeNull()
    first.unmount()

    mocks.accountHeld.mockReturnValue(true)
    mocks.fetchMe.mockResolvedValue(
      meFor('password', { practiceMailPrompted: true }),
    )
    render(() => <PracticeMailAsk />)
    await vi.waitFor(() => expect(mocks.fetchMe).toHaveBeenCalledTimes(1))
    expect(screen.queryByTestId('practice-mail-ask')).toBeNull()
  })

  it.each(['google', 'apple', 'password'] as const)(
    'shows once for %s accounts that have not been asked yet',
    async (provider) => {
      mocks.fetchMe.mockResolvedValue(meFor(provider))
      render(() => <PracticeMailAsk />)

      const card = await screen.findByTestId('practice-mail-ask')
      expect(card.textContent).toContain(
        'A mail on Mondays with what you practiced?',
      )
      expect(screen.getByTestId('practice-mail-ask-yes').textContent).toBe(
        'Yes, please',
      )
      expect(screen.getByTestId('practice-mail-ask-no').textContent).toBe(
        'No, thanks',
      )
    },
  )

  it('records yes on Yes, please and hides the card', async () => {
    mocks.fetchMe.mockResolvedValue(meFor('google'))
    render(() => <PracticeMailAsk />)

    fireEvent.click(await screen.findByTestId('practice-mail-ask-yes'))

    await vi.waitFor(() =>
      expect(mocks.setPracticeMailOptIn).toHaveBeenCalledWith({
        source: 'home',
        words:
          "A mail on Mondays with what you practiced? Two in your first week, then one a week at most: what you practiced, or that week's challenge. Every mail has a link that stops them.",
      }),
    )
    await vi.waitFor(() =>
      expect(screen.queryByTestId('practice-mail-ask')).toBeNull(),
    )
  })

  it('counts closing the card as no and hides it', async () => {
    mocks.fetchMe.mockResolvedValue(meFor('apple'))
    render(() => <PracticeMailAsk />)

    fireEvent.click(await screen.findByTestId('practice-mail-ask-close'))

    await vi.waitFor(() =>
      expect(mocks.setPracticeMailOptIn).toHaveBeenCalledWith(null),
    )
    await vi.waitFor(() =>
      expect(screen.queryByTestId('practice-mail-ask')).toBeNull(),
    )
  })

  it('keeps the card visible with an error if saving fails', async () => {
    mocks.fetchMe.mockResolvedValue(meFor('password'))
    mocks.setPracticeMailOptIn.mockRejectedValueOnce(
      new Error('Could not turn practice mails off'),
    )
    render(() => <PracticeMailAsk />)

    fireEvent.click(await screen.findByTestId('practice-mail-ask-no'))

    expect(
      (await screen.findByTestId('practice-mail-ask-error')).textContent,
    ).toBe('Could not turn practice mails off')
    expect(screen.getByTestId('practice-mail-ask')).toBeTruthy()
  })
})
