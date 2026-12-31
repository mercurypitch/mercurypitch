// ============================================================
// The website's sign-in, in the pseudo-language
// ============================================================
//
// Every state sign-in-english.test.tsx holds to its words, opened in English
// and then turned with the screen open: a word written once, as the window or
// the strip was made, would stay in English and show, and so would one that
// never came through the language layer. An error's line is on the screen as
// the language turns, so it has to follow.
//
// The website hands a failed call no words in another language yet. Whoever
// brings it one will do it as here (src/lib/failure-words.ts), and until then
// this shows that the screens are ready for it.
//
// The walk is held to every message of the seven modules it reads.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { noting } = vi.hoisted(() => ({
  /** A messages module whose copy notes what it is asked for. */
  noting:
    (name: string, id: string) =>
    async (importOriginal: <T>() => Promise<T>): Promise<object> => {
      const { noteAsked } = await import('@/tests/helpers/messages-asked')
      const module = await importOriginal<Record<string, object>>()
      return { [name]: noteAsked(id, module[name] ?? {}) }
    },
}))

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  API_BASE_URL: 'http://api.test',
}))
vi.mock('@/components/LegalLinks', () => ({ SignUpLegalLine: () => null }))
// Signing out loads these two behind the page, and a file whose last test signs
// out could end while they are still on their way. Each has tests of its own.
vi.mock('@/db/services/grant-flush', () => ({
  flushGrants: vi.fn(),
  discardPendingGrants: vi.fn(),
}))
vi.mock('@/features/challenges/weekly-service', () => ({
  setAdminKey: vi.fn(),
}))
vi.mock('./auth-modal.messages', noting('AUTH_MODAL', 'i18n:auth-modal'))
vi.mock(
  './phone-sign-in.messages',
  noting('PHONE_SIGN_IN', 'i18n:phone-sign-in'),
)
vi.mock(
  './returning-sign-in.messages',
  noting('RETURNING_SIGN_IN', 'i18n:returning-sign-in'),
)
vi.mock(
  './header-account.messages',
  noting('HEADER_ACCOUNT', 'i18n:header-account'),
)
vi.mock(
  './email-confirmation.messages',
  noting('EMAIL_CONFIRMATION', 'i18n:email-confirmation'),
)
vi.mock('@/lib/webauthn.messages', noting('WEBAUTHN', 'i18n:webauthn'))
vi.mock(
  '@/lib/google-sign-in.messages',
  noting('GOOGLE_SIGN_IN', 'i18n:google-sign-in'),
)

import { failureWords } from '@/lib/failure-words'
import { setAppLocale } from '@/lib/i18n/locale'
import { withLocale } from '@/lib/i18n/testing'
import { sayFailures } from '@/lib/no-answer-copy'
import { createCredential, describeWebAuthnError } from '@/lib/webauthn'
import { notifications } from '@/stores/notifications-store'
import { turned } from '@/tests/helpers/language-turned'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import { ADDRESS, askToSignOut, cameInBy, closeSignInPage, landIn, openSignInPage, PILL, pillUp, pressResend, pressStrip, signOutForGood, stripUp, WAYS_BACK, WINDOW, } from '@/tests/helpers/sign-in-states'
import { AUTH_MODAL } from './auth-modal.messages'
import { AuthModal } from './AuthModal'
import { EmailVerificationRow } from './EmailVerificationRow'
import { HEADER_ACCOUNT } from './header-account.messages'
import { HeaderAccount } from './HeaderAccount'
import { ReturningSignIn } from './ReturningSignIn'

let release: () => void = () => undefined
beforeEach(() => {
  openSignInPage()
  release = sayFailures(failureWords)
})
afterEach(() => {
  cleanup()
  release()
  closeSignInPage()
})

/** Written alike in every language: what was typed, and two codes. */
const GIVEN = [ADDRESS, 'Alex', window.location.host, 'ABCD 2345', '123456']

/** The language turned over it: the lines still in plain letters, and how many
 *  came or went with it. */
function leftBehind(root: Element): { plain: string[]; lines: number } {
  const [before, after, plain] = turned(root, GIVEN)
  return { plain, lines: after - before }
}
const NOTHING = { plain: [], lines: 0 }

const inPseudo = (read: () => string): string => withLocale('en-XA', read)
const toasts = (): string[] => notifications().map(({ message }) => message)

describe('the sign-in window, turned', () => {
  it.each(Object.entries(WINDOW))('%s', async (_, reach) => {
    render(() => <AuthModal />)

    await reach()

    expect(leftBehind(screen.getByTestId('auth-modal-overlay'))).toEqual(
      NOTHING,
    )
  })

  it.each([
    ['sign in', (): string => inPseudo(() => AUTH_MODAL.signedIn)],
    // Its dash keeps this one out of the messages, so it stays in English.
    ['sign up', (): string => 'Account created — progress is now synced'],
  ] as const)('the word after a %s', async (how, line) => {
    render(() => <AuthModal />)
    setAppLocale('en-XA')

    await landIn(how)

    expect(toasts()).toEqual([line()])
  })
})

describe('the pill in the header, turned', () => {
  it.each(Object.entries(PILL))('%s', async (who, before) => {
    before()

    const { container } = render(() => <HeaderAccount />)
    await pillUp(who as keyof typeof PILL)

    expect(leftBehind(container)).toEqual(NOTHING)
  })

  it('the question before a sign-out, and the word after it', async () => {
    PILL['signed in']()
    render(() => <HeaderAccount />)

    await askToSignOut()
    expect(leftBehind(screen.getByTestId('confirm-overlay'))).toEqual(NOTHING)

    await signOutForGood()
    expect(toasts()).toEqual([inPseudo(() => HEADER_ACCOUNT.signedOut)])
  })
})

describe('the strip over Home, turned', () => {
  it.each(WAYS_BACK)('the way back in: %s', async (method) => {
    cameInBy(method)

    render(() => <ReturningSignIn />)
    await stripUp()

    expect(leftBehind(screen.getByTestId('returning-signin'))).toEqual(NOTHING)
  })

  it.each([
    ['google', 'fails'],
    ['google', 'takes its time'],
    ['passkey', 'fails'],
  ] as const)('its button, by %s, when it %s', async (method, how) => {
    cameInBy(method)
    render(() => <ReturningSignIn />)
    await stripUp()

    await pressStrip(how)

    expect(leftBehind(screen.getByTestId('returning-signin'))).toEqual(NOTHING)
  })
})

describe('the row that sends the confirmation again, turned', () => {
  it.each(['fails', 'takes its time', 'goes'] as const)(
    'when it %s',
    async (how) => {
      render(() => <EmailVerificationRow email={ADDRESS} />)

      await pressResend(how)

      expect(
        leftBehind(screen.getByTestId('account-email-verification')),
      ).toEqual(NOTHING)
    },
  )
})

describe('a passkey that did not work, in the pseudo-language', () => {
  beforeEach(() => setAppLocale('en-XA'))

  it('has a line for each way it can fail, and none of them is plain', async () => {
    vi.mocked(navigator.credentials.create).mockResolvedValue(null)
    const user = { id: 'AAAA', name: ADDRESS, displayName: 'Alex' }
    const none = await createCredential({ challenge: 'AAAA', user }).catch(
      (error: unknown) => error,
    )
    const lines = [
      ...['NotAllowedError', 'InvalidStateError', 'SecurityError'].map(
        (name) => new DOMException('refused', name),
      ),
      none,
      new Error('Passkeys are not set up here'),
      new TypeError('Failed to fetch'),
      'nothing anybody threw',
    ].map(describeWebAuthnError)

    expect(lines.filter((line) => line === '' || holdsPlain(line))).toEqual([])
  })
})

describe('the walk', () => {
  it.each([
    'i18n:auth-modal',
    'i18n:phone-sign-in',
    'i18n:returning-sign-in',
    'i18n:header-account',
    'i18n:email-confirmation',
    'i18n:webauthn',
    'i18n:google-sign-in',
  ])('asked for every message of %s', (id) => {
    expect(neverAsked(id)).toEqual([])
  })
})
