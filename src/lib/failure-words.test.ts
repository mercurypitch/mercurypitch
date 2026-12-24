// ============================================================
// What a failed call says, in English and in any other language
// ============================================================
//
// The app and its server are released apart. So each refusal is read here
// from the server that sends a sentence alone, from the one that sends a
// code beside it, and from one newer than the app, whose code it does not
// know. In English a singer reads the sentence from all three. In another
// language they never do: it is the reason's line, or that of the call.

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ApiDeadlineError, ApiUnreachableError } from '@/db/api-fetch'
import { AccountError, accountError, accountNotice, sayAccountNotices, } from '@/lib/account-error'
import { ACCOUNT_ERRORS } from '@/lib/account-errors.messages'
import { accountLineWords, failureWords } from '@/lib/failure-words'
import { setAppLocale } from '@/lib/i18n/locale'
import { resetLocaleForTests, withLocale } from '@/lib/i18n/testing'
import { failureLine, failureText, NO_ANSWER_TEXT, rethrowWithNoAnswerText, sayFailures, } from '@/lib/no-answer-copy'
import { SERVER_ANSWERS } from '@/lib/server-answers.messages'
import type { AnswerCode } from '../../workers/db-worker/src/answer-codes'
import { ANSWERS, WAITS } from '../../workers/db-worker/src/answer-codes'

const SCREENS_OWN = 'The line of the screen.'
const DEADLINE = new ApiDeadlineError('https://api.test/api/auth/me', 8000)

/** A message in the language the app is turned to. */
const inPseudo = (read: () => string): string => withLocale('en-XA', read)

/** The error a service throws for an answer of the server's. */
const refused = (
  body: Record<string, unknown> | string,
  status = 400,
): Promise<AccountError> =>
  accountError(
    new Response(typeof body === 'string' ? body : JSON.stringify(body), {
      status,
    }),
    'Could not delete account (400)',
    'deleteFailed',
  )

let releases: Array<() => void> = []

beforeEach(() => {
  releases = [sayFailures(failureWords), sayAccountNotices(accountLineWords)]
})

afterEach(() => {
  for (const release of releases) release()
  resetLocaleForTests()
})

describe('the lines of the server’s reasons', () => {
  /** The two of the server's that hold a long dash, which no line may. */
  const WITHOUT_THE_DASH: Partial<Record<AnswerCode, string>> = {
    two_factor_expired: 'That sign-in expired. Enter your password again.',
    two_factor_code_invalid:
      'That code did not match. Check the app and try again.',
  }

  /**
   * Codes with no line, since no screen of the phone draws what the server
   * says with them: it words the failure itself, by the status or by which
   * way in was pressed, or it says nothing.
   */
  const NEVER_DRAWN: readonly AnswerCode[] = [
    'login_required',
    'google_unavailable',
    'google_token_invalid',
    'apple_unavailable',
    'session_missing',
    'account_required_to_block',
    'block_self',
    'singer_missing',
    'blocks_full',
    'account_required_to_report',
    'report_target_missing',
    'report_self',
  ]

  const drawn = (Object.keys(ANSWERS) as AnswerCode[]).filter(
    (code) => !NEVER_DRAWN.includes(code),
  )

  it.each(drawn)('%s says what the server says, in English', (code) => {
    const line = (SERVER_ANSWERS as Record<string, unknown>)[code]

    expect(line).toBe(WITHOUT_THE_DASH[code] ?? ANSWERS[code])
  })

  it('says a wait as the server says it, with its seconds', () => {
    expect(SERVER_ANSWERS.too_many_requests(477)).toBe(
      WAITS.too_many_requests(477),
    )
    expect(SERVER_ANSWERS.too_many_attempts(700)).toBe(
      WAITS.too_many_attempts(700),
    )
  })

  it('has a line for the reasons that had their code before the table', () => {
    expect(SERVER_ANSWERS.account_suspended).toBe('This account is suspended.')
    expect(SERVER_ANSWERS.test_account_inactive('expired')).toBe(
      'Testing account expired',
    )
    expect(SERVER_ANSWERS.test_account_inactive('revoked')).toBe(
      'Testing account revoked',
    )
  })

  it('has none for a code the server does not send', () => {
    const sent = [
      ...drawn,
      ...Object.keys(WAITS),
      'account_suspended',
      'test_account_inactive',
    ]

    expect(Object.keys(SERVER_ANSWERS).sort()).toEqual(sent.sort())
  })
})

describe('a refusal in English', () => {
  it.each([
    ['a sentence alone', { error: 'Email address is reserved' }],
    [
      'its code beside it',
      { error: 'Email address is reserved', code: 'email_reserved' },
    ],
    [
      'a code this app does not know',
      { error: 'Email address is reserved', code: 'email_kept_back' },
    ],
  ])(
    'is the server’s sentence, from a server that sends %s',
    async (_, body) => {
      expect(failureLine(await refused(body), SCREENS_OWN)).toBe(
        'Email address is reserved',
      )
    },
  )

  it('is the server’s sentence where it is not the app’s line for the code', async () => {
    const reworded = await refused({
      error: 'That address is one of ours',
      code: 'email_reserved',
    })

    expect(failureLine(reworded, SCREENS_OWN)).toBe(
      'That address is one of ours',
    )
  })

  it('is the call’s own line where the server sent no sentence', async () => {
    expect(failureLine(await refused('<!doctype html>'), SCREENS_OWN)).toBe(
      'Could not delete account (400)',
    )
  })

  it.each([
    ['a call given up on', DEADLINE],
    ['Chrome with no network', new TypeError('Failed to fetch')],
    ['an iPhone with no network', new TypeError('Load failed')],
    [
      'Firefox with no network',
      new TypeError('NetworkError when attempting to fetch resource.'),
    ],
  ])(
    'is that the servers were out of reach, and not the browser’s words: %s',
    (_, error) => {
      expect(failureLine(error, SCREENS_OWN)).toBe(NO_ANSWER_TEXT)
      expect(failureLine(error)).toBe(NO_ANSWER_TEXT)
    },
  )

  it('leaves any other error its own words', () => {
    expect(failureLine(new Error('Card declined.'))).toBe('Card declined.')
    expect(failureLine('no error at all')).toBe('no error at all')
    expect(failureLine(new Error(''), SCREENS_OWN)).toBe(SCREENS_OWN)
  })
})

describe('a refusal in another language', () => {
  beforeEach(() => {
    setAppLocale('en-XA')
  })

  it('is the reason’s line, for a code this app knows', async () => {
    const error = await refused({
      error: ANSWERS.email_reserved,
      code: 'email_reserved',
    })

    expect(failureLine(error, SCREENS_OWN)).toBe(
      inPseudo(() => SERVER_ANSWERS.email_reserved),
    )
  })

  it('has the seconds of a wait and the case of a reason in it', async () => {
    const wait = await refused(
      {
        error: WAITS.too_many_requests(477),
        code: 'too_many_requests',
        retryAfter: 477,
      },
      429,
    )
    const ended = await refused(
      {
        error: 'Testing account expired',
        code: 'test_account_inactive',
        reason: 'expired',
      },
      403,
    )

    expect(failureLine(wait)).toBe(
      inPseudo(() => SERVER_ANSWERS.too_many_requests(477)),
    )
    expect(failureLine(wait)).toContain('477')
    expect(failureLine(ended)).toBe(
      inPseudo(() => SERVER_ANSWERS.test_account_inactive('expired')),
    )
  })

  it.each<[string, Record<string, unknown> | string]>([
    ['sends a sentence alone', { error: 'Email address is reserved' }],
    [
      'sends a code this app does not know',
      { error: 'Email address is reserved', code: 'email_kept_back' },
    ],
    [
      'sends a wait and not how long',
      { error: 'Too many requests.', code: 'too_many_requests' },
    ],
    [
      'sends a case this app does not know',
      {
        error: 'Testing account paused',
        code: 'test_account_inactive',
        reason: 'paused',
      },
    ],
    [
      'sends a word that is no code of anybody’s',
      { error: 'Email address is reserved', code: 'constructor' },
    ],
    ['sends a page and not an answer', '<!doctype html>'],
    ['sends a list', '["Email address is reserved"]'],
    ['sends nothing', ''],
  ])('is the call’s line, from a server that %s', async (_, body) => {
    expect(failureLine(await refused(body), SCREENS_OWN)).toBe(
      inPseudo(() => ACCOUNT_ERRORS.deleteFailed({ status: 400 })),
    )
  })

  it('is the screen’s line for a failure of no call of the account’s', () => {
    expect(failureLine(new Error('Card declined.'), SCREENS_OWN)).toBe(
      SCREENS_OWN,
    )
    expect(failureLine(new AccountError('No key yet'), SCREENS_OWN)).toBe(
      SCREENS_OWN,
    )
  })

  it('is never English where the screen has no line either', () => {
    const noAnswer = inPseudo(() => ACCOUNT_ERRORS.noAnswer)

    expect(failureLine(new Error('Card declined.'))).toBe(noAnswer)
    expect(failureLine(new AccountError('No key yet'))).toBe(noAnswer)
    expect(failureLine('no error at all')).toBe(noAnswer)
  })

  it('says the servers were not reached, whatever the screen would say', () => {
    const noAnswer = inPseudo(() => ACCOUNT_ERRORS.noAnswer)

    expect(failureLine(DEADLINE, SCREENS_OWN)).toBe(noAnswer)
    expect(
      failureLine(new ApiUnreachableError('https://api.test/'), SCREENS_OWN),
    ).toBe(noAnswer)
    expect(failureLine(new TypeError('Failed to fetch'), SCREENS_OWN)).toBe(
      noAnswer,
    )
  })
})

describe('the text of a failure, which some callers go by', () => {
  it('is in the app’s language only where our servers did not answer', async () => {
    const noAnswer = inPseudo(() => ACCOUNT_ERRORS.noAnswer)
    setAppLocale('en-XA')

    expect(failureText(DEADLINE, SCREENS_OWN)).toBe(noAnswer)
    expect(() => rethrowWithNoAnswerText(DEADLINE)).toThrow(noAnswer)
    expect(failureText(new Error('Card declined.'), SCREENS_OWN)).toBe(
      'Card declined.',
    )
    expect(
      failureText(
        await refused({
          error: ANSWERS.email_reserved,
          code: 'email_reserved',
        }),
        SCREENS_OWN,
      ),
    ).toBe('Email address is reserved')
  })
})

describe('a notice about the session', () => {
  it('is its English in English, and the app’s line in another language', () => {
    expect(accountNotice('suspended', 'The English.')).toBe('The English.')

    setAppLocale('en-XA')
    expect(accountNotice('suspended', 'The English.')).toBe(
      inPseudo(() => ACCOUNT_ERRORS.suspended),
    )
  })
})

describe('without the words handed in, as on the website', () => {
  it('leaves every failure and notice in English', async () => {
    for (const release of releases) release()
    setAppLocale('en-XA')

    expect(
      failureLine(
        await refused({
          error: ANSWERS.email_reserved,
          code: 'email_reserved',
        }),
      ),
    ).toBe('Email address is reserved')
    expect(failureLine(DEADLINE)).toBe(NO_ANSWER_TEXT)
    expect(accountNotice('suspended', 'The English.')).toBe('The English.')
  })
})
