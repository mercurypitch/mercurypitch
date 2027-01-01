// ============================================================
// What the account's screens say when a request fails, in the
// pseudo-language
// ============================================================
//
// The screens and the services are the real ones and only fetch stands in,
// as in the English walk (account-answers-english.test.tsx). Each failure is
// met in English, and the app is turned to the pseudo-language with the line
// on the screen: it is then the app's own line for the server's reason, or
// for the call where the server gave none, and never the server's English.
// A notice is written once, so it is raised after the turn.
//
// The app and its server are released apart, so both are met: the one that
// says a code beside its sentence, and the one that is out there, which says
// the sentence alone.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchWithDeadline, resetApiUnreachableNoticeForTests, } from '@/db/api-fetch'
import { handleCloudSessionRejected } from '@/db/services/auth-service'
import { setAuthToken } from '@/db/services/user-service'
import { ACCOUNT_ERRORS } from '@/lib/account-errors.messages'
import type * as Defaults from '@/lib/defaults'
import { setAppLocale } from '@/lib/i18n/locale'
import { resetLocaleForTests, withLocale } from '@/lib/i18n/testing'
import { SERVER_ANSWERS } from '@/lib/server-answers.messages'
import { notifications, setNotifications } from '@/stores/notifications-store'
import { neverAsked } from '@/tests/helpers/messages-asked'
import type { AnswerCode } from '../../../../../workers/db-worker/src/answer-codes'
import { ANSWERS, WAITS, } from '../../../../../workers/db-worker/src/answer-codes'
import { markWelcomeSeen, resetWelcome } from '../../alley/alley-welcome'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { installServerWords } from '../server-words'
import { ACCOUNT } from './account.messages'
import type { Answer, Place, PlaceName } from './account-places.fixture'
import { holdAnAccount, json, PLACES, serverSays, standInForTheServer, theAccountAsItStands, webPage, } from './account-places.fixture'
import { resetAccountState } from './account-state'
import { resetSettingsAlert } from './settings-alert'
import { resetSignIn } from './sign-in-state'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  API_BASE_URL: 'http://api.test',
}))

vi.mock('@/lib/server-answers.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const module = await importOriginal<{ SERVER_ANSWERS: object }>()
  return {
    SERVER_ANSWERS: noteAsked('i18n:server-answers', module.SERVER_ANSWERS),
  }
})

vi.mock('@/lib/account-errors.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const module = await importOriginal<{ ACCOUNT_ERRORS: object }>()
  return {
    ACCOUNT_ERRORS: noteAsked('i18n:account-errors', module.ACCOUNT_ERRORS),
  }
})

/** A message, in the language the walk turns the app to. */
const inPseudo = (read: () => string): string => withLocale('en-XA', read)

/** The server's answer for a reason of its table, with and without a code. */
interface Refusal {
  /** The server's sentence, which English draws. */
  said: string
  withCode: Answer
  withoutCode: Answer
  /** The app's own line for the reason. */
  line: () => string
}

const refusal = (
  code: Extract<AnswerCode, keyof typeof SERVER_ANSWERS>,
  status: number,
): Refusal => ({
  said: ANSWERS[code],
  withCode: json({ error: ANSWERS[code], code }, status),
  withoutCode: json({ error: ANSWERS[code] }, status),
  line: () => SERVER_ANSWERS[code],
})

const wait = (
  code: 'too_many_requests' | 'too_many_attempts',
  seconds: number,
): Refusal => {
  const error = WAITS[code](seconds)
  return {
    said: error,
    withCode: json({ error, code, retryAfter: seconds }, 429),
    withoutCode: json({ error }, 429),
    line: () => SERVER_ANSWERS[code](seconds),
  }
}

/** Each reason the account's screens draw, at the screen that draws it. */
const REFUSED: Partial<Record<PlaceName, Refusal[]>> = {
  'a sign-in code asked for': [
    refusal('email_invalid', 400),
    refusal('email_reserved', 400),
    refusal('captcha_failed', 400),
    wait('too_many_requests', 477),
  ],
  'a sign-in code typed in': [
    refusal('email_code_invalid', 401),
    wait('too_many_requests', 899),
  ],
  'a password typed in': [
    refusal('credentials_invalid', 401),
    refusal('captcha_failed', 400),
    wait('too_many_requests', 200),
  ],
  'a second factor typed in': [
    refusal('two_factor_code_invalid', 401),
    refusal('two_factor_expired', 401),
    refusal('two_factor_unavailable', 503),
    wait('too_many_attempts', 700),
    refusal('signed_out', 401),
  ],
  'the account deleted': [
    refusal('deletion_held_for_refund', 409),
    refusal('deletion_held_for_mail', 409),
    refusal('deletion_unavailable', 503),
    wait('too_many_requests', 584),
    refusal('signed_out', 401),
  ],
}

/** What each call says for itself, from a server that gives no reason. */
const CALL_LINES: Partial<Record<PlaceName, (status: number) => string>> = {
  'a sign-in code asked for': () => ACCOUNT_ERRORS.codeNotSent,
  'a sign-in code typed in': () => ACCOUNT_ERRORS.codeNotValid,
  'a password typed in': (status) => ACCOUNT_ERRORS.signInFailed({ status }),
  'a second factor typed in': () => ACCOUNT_ERRORS.codeNotMatched,
  'the account deleted': (status) => ACCOUNT_ERRORS.deleteFailed({ status }),
}

const noNetwork: Answer = () => Promise.reject(new TypeError('Failed to fetch'))

let view: RenderedShell | null = null
let release: () => void = () => undefined

function open(place: PlaceName, answer: Answer): Place {
  const it = PLACES[place]
  theAccountAsItStands(place)
  serverSays(it.route, answer)
  view = renderShell(it.screen)
  return it
}

/** Meet the failure at `place`, and wait until its line is there. */
async function meet(place: PlaceName, answer: Answer): Promise<Place> {
  const it = open(place, answer)
  await it.ask()
  await vi.waitFor(() => {
    expect(it.line()).not.toBeNull()
  })
  return it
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
  release = installServerWords()
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
})

afterEach(() => {
  view?.unmount()
  view = null
  release()
  resetSignIn()
  resetSettingsAlert()
  setAuthToken(null)
  setNotifications([])
  resetWelcome()
  resetLocaleForTests()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

for (const [name, refusals] of Object.entries(REFUSED)) {
  const place = name as PlaceName

  describe(`${place}, refused with a reason`, () => {
    for (const { said, withCode, withoutCode, line } of refusals) {
      it(`has its own line for "${said}", from a server that says the code`, async () => {
        if (place === 'the account deleted') holdAnAccount()
        const at = await meet(place, withCode)
        expect(at.line()).toBe(said)

        setAppLocale('en-XA')

        expect(at.line()).toBe(inPseudo(line))
      })

      it(`says "${said}" for the call, from a server that does not`, async () => {
        if (place === 'the account deleted') holdAnAccount()
        const at = await meet(place, withoutCode)
        expect(at.line()).toBe(said)

        setAppLocale('en-XA')

        expect(at.line()).toMatch(/^⟦.*⟧$/su)
        expect(at.line()).not.toBe(inPseudo(line))
      })
    }
  })
}

describe("an answer that is not the server's own", () => {
  it.each(Object.entries(CALL_LINES))(
    'is a line about the call: %s',
    async (name, line) => {
      const place = name as PlaceName
      if (place === 'the account deleted') holdAnAccount()
      const at = await meet(place, webPage(502))

      setAppLocale('en-XA')

      expect(at.line()).toBe(inPseudo(() => line(502)))
    },
  )
})

describe('an account that is closed to its singer', () => {
  it('says it is suspended, under the field', async () => {
    const at = await meet(
      'a password typed in',
      json(
        { error: 'This account is suspended.', code: 'account_suspended' },
        403,
      ),
    )
    expect(at.line()).toBe('This account is suspended.')

    setAppLocale('en-XA')

    expect(at.line()).toBe(inPseudo(() => SERVER_ANSWERS.account_suspended))
  })

  it.each(['expired', 'revoked'] as const)(
    "says a tester's account is %s",
    async (reason) => {
      const at = await meet(
        'a password typed in',
        json(
          {
            error: `Testing account ${reason}`,
            code: 'test_account_inactive',
            reason,
          },
          403,
        ),
      )
      expect(at.line()).toBe(`Testing account ${reason}`)

      setAppLocale('en-XA')

      expect(at.line()).toBe(
        inPseudo(() => SERVER_ANSWERS.test_account_inactive(reason)),
      )
    },
  )

  it('says so in a note as well, once the session is taken from it', async () => {
    setAppLocale('en-XA')
    holdAnAccount()

    await meet(
      'the account deleted',
      json(
        { error: 'This account is suspended.', code: 'account_suspended' },
        403,
      ),
    )

    expect(notifications().map(({ message }) => message)).toEqual([
      inPseudo(() => ACCOUNT_ERRORS.suspended),
    ])
  })
})

describe('a change the account refuses', () => {
  it('says a device was not signed out, in a note', async () => {
    setAppLocale('en-XA')
    holdAnAccount()

    const at = await meet(
      'another device signed out',
      json({ error: 'Not found', code: 'session_missing' }, 404),
    )

    expect(at.line()).toBe(inPseudo(() => ACCOUNT_ERRORS.deviceNotSignedOut))
  })

  it.each([
    ['product updates turned on', () => ACCOUNT_ERRORS.newsNotOn],
    ['product updates turned off', () => ACCOUNT_ERRORS.newsNotOff],
  ] as const)('says so under the switch: %s', async (place, line) => {
    holdAnAccount()
    const at = await meet(place, json({ error: 'Unauthorized' }, 401))

    setAppLocale('en-XA')

    expect(at.line()).toBe(inPseudo(line))
  })

  it('says a name was refused for a word in it', async () => {
    holdAnAccount()
    const at = await meet(
      'a new name saved',
      json({ error: 'displayName uses a word that is not allowed' }, 400),
    )

    setAppLocale('en-XA')

    expect(at.line()).toBe(inPseudo(() => ACCOUNT_ERRORS.nameNotAllowed))
  })

  it('says a name was not saved for any other reason', async () => {
    holdAnAccount()
    const at = await meet(
      'a new name saved',
      json({ error: 'Field not allowed: displayName' }, 400),
    )

    setAppLocale('en-XA')

    expect(at.line()).toBe(inPseudo(() => ACCOUNT.boardsNotSaved))
  })
})

describe('a server that does not answer', () => {
  it.each<PlaceName>([
    'a sign-in code asked for',
    'the account deleted',
    'a new name saved',
  ])('says so once its time is up: %s', async (place) => {
    holdAnAccount()
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const at = open(
      place,
      (signal) =>
        new Promise<never>((_resolve, reject) => {
          signal?.addEventListener('abort', () => {
            reject(new DOMException('aborted', 'AbortError'))
          })
        }),
    )
    const asked = at.ask()
    await vi.waitFor(
      async () => {
        await vi.advanceTimersByTimeAsync(1000)
        expect(at.line()).not.toBeNull()
      },
      { interval: 1, timeout: 4000 },
    )
    await asked

    setAppLocale('en-XA')

    expect(at.line()).toBe(inPseudo(() => ACCOUNT_ERRORS.noAnswer))
  })

  it.each<PlaceName>([
    'the account deleted',
    'another device signed out',
    'product updates turned on',
  ])("never says the browser's words for no network: %s", async (place) => {
    setAppLocale('en-XA')
    holdAnAccount()

    const at = await meet(place, noNetwork)

    expect(at.line()).toBe(inPseudo(() => ACCOUNT_ERRORS.noAnswer))
  })
})

describe('a session that went meanwhile', () => {
  it('says the account is not signed in', async () => {
    const at = await meet('the account deleted', webPage(502))
    expect(at.line()).toBe('Not signed in')

    setAppLocale('en-XA')

    expect(at.line()).toBe(inPseudo(() => ACCOUNT_ERRORS.notSignedIn))
  })
})

describe('a notice nobody asked for', () => {
  it('says a session is over', () => {
    setAppLocale('en-XA')
    holdAnAccount()

    handleCloudSessionRejected()

    expect(notifications().map(({ message }) => message)).toEqual([
      inPseudo(() => ACCOUNT_ERRORS.sessionEnded),
    ])
  })

  it('says our servers are out of reach, once the welcome has been seen', async () => {
    setAppLocale('en-XA')
    markWelcomeSeen()
    vi.stubGlobal('fetch', noNetwork)

    await expect(
      fetchWithDeadline('http://api.test/api/auth/me'),
    ).rejects.toThrow('Failed to fetch')

    expect(notifications().map(({ message }) => message)).toEqual([
      inPseudo(() => ACCOUNT_ERRORS.unreachable),
    ])
  })
})

describe('the walk as a whole', () => {
  it('has met every line but those of the nudge, the reset page and the practice mails', () => {
    // src/components/account/account-failures-pseudo.test.tsx walks these,
    // and practice-mails-words.test.tsx beside it the practice mails' two: the
    // app's Settings has no switch for them.
    expect(neverAsked('i18n:server-answers')).toEqual([
      'account_missing',
      'email_missing',
      'email_unavailable',
    ])
    expect(neverAsked('i18n:account-errors')).toEqual([
      'resendFailed',
      'resetNotSent',
      'resetFailed',
      'practiceMailsNotOn',
      'practiceMailsNotOff',
    ])
  })
})
