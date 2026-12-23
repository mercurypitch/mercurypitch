// ============================================================
// What Resend and the reset page say when they fail, in English
// ============================================================
//
// Word for word, with the real services behind both and a stand-in for
// fetch: the nudge's note when its Resend is refused, and the reset page's
// line when a new password, or the link to choose one, does not go through.
// Each refusal the server words is answered with its sentence alone, as
// today's server does, and with a code beside it, as the next one will.
//
// Written before this English moved into messages, and left as it was by
// the move. The password's three ticks are held here too.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetApiUnreachableNoticeForTests } from '@/db/api-fetch'
import { setAuthToken } from '@/db/services/user-service'
import type * as Defaults from '@/lib/defaults'
import { notifications, setNotifications } from '@/stores/notifications-store'
import { ResetPasswordPage } from './ResetPasswordPage'
import { VerifyEmailBanner } from './VerifyEmailBanner'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  API_BASE_URL: 'http://api.test',
}))

const json = (body: unknown, status: number) => (): Response =>
  Response.json(body, { status })

/** A page where the server's JSON should be. */
const gateway = (): Response =>
  new Response('<!doctype html><title>Gateway</title>', { status: 502 })

/** What each route answers, by its method and path. */
let routes: Record<string, () => Response | Promise<Response>> = {}

function holdAnAccount(): void {
  const claims = {
    sub: 'user-1',
    provider: 'password',
    exp: Math.floor(Date.now() / 1000) + 3600,
  }
  setAuthToken(`header.${btoa(JSON.stringify(claims))}.signature`)
}

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  setNotifications([])
  resetApiUnreachableNoticeForTests()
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
  setAuthToken(null)
  setNotifications([])
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('Resend on the confirm-your-email nudge, refused', () => {
  /** The notes Resend leaves, once there are as many as `count`. */
  async function notes(
    answer: () => Response,
    count = 1,
  ): Promise<[string, string][]> {
    routes['POST /api/auth/resend-verification'] = answer
    holdAnAccount()
    render(() => <VerifyEmailBanner />)
    fireEvent.click(await screen.findByText('Resend'))
    await waitFor(() => {
      expect(notifications()).toHaveLength(count)
    })
    return notifications().map(({ message, type }) => [message, type])
  }

  it.each([
    [{ error: 'Unauthorized' }, 401, { code: 'signed_out' }],
    [{ error: 'User not found' }, 404, { code: 'account_missing' }],
    [{ error: 'No email on this account' }, 400, { code: 'email_missing' }],
    [
      { error: 'Email sending is not configured' },
      501,
      { code: 'email_unavailable' },
    ],
    [
      { error: 'Too many requests. Retry after 3000 seconds.' },
      429,
      { code: 'too_many_requests', retryAfter: 3000 },
    ],
  ])("notes the server's sentence, %o", async (said, status, nextTo) => {
    await expect(notes(json(said, status))).resolves.toEqual([
      [said.error, 'error'],
    ])
    cleanup()
    setNotifications([])

    await expect(notes(json({ ...said, ...nextTo }, status))).resolves.toEqual([
      [said.error, 'error'],
    ])
  })

  it('notes a suspended account twice: the refusal, and what to do', async () => {
    await expect(
      notes(
        json(
          { error: 'This account is suspended.', code: 'account_suspended' },
          403,
        ),
        2,
      ),
    ).resolves.toEqual([
      [
        'This account is suspended. Contact support if you believe this is a mistake.',
        'error',
      ],
      ['This account is suspended.', 'error'],
    ])
  })

  it("notes its own line for an answer that is not the server's own", async () => {
    await expect(notes(gateway)).resolves.toEqual([
      ['Resend failed (502)', 'error'],
    ])
  })

  it('notes that nobody is signed in once the session is gone', async () => {
    holdAnAccount()
    render(() => <VerifyEmailBanner />)
    const resend = await screen.findByText('Resend')
    localStorage.clear()

    fireEvent.click(resend)

    await waitFor(() => {
      expect(notifications().map(({ message }) => message)).toEqual([
        'Not signed in',
      ])
    })
  })
})

describe('the reset page, refused', () => {
  async function newPassword(answer: () => Response): Promise<string | null> {
    routes['POST /api/auth/reset-password'] = answer
    render(() => <ResetPasswordPage token="t-1" onClose={vi.fn()} />)
    for (const id of ['reset-password-input', 'reset-confirm-input']) {
      fireEvent.input(await screen.findByTestId(id), {
        target: { value: 'longer-password-1' },
      })
    }
    fireEvent.click(screen.getByTestId('reset-submit'))
    return (await screen.findByTestId('reset-error')).textContent
  }

  async function newLink(answer: () => Response): Promise<string | null> {
    routes['POST /api/auth/forgot-password'] = answer
    render(() => <ResetPasswordPage token={null} onClose={vi.fn()} />)
    fireEvent.input(screen.getByTestId('reset-email-input'), {
      target: { value: 'singer@example.test' },
    })
    fireEvent.click(screen.getByTestId('reset-request-submit'))
    return (await screen.findByTestId('reset-error')).textContent
  }

  const waitALittle = json(
    { error: 'Too many requests. Retry after 281 seconds.' },
    429,
  )

  it('says why a new password was not set', async () => {
    await expect(newPassword(gateway)).resolves.toBe(
      'Could not reset the password (502)',
    )
    cleanup()

    await expect(newPassword(waitALittle)).resolves.toBe(
      'Too many requests. Retry after 281 seconds.',
    )
  })

  it('says why no link was sent', async () => {
    await expect(newLink(gateway)).resolves.toBe(
      'Could not send the reset email (502)',
    )
    cleanup()

    await expect(newLink(waitALittle)).resolves.toBe(
      'Too many requests. Retry after 281 seconds.',
    )
  })

  it('ticks off what a password needs, in three short lines', async () => {
    render(() => <ResetPasswordPage token="t-1" onClose={vi.fn()} />)
    await screen.findByTestId('reset-password-input')

    expect(
      [...document.querySelectorAll('li')].map((line) => line.textContent),
    ).toEqual(['8+ characters', 'a letter', 'a number'])
  })
})
