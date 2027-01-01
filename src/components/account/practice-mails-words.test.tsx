// ============================================================
// The practice mails' words: on the sign-up row, in Settings and on Home
// ============================================================
//
// A yes is kept with the words it was given to, so the words sent have to be
// the ones on the screen, in the language of the screen. And none of them may
// stand outside the message files: in the pseudo-language no plain English is
// left.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthService from '@/db/services/auth-service'
import type { RegisterExtras } from '@/db/services/signup-context'
import { AccountError } from '@/lib/account-error'
import { ACCOUNT_ERRORS } from '@/lib/account-errors.messages'
import type * as Defaults from '@/lib/defaults'
import { failureWords } from '@/lib/failure-words'
import { loadLocale } from '@/lib/i18n/copy'
import type { Locale } from '@/lib/i18n/locale'
import { setAppLocale } from '@/lib/i18n/locale'
import { resetLocaleForTests, untranslatedText } from '@/lib/i18n/testing'
import { sayFailures } from '@/lib/no-answer-copy'

const mocks = vi.hoisted(() => ({
  register: vi.fn(async (..._args: unknown[]) => ({ userId: 'u1' })),
  setPracticeMailOptIn: vi.fn(async (_yes: unknown) => undefined),
  fetchMe: vi.fn(),
}))

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  API_BASE_URL: 'http://api.test',
}))
vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<typeof AuthService>()),
  accountHeld: () => true,
  fetchMe: mocks.fetchMe,
  registerWithPassword: mocks.register,
}))
vi.mock('@/db/services/practice-mail-service', () => ({
  setPracticeMailOptIn: mocks.setPracticeMailOptIn,
}))

const { AuthModal } = await import('./AuthModal')
const { PracticeMailRow } = await import('./PracticeMailRow')
const { PracticeMailAsk } = await import('@/features/home/PracticeMailAsk')
const { closeAuthModal, openAuthModal } = await import('@/stores/ui-store')

const SURFACES = {
  async signup() {
    openAuthModal('register')
    render(() => <AuthModal />)
    return screen.findByTestId('register-mail-row')
  },
  async settings() {
    render(() => (
      <div data-testid="row">
        <PracticeMailRow on={false} refresh={() => Promise.resolve()} />
      </div>
    ))
    return screen.findByTestId('row')
  },
  async home() {
    render(() => <PracticeMailAsk />)
    return screen.findByTestId('practice-mail-ask')
  },
} as const

/** Say yes on a surface, and take the words that were sent with it. */
const YES = {
  async signup() {
    fireEvent.click(screen.getByTestId('register-practice-mail-optin'))
    fireEvent.input(screen.getByTestId('auth-email'), {
      target: { value: 'singer@example.com' },
    })
    fireEvent.input(screen.getByTestId('auth-password'), {
      target: { value: 'Practice123pass' },
    })
    fireEvent.click(screen.getByTestId('auth-submit'))
    await vi.waitFor(() => expect(mocks.register).toHaveBeenCalled())
    const extras = mocks.register.mock.calls[0]?.[4] as RegisterExtras
    expect(extras.practiceMailOptIn).toBe(true)
    return extras.practiceMailWords
  },
  async settings() {
    fireEvent.click(screen.getByTestId('practice-mail-optin'))
    return sentWords()
  },
  async home() {
    fireEvent.click(screen.getByTestId('practice-mail-ask-yes'))
    return sentWords()
  },
} as const

async function sentWords(): Promise<unknown> {
  await vi.waitFor(() => expect(mocks.setPracticeMailOptIn).toHaveBeenCalled())
  const yes = mocks.setPracticeMailOptIn.mock.calls[0]?.[0] as {
    words?: unknown
  }
  return yes.words
}

async function show(locale: Locale): Promise<void> {
  await loadLocale(locale)
  setAppLocale(locale)
}

const letters = (text: unknown): string =>
  String(text).replace(/[^\p{L}\p{N}]+/gu, '')

beforeEach(() => {
  localStorage.clear()
  vi.clearAllMocks()
  mocks.fetchMe.mockResolvedValue({
    user: {
      id: 'user-1',
      authProvider: 'google',
      email: 'singer@example.com',
      practiceMailOptIn: false,
      practiceMailPrompted: false,
    },
    profile: null,
  })
})

afterEach(() => {
  closeAuthModal()
  cleanup()
  resetLocaleForTests()
})

const names = Object.keys(SURFACES) as Array<keyof typeof SURFACES>

describe.each(names)('the practice mails at %s', (name) => {
  it.each(['en', 'de', 'hr', 'en-XA'] as const)(
    'send the words of the screen with a yes, in %s',
    async (locale) => {
      await show(locale)
      const shown = letters((await SURFACES[name]()).textContent)
      const sent = letters(await YES[name]())

      expect(sent.length).toBeGreaterThan(10)
      expect(shown).toContain(sent)
    },
  )

  it('leave no plain English in the pseudo-language', async () => {
    await show('en-XA')
    expect(untranslatedText(await SURFACES[name]())).toEqual([])
  })
})

describe('a change that did not go through', () => {
  let release = (): void => undefined

  // As a page in another language does (service-words.ts).
  beforeEach(() => {
    release = sayFailures(failureWords)
  })

  afterEach(() => release())

  it.each([
    [true, 'practiceMailsNotOff'],
    [false, 'practiceMailsNotOn'],
  ] as const)(
    'says so in the language of the page, from %s',
    async (on, own) => {
      await show('en-XA')
      mocks.setPracticeMailOptIn.mockRejectedValueOnce(
        new AccountError('English', { own }),
      )
      render(() => (
        <PracticeMailRow on={on} refresh={() => Promise.resolve()} />
      ))
      fireEvent.click(screen.getByTestId('practice-mail-optin'))

      const line = await screen.findByTestId('practice-mail-error')
      expect(line.textContent).toBe(ACCOUNT_ERRORS[own])
      expect(untranslatedText(line)).toEqual([])
    },
  )
})
