// ============================================================
// The account's own lines, held to what its calls throw
// ============================================================
//
// The services throw their English, since the pages they are on first are in
// English and load no messages (src/lib/account-error.ts). The messages hold
// the same English, for a translation to be made from. Two copies of a line
// drift apart unless something holds them together, and this does: each call
// is made for real, against a stand-in for fetch, and what it throws or
// raises is the message, to the letter.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { API_UNREACHABLE_MESSAGE } from '@/db/api-fetch'
import { AccountError } from '@/lib/account-error'
import { ACCOUNT_ERRORS } from '@/lib/account-errors.messages'
import type * as Defaults from '@/lib/defaults'
import { NO_ANSWER_TEXT } from '@/lib/no-answer-copy'
import { notifications, setNotifications } from '@/stores/notifications-store'
import { requestLoginCode, verifyLoginCode } from './auth-email-code-service'
import { verifyTwofa } from './auth-mfa-service'
import { deleteAccount, handleAuthErrorResponse, handleCloudSessionRejected, loginWithPassword, requestPasswordReset, resendVerificationEmail, resetPassword, } from './auth-service'
import { revokeSession } from './auth-sessions-service'
import { setNewsletterOptIn } from './newsletter-service'
import { setPracticeMailOptIn } from './practice-mail-service'
import { setAuthToken } from './user-service'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  API_BASE_URL: 'http://api.test',
}))

/** Each call that fails with a line of its own, and that line. */
const CALLS = {
  signInFailed: {
    call: () => loginWithPassword('singer@example.test', 'Password-1'),
    line: () => ACCOUNT_ERRORS.signInFailed({ status: 502 }),
  },
  codeNotSent: {
    call: () => requestLoginCode('singer@example.test'),
    line: () => ACCOUNT_ERRORS.codeNotSent,
  },
  codeNotValid: {
    call: () => verifyLoginCode('ceremony', '123456'),
    line: () => ACCOUNT_ERRORS.codeNotValid,
  },
  codeNotMatched: {
    call: () => verifyTwofa('ceremony', '123456'),
    line: () => ACCOUNT_ERRORS.codeNotMatched,
  },
  resendFailed: {
    call: () => resendVerificationEmail(),
    line: () => ACCOUNT_ERRORS.resendFailed({ status: 502 }),
  },
  resetNotSent: {
    call: () => requestPasswordReset('singer@example.test'),
    line: () => ACCOUNT_ERRORS.resetNotSent({ status: 502 }),
  },
  resetFailed: {
    call: () => resetPassword('token', 'Password-1'),
    line: () => ACCOUNT_ERRORS.resetFailed({ status: 502 }),
  },
  deviceNotSignedOut: {
    call: () => revokeSession('s-2'),
    line: () => ACCOUNT_ERRORS.deviceNotSignedOut,
  },
  newsNotOn: {
    call: () => setNewsletterOptIn(true),
    line: () => ACCOUNT_ERRORS.newsNotOn,
  },
  newsNotOff: {
    call: () => setNewsletterOptIn(false),
    line: () => ACCOUNT_ERRORS.newsNotOff,
  },
  practiceMailsNotOn: {
    call: () => setPracticeMailOptIn({ source: 'settings', words: 'Yes?' }),
    line: () => ACCOUNT_ERRORS.practiceMailsNotOn,
  },
  practiceMailsNotOff: {
    call: () => setPracticeMailOptIn(null),
    line: () => ACCOUNT_ERRORS.practiceMailsNotOff,
  },
  deleteFailed: {
    call: () => deleteAccount(),
    line: () => ACCOUNT_ERRORS.deleteFailed({ status: 502 }),
  },
} as const

const thrownBy = (call: () => Promise<unknown>): Promise<unknown> =>
  call().then(
    () => 'nothing thrown',
    (error: unknown) => error,
  )

const notice = (): string | undefined => notifications().at(-1)?.message

function holdAnAccount(): void {
  const claims = {
    sub: 'user-1',
    provider: 'google',
    exp: Math.floor(Date.now() / 1000) + 3600,
  }
  setAuthToken(`header.${btoa(JSON.stringify(claims))}.signature`)
}

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  setNotifications([])
  vi.stubGlobal(
    'fetch',
    async () => new Response('<!doctype html>', { status: 502 }),
  )
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  holdAnAccount()
})

afterEach(() => {
  setAuthToken(null)
  setNotifications([])
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('a call the account makes', () => {
  it.each(Object.entries(CALLS))(
    'fails with its line: %s',
    async (own, { call, line }) => {
      const error = await thrownBy(call)

      expect(error).toBeInstanceOf(AccountError)
      expect(error).toMatchObject({ own, message: line() })
    },
  )

  it.each([
    ['the confirm email', () => resendVerificationEmail()],
    ['the deletion', () => deleteAccount()],
    ['another device', () => revokeSession('s-2')],
    ['product updates', () => setNewsletterOptIn(true)],
    ['practice mails', () => setPracticeMailOptIn(null)],
  ])('says nobody is signed in, before it is sent: %s', async (_, call) => {
    setAuthToken(null)

    expect(await thrownBy(call)).toMatchObject({
      own: 'notSignedIn',
      message: ACCOUNT_ERRORS.notSignedIn,
    })
  })
})

describe('a line that is raised or drawn by itself', () => {
  it('is the message for an account that is suspended', () => {
    handleAuthErrorResponse(403, '{"code":"account_suspended"}')

    expect(notice()).toBe(ACCOUNT_ERRORS.suspended)
  })

  it('is the message for a session that is over', () => {
    handleCloudSessionRejected()

    expect(notice()).toBe(ACCOUNT_ERRORS.sessionEnded)
  })

  it('is the message for a server that did not answer', () => {
    expect(NO_ANSWER_TEXT).toBe(ACCOUNT_ERRORS.noAnswer)
    expect(API_UNREACHABLE_MESSAGE).toBe(ACCOUNT_ERRORS.unreachable)
  })

  it('is the sentence the website says to a refused name', () => {
    expect(ACCOUNT_ERRORS.nameNotAllowed).toBe(
      "That name uses a word we don't allow. Try another.",
    )
  })
})

describe('the messages', () => {
  it('hold no line that nothing here says', () => {
    const said = [
      ...Object.keys(CALLS),
      'notSignedIn',
      'suspended',
      'sessionEnded',
      'noAnswer',
      'unreachable',
      'nameNotAllowed',
    ]

    expect(Object.keys(ACCOUNT_ERRORS).sort()).toEqual(said.sort())
  })
})
