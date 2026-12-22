// ============================================================
// What Resend and the reset page say when they fail, in the
// pseudo-language
// ============================================================
//
// The website is in English and hands these two no other words. The native
// app draws them as well and does (apps/mercurypitch/src/shell/
// server-words.ts), so that is what is done here: the services are the real
// ones, fetch stands in, and no line may be the server's English.
//
// The reset page is turned to the pseudo-language with its line on the
// screen, and so are the three ticks under a new password. Resend's note is
// written once, so it is raised after the turn.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetApiUnreachableNoticeForTests } from '@/db/api-fetch'
import { setAuthToken } from '@/db/services/user-service'
import { ACCOUNT_ERRORS } from '@/lib/account-errors.messages'
import type * as Defaults from '@/lib/defaults'
import { failureWords } from '@/lib/failure-words'
import { setAppLocale } from '@/lib/i18n/locale'
import { resetLocaleForTests, withLocale } from '@/lib/i18n/testing'
import { sayFailures } from '@/lib/no-answer-copy'
import { SERVER_ANSWERS } from '@/lib/server-answers.messages'
import { notifications, setNotifications } from '@/stores/notifications-store'
import { turned } from '@/tests/helpers/language-turned'
import { PasswordRequirements } from './PasswordRequirements'
import { RESET_PASSWORD } from './reset-password.messages'
import { ResetPasswordPage } from './ResetPasswordPage'
import { VerifyEmailBanner } from './VerifyEmailBanner'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  API_BASE_URL: 'http://api.test',
}))

/** A message, in the language the walk turns the app to. */
const inPseudo = (read: () => string): string => withLocale('en-XA', read)

const json = (body: unknown, status: number) => (): Response =>
  Response.json(body, { status })

/** A page where the server's JSON should be. */
const gateway = (): Response =>
  new Response('<!doctype html><title>Gateway</title>', { status: 502 })

/** What each route answers, by its method and path. */
let routes: Record<string, () => Response> = {}
let release: () => void = () => undefined

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  setNotifications([])
  resetApiUnreachableNoticeForTests()
  release = sayFailures(failureWords)
  routes = {
    'GET /api/auth/me': json(
      {
        user: {
          id: 'user-1',
          authProvider: 'password',
          email: 'singer@example.test',
          emailVerified: false,
        },
        profile: null,
      },
      200,
    ),
    'GET /api/auth/reset-password': json({ valid: true }, 200),
  }
  vi.stubGlobal('fetch', async (input: unknown, init?: RequestInit) => {
    const { pathname } = new URL(String(input))
    const answer = routes[`${init?.method ?? 'GET'} ${pathname}`]
    return answer === undefined
      ? Response.json({ error: 'Not found' }, { status: 404 })
      : answer()
  })
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
})

afterEach(() => {
  cleanup()
  release()
  setAuthToken(null)
  setNotifications([])
  resetLocaleForTests()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('Resend on the confirm-your-email nudge, refused', () => {
  async function note(answer: () => Response): Promise<string | undefined> {
    routes['POST /api/auth/resend-verification'] = answer
    const claims = {
      sub: 'user-1',
      provider: 'password',
      exp: Math.floor(Date.now() / 1000) + 3600,
    }
    setAuthToken(`header.${btoa(JSON.stringify(claims))}.signature`)
    render(() => <VerifyEmailBanner />)
    const resend = await screen.findByText('Resend')
    setAppLocale('en-XA')

    fireEvent.click(resend)

    await waitFor(() => {
      expect(notifications()).toHaveLength(1)
    })
    return notifications()[0]?.message
  }

  it.each([
    ['signed_out', 401],
    ['account_missing', 404],
    ['email_missing', 400],
    ['email_unavailable', 501],
  ] as const)("has the app's line for %s", async (code, status) => {
    const error = SERVER_ANSWERS[code]

    await expect(note(json({ error, code }, status))).resolves.toBe(
      inPseudo(() => SERVER_ANSWERS[code]),
    )
  })

  it.each([
    ['a sentence alone', json({ error: 'User not found' }, 502)],
    ['a page', gateway],
  ])(
    'is a line about Resend, from a server that sends %s',
    async (_, answer) => {
      await expect(note(answer)).resolves.toBe(
        inPseudo(() => ACCOUNT_ERRORS.resendFailed({ status: 502 })),
      )
    },
  )
})

describe('the reset page, refused', () => {
  const line = async (): Promise<string | null> =>
    (await screen.findByTestId('reset-error')).textContent

  async function newPassword(
    password: string,
    again = password,
  ): Promise<string | null> {
    render(() => <ResetPasswordPage token="t-1" onClose={vi.fn()} />)
    fireEvent.input(await screen.findByTestId('reset-password-input'), {
      target: { value: password },
    })
    fireEvent.input(screen.getByTestId('reset-confirm-input'), {
      target: { value: again },
    })
    const form = screen.getByTestId('reset-submit').closest('form')
    if (form === null) throw new Error('no form around the button')
    fireEvent.submit(form)
    return line()
  }

  async function newLink(answer: () => Response): Promise<string | null> {
    routes['POST /api/auth/forgot-password'] = answer
    render(() => <ResetPasswordPage token={null} onClose={vi.fn()} />)
    fireEvent.input(screen.getByTestId('reset-email-input'), {
      target: { value: 'singer@example.test' },
    })
    fireEvent.click(screen.getByTestId('reset-request-submit'))
    return line()
  }

  it('says a new password was not kept', async () => {
    routes['POST /api/auth/reset-password'] = gateway
    await expect(newPassword('longer-password-1')).resolves.toBe(
      'Could not reset the password (502)',
    )

    setAppLocale('en-XA')

    await expect(line()).resolves.toBe(
      inPseudo(() => ACCOUNT_ERRORS.resetFailed({ status: 502 })),
    )
  })

  it('still knows a dead link by what the server says', async () => {
    setAppLocale('en-XA')
    routes['POST /api/auth/reset-password'] = json(
      { error: 'This reset link is invalid or has expired' },
      400,
    )
    render(() => <ResetPasswordPage token="t-1" onClose={vi.fn()} />)
    for (const id of ['reset-password-input', 'reset-confirm-input']) {
      fireEvent.input(await screen.findByTestId(id), {
        target: { value: 'longer-password-1' },
      })
    }

    fireEvent.click(screen.getByTestId('reset-submit'))

    expect((await screen.findByTestId('reset-invalid')).textContent).toBe(
      inPseudo(() => RESET_PASSWORD.invalid),
    )
  })

  it.each([
    [
      'the password is not there yet',
      ['short', 'short'],
      () => RESET_PASSWORD.notValid,
    ],
    [
      'the two do not match',
      ['longer-password-1', 'longer-password-2'],
      () => RESET_PASSWORD.noMatch,
    ],
  ] as const)(
    "turns the page's own line as well: %s",
    async (_, [password, again], read) => {
      await expect(newPassword(password, again)).resolves.toBe(read())

      setAppLocale('en-XA')

      await expect(line()).resolves.toBe(inPseudo(read))
    },
  )

  it('says a link was not sent, and asks for a wait', async () => {
    await expect(newLink(gateway)).resolves.toBe(
      'Could not send the reset email (502)',
    )
    setAppLocale('en-XA')
    await expect(line()).resolves.toBe(
      inPseudo(() => ACCOUNT_ERRORS.resetNotSent({ status: 502 })),
    )
    cleanup()

    await expect(
      newLink(
        json(
          {
            error: 'Too many requests. Retry after 300 seconds.',
            code: 'too_many_requests',
            retryAfter: 300,
          },
          429,
        ),
      ),
    ).resolves.toBe(inPseudo(() => SERVER_ANSWERS.too_many_requests(300)))
  })
})

describe('the ticks under a new password', () => {
  it('turn with the app, met or not', () => {
    const { container } = render(() => (
      <PasswordRequirements password="letters" showInvalid />
    ))

    expect(turned(container)).toEqual([3, 3, []])
  })
})
