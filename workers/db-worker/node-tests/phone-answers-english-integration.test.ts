// @vitest-environment node
//
// ── What the worker answers a phone, word for word ───────────────────
//
// Every refusal a phone's calls can meet, whole: its status, its Retry-After
// and each field of its JSON. An app that is already installed and the
// website both draw `error` as it stands, so none of these words may change
// by one character, and no field may go or be renamed.
//
// A `code` beside the sentence, and the seconds of a "Retry after" as a
// number, are the two things that may be added, and phone-answers-codes
// holds those. They are the only fields this leaves out of the comparison,
// but for the three answers that had their code before the others.

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { StagedAnswer, World } from './phone-answers.fixture'
import { closeWorld, DATA_ROUTES, openWorld, STAGED, STAGED_ANSWERS, } from './phone-answers.fixture'

/** The codes that stood in an answer before the others had one. */
const ALWAYS_CODED = [
  'account_suspended',
  'test_account_inactive',
  'display_name_refused',
]

interface Said {
  status: number
  retryAfter: string | null
  body: Record<string, unknown>
}

/** An answer as it stood before anything was added beside its sentence. */
async function said(response: Response): Promise<Said> {
  const {
    code,
    retryAfter: _seconds,
    ...body
  } = await response.json<Record<string, unknown>>()
  if (ALWAYS_CODED.includes(String(code))) body.code = code
  return {
    status: response.status,
    retryAfter: response.headers.get('Retry-After'),
    body,
  }
}

/** A refusal with its sentence and nothing more. */
function refusal(status: number, error: string): Said {
  return { status, retryAfter: null, body: { error } }
}

function askedTooOften(seconds: number): Said {
  return {
    status: 429,
    retryAfter: String(seconds),
    body: { error: `Too many requests. Retry after ${seconds} seconds.` },
  }
}

const NOBODY = refusal(401, 'Unauthorized')
const DEAD_CODE = refusal(401, 'That code is not valid or has expired')
const UNAVAILABLE = refusal(503, 'Account deletion temporarily unavailable')
const REFUND_OWED = refusal(
  409,
  'Your refund for a cancelled credit pack is still in progress. You can delete your account once it has gone through.',
)

const ANSWERS: Record<StagedAnswer, Said> = {
  'a sign-in code asked for too often': askedTooOften(477),
  'a sign-in code typed too often': askedTooOften(899),
  'a password typed too often from one address': askedTooOften(200),
  'a password typed too often for one account': askedTooOften(600),
  'Google signed in with too often': askedTooOften(49),
  'Apple signed in with too often': askedTooOften(48),
  'a second factor typed too often': {
    status: 429,
    retryAfter: '700',
    body: { error: 'Too many attempts. Try again in 700 seconds.' },
  },
  'a device made an account too often today': askedTooOften(86_000),
  'a confirm link asked for too often from one address': askedTooOften(587),
  'a confirm link asked for too often for one account': askedTooOften(3000),
  'the devices asked for too often': askedTooOften(286),
  'a device signed out too often': askedTooOften(285),
  'an account deleted too often': askedTooOften(584),
  'product updates turned on or off too often': askedTooOften(283),
  'a confirm link opened too often': askedTooOften(42),
  'a reset link checked too often': askedTooOften(281),
  'an unsubscribe link opened too often': askedTooOften(280),

  'a sign-in code for something that is no address': refusal(
    400,
    'Valid email required',
  ),
  'a sign-in code for a reserved address': refusal(
    400,
    'Email address is reserved',
  ),
  'a sign-in code asked for without the CAPTCHA': refusal(
    400,
    'CAPTCHA verification failed. Please try again.',
  ),
  'a CAPTCHA refused on a phone': {
    status: 400,
    retryAfter: null,
    body: {
      error: 'CAPTCHA verification failed. Please try again.',
      turnstileHostname: 'localhost',
    },
  },
  'a sign-in code nobody asked for': DEAD_CODE,
  'a sign-in code past its time': DEAD_CODE,
  'a wrong password': refusal(401, 'Invalid email or password'),
  'Google where it is not set up': refusal(501, 'Google login not configured'),
  'Google with a token that is not its own': refusal(
    401,
    'Invalid Google token',
  ),
  'Apple where it is not set up': refusal(501, 'Apple login not configured'),
  'a device that belongs to an account': refusal(403, 'Account requires login'),
  'a device that cannot prove itself': refusal(403, 'Account requires login'),

  'a second factor where there is none to be had': refusal(
    503,
    'Two-factor authentication is unavailable in this environment',
  ),
  'a second factor for a sign-in that ran out': refusal(
    401,
    'That sign-in expired \u2014 enter your password again',
  ),
  'a wrong second factor': refusal(
    401,
    'That code did not match \u2014 check the app and try again',
  ),
  'a second factor of an account erased meanwhile': NOBODY,

  'the account of nobody': NOBODY,
  'the deletion of nobody': NOBODY,
  'a session renewed by nobody': NOBODY,
  'a sign-out of nobody': NOBODY,
  'the devices of nobody': NOBODY,
  'a device signed out by nobody': NOBODY,
  'a confirm link asked for by nobody': NOBODY,
  'the second factor of nobody': NOBODY,
  'product updates for nobody': NOBODY,
  'the blocked singers of nobody': NOBODY,
  'a singer blocked by nobody': NOBODY,
  'a block lifted by nobody': NOBODY,
  'a singer reported by nobody': NOBODY,
  'a session too old to renew': NOBODY,
  'a session of an account erased meanwhile': NOBODY,

  'an account erased while it is read': refusal(404, 'User not found'),
  'a confirm link for an account erased meanwhile': refusal(
    404,
    'User not found',
  ),
  'a confirm link for an account with no address': refusal(
    400,
    'No email on this account',
  ),
  'a confirm link where no mail is sent': refusal(
    501,
    'Email sending is not configured',
  ),
  'a device that is not on the list': refusal(404, 'Not found'),
  'a suspended account': {
    status: 403,
    retryAfter: null,
    body: { error: 'This account is suspended.', code: 'account_suspended' },
  },
  'a testing account whose time is up': {
    status: 403,
    retryAfter: null,
    body: {
      error: 'Testing account expired',
      code: 'test_account_inactive',
      reason: 'expired',
    },
  },
  'a testing account taken back': {
    status: 403,
    retryAfter: null,
    body: {
      error: 'Testing account revoked',
      code: 'test_account_inactive',
      reason: 'revoked',
    },
  },
  'a name that is refused': {
    status: 400,
    retryAfter: null,
    body: {
      error: 'Choose another display name',
      code: 'display_name_refused',
    },
  },

  'a deletion while a refund is owed': REFUND_OWED,
  'a deletion while a mail is owed': refusal(
    409,
    "The confirmation email for your cancelled credit pack hasn't gone out yet. You can delete your account once it has.",
  ),
  'a deletion a refund overtakes': REFUND_OWED,
  'a deletion when what is owed cannot be read': UNAVAILABLE,
  'a deletion when the shared gifts cannot be reached': UNAVAILABLE,
  'a deletion overtaken, and what is owed cannot be read': UNAVAILABLE,

  'a singer blocked without an account': refusal(
    403,
    'Create an account to block a singer',
  ),
  'oneself blocked': refusal(400, 'You can\u2019t block yourself'),
  'a singer blocked who is gone': refusal(404, 'No such singer'),
  'one singer blocked too many': refusal(
    409,
    'You have blocked as many singers as you can. Unblock someone first.',
  ),
  'a singer reported without an account': refusal(
    403,
    'Create an account to report a singer',
  ),
  'a singer reported who is gone': refusal(404, 'Nothing to report there'),
  'oneself reported': refusal(400, 'You can\u2019t report yourself'),
}

let world: World

beforeEach(() => {
  world = openWorld()
})

afterEach(() => {
  closeWorld(world)
})

describe('what the worker answers a phone', () => {
  it.each(STAGED_ANSWERS)('%s', async (name) => {
    await expect(STAGED[name](world).then(said)).resolves.toEqual(ANSWERS[name])
  })
})

describe('what a data route answers, to the last character', () => {
  it('names the field the word filter refused', async () => {
    const answer = await DATA_ROUTES['a name the word filter refuses'](world)

    expect([answer.status, await answer.text()]).toEqual([
      400,
      '{"error":"displayName uses a word that is not allowed"}',
    ])
  })

  it('says how long to wait for the next write', async () => {
    const answer = await DATA_ROUTES['a name saved too often'](world)

    expect([answer.status, await answer.text()]).toEqual([
      429,
      '{"error":"Too many requests. Retry after 50 seconds."}',
    ])
  })
})
