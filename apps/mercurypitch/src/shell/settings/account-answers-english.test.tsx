// ============================================================
// What the account's screens say when a request fails, in English
// ============================================================
//
// Word for word, at the screen: each sentence the server refuses a phone
// with, the line a screen says itself when the server's answer is no JSON of
// ours, and the one for a server that never answered. The services are the
// real ones, so this holds the whole way from the answer to the words.
//
// Every refusal is answered twice. The server that is out there sends a
// sentence alone; the one after it sends a code beside the sentence, and a
// wait's seconds as a number. A phone meets both, in either order of the two
// being released, and in English a singer reads the same words from each.
//
// Written before this English moved into messages, and left as it was by
// the move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetApiUnreachableNoticeForTests } from '@/db/api-fetch'
import { setAuthToken } from '@/db/services/user-service'
import type * as Defaults from '@/lib/defaults'
import { setNotifications } from '@/stores/notifications-store'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import type { Answer, Place, PlaceName } from './account-places.fixture'
import { holdAnAccount, json, PLACES, serverSays, standInForTheServer, theAccountAsItStands, webPage, } from './account-places.fixture'
import { resetAccountState } from './account-state'
import { resetSettingsAlert } from './settings-alert'
import { resetSignIn } from './sign-in-state'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  API_BASE_URL: 'http://api.test',
}))

interface Refusal {
  /** What the server says, and what the singer reads. */
  error: string
  status: number
  /** What the next server says beside it. */
  code: string
  retryAfter?: number
  /** A field the answer has today, beside a code of its own. */
  today?: Record<string, string>
}

const SUSPENDED: Refusal = {
  error: 'This account is suspended.',
  status: 403,
  code: 'account_suspended',
  today: { code: 'account_suspended' },
}

const TESTING_ENDED: Refusal[] = ['expired', 'revoked'].map((reason) => ({
  error: `Testing account ${reason}`,
  status: 403,
  code: 'test_account_inactive',
  today: { code: 'test_account_inactive', reason },
}))

const CAPTCHA: Refusal = {
  error: 'CAPTCHA verification failed. Please try again.',
  status: 400,
  code: 'captcha_failed',
}

const SIGNED_OUT: Refusal = {
  error: 'Unauthorized',
  status: 401,
  code: 'signed_out',
}

const tooOften = (seconds: number): Refusal => ({
  error: `Too many requests. Retry after ${seconds} seconds.`,
  status: 429,
  code: 'too_many_requests',
  retryAfter: seconds,
})

/** Each sentence a phone can be refused with, at the screen it is drawn on. */
const REFUSED: Partial<Record<PlaceName, Refusal[]>> = {
  'a sign-in code asked for': [
    { error: 'Valid email required', status: 400, code: 'email_invalid' },
    { error: 'Email address is reserved', status: 400, code: 'email_reserved' },
    CAPTCHA,
    tooOften(477),
  ],
  'a sign-in code typed in': [
    {
      error: 'That code is not valid or has expired',
      status: 401,
      code: 'email_code_invalid',
    },
    tooOften(899),
    SUSPENDED,
    ...TESTING_ENDED,
  ],
  'a password typed in': [
    {
      error: 'Invalid email or password',
      status: 401,
      code: 'credentials_invalid',
    },
    CAPTCHA,
    tooOften(200),
    SUSPENDED,
    ...TESTING_ENDED,
  ],
  'a second factor typed in': [
    {
      error: 'That code did not match \u2014 check the app and try again',
      status: 401,
      code: 'two_factor_code_invalid',
    },
    {
      error: 'That sign-in expired \u2014 enter your password again',
      status: 401,
      code: 'two_factor_expired',
    },
    {
      error: 'Two-factor authentication is unavailable in this environment',
      status: 503,
      code: 'two_factor_unavailable',
    },
    {
      error: 'Too many attempts. Try again in 700 seconds.',
      status: 429,
      code: 'too_many_attempts',
      retryAfter: 700,
    },
    SIGNED_OUT,
    SUSPENDED,
  ],
  'the account deleted': [
    {
      error:
        'Your refund for a cancelled credit pack is still in progress. You can delete your account once it has gone through.',
      status: 409,
      code: 'deletion_held_for_refund',
    },
    {
      error:
        "The confirmation email for your cancelled credit pack hasn't gone out yet. You can delete your account once it has.",
      status: 409,
      code: 'deletion_held_for_mail',
    },
    {
      error: 'Account deletion temporarily unavailable',
      status: 503,
      code: 'deletion_unavailable',
    },
    tooOften(584),
    SIGNED_OUT,
    SUSPENDED,
  ],
}

/** A refusal as today's server writes it, and as the next one will. */
function bothServers({ error, status, code, retryAfter, today }: Refusal) {
  return {
    'the server of today': json({ error, ...today }, status),
    'the server after it': json(
      {
        error,
        ...today,
        code,
        ...(retryAfter === undefined ? {} : { retryAfter }),
      },
      status,
    ),
  }
}

const NO_ANSWER =
  "Couldn't reach Mercury Pitch's servers. Check your connection and try again."

let view: RenderedShell | null = null

/** Open the place's screen, with a server that will answer it so. */
function open(place: PlaceName, answer: Answer): Place {
  const it = PLACES[place]
  theAccountAsItStands(place)
  serverSays(it.route, answer)
  view = renderShell(it.screen)
  return it
}

/** What the singer reads at `place` once the server answers with `answer`. */
async function reads(place: PlaceName, answer: Answer): Promise<string> {
  const { ask, line } = open(place, answer)
  await ask()
  return vi.waitFor(() => {
    const text = line()
    if (text === null) throw new Error(`nothing said about ${place}`)
    return text
  })
}

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  standInForTheServer()
  resetApiUnreachableNoticeForTests()
  setNotifications([])
  resetAccountState()
  resetSettingsAlert()
  resetSignIn()
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
})

afterEach(() => {
  view?.unmount()
  view = null
  resetSignIn()
  resetSettingsAlert()
  setAuthToken(null)
  setNotifications([])
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

for (const [place, refusals] of Object.entries(REFUSED)) {
  describe(`${place}, refused`, () => {
    for (const refusal of refusals) {
      it.each(Object.entries(bothServers(refusal)))(
        `says "${refusal.error}", from %s`,
        async (_server, answer) => {
          if (place === 'the account deleted') holdAnAccount()

          await expect(reads(place as PlaceName, answer)).resolves.toBe(
            refusal.error,
          )
        },
      )
    }
  })
}

describe("an answer that is not the server's own", () => {
  it.each<[PlaceName, string]>([
    ['a sign-in code asked for', 'Could not send a code'],
    ['a sign-in code typed in', 'That code is not valid'],
    ['a password typed in', 'Sign-in failed (502)'],
    ['a second factor typed in', 'That code did not match'],
    ['the account deleted', 'Could not delete account (502)'],
  ])('is said by the screen itself: %s', async (place, english) => {
    if (place === 'the account deleted') holdAnAccount()

    await expect(reads(place, webPage(502))).resolves.toBe(english)
  })

  it('is said word for word when the server has only a sentence', async () => {
    holdAnAccount()

    await expect(
      reads(
        'the account deleted',
        json({ error: 'Internal server error' }, 500),
      ),
    ).resolves.toBe('Internal server error')
  })
})

describe('a change the account refuses', () => {
  const answers: Array<[string, Answer]> = [
    ['a sentence', json({ error: 'Unauthorized' }, 401)],
    [
      'a sentence and a code',
      json({ error: 'Unauthorized', code: 'signed_out' }, 401),
    ],
    ['a page', webPage(502)],
  ]

  for (const [place, english] of [
    ['another device signed out', 'Could not sign that device out'],
    ['product updates turned on', 'Could not turn product updates on'],
    ['product updates turned off', 'Could not turn product updates off'],
  ] as const) {
    it.each(answers)(`says "${english}", from %s`, async (_from, answer) => {
      holdAnAccount()

      await expect(reads(place, answer)).resolves.toBe(english)
    })
  }
})

describe('a name the word filter refuses', () => {
  it("shows the request's own line", async () => {
    holdAnAccount()

    await expect(
      reads(
        'a new name saved',
        json({ error: 'displayName uses a word that is not allowed' }, 400),
      ),
    ).resolves.toBe(
      'ServerAdapter: 400  on http://api.test/api/userProfiles/user-1 \u2014 {"error":"displayName uses a word that is not allowed"}',
    )
  })
})

describe('a server that does not answer', () => {
  it.each<PlaceName>([
    'a sign-in code asked for',
    'a sign-in code typed in',
    'a password typed in',
    'a second factor typed in',
    'the account deleted',
    'another device signed out',
    'a new name saved',
    'product updates turned on',
  ])('says so once its time is up: %s', async (place) => {
    holdAnAccount()
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const { ask, line } = open(
      place,
      // Never answered, and given up on as fetch gives up on it.
      (signal) =>
        new Promise<never>((_resolve, reject) => {
          signal?.addEventListener('abort', () => {
            reject(new DOMException('aborted', 'AbortError'))
          })
        }),
    )

    const asked = ask()

    // A look at each second of the wait: a notice is gone after a few.
    await vi.waitFor(
      async () => {
        await vi.advanceTimersByTimeAsync(1000)
        expect(line()).toBe(NO_ANSWER)
      },
      { interval: 1, timeout: 4000 },
    )
    await asked
  })

  it.each<[PlaceName]>([
    ['the account deleted'],
    ['another device signed out'],
    ['product updates turned on'],
  ])("says the browser's own words for no network: %s", async (place) => {
    holdAnAccount()

    await expect(
      reads(place, () => Promise.reject(new TypeError('Failed to fetch'))),
    ).resolves.toBe('Failed to fetch')
  })
})

describe('a session that went meanwhile', () => {
  it('says the account is not signed in when it is deleted', async () => {
    await expect(reads('the account deleted', webPage(502))).resolves.toBe(
      'Not signed in',
    )
  })

  it.each<PlaceName>([
    'another device signed out',
    'product updates turned on',
  ])('says the same of a change: %s', async (place) => {
    holdAnAccount()
    const { ask, line } = open(place, webPage(502))
    // Everything on the screen is there; the token goes under it.
    await vi.waitFor(() => {
      expect(
        document.querySelector(
          '[data-device="s-2"], [data-testid="account-news"]',
        ),
      ).not.toBeNull()
    })
    localStorage.clear()

    await ask()

    await vi.waitFor(() => {
      expect(line()).toBe('Not signed in')
    })
  })
})
