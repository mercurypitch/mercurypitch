// @vitest-environment node
//
// ── The code beside each answer a phone meets ────────────────────────
//
// An app draws its own sentence for a code, in the singer's language, so a
// code is a promise to every app in the stores: once sent it is not renamed.
// Each is held by its name here, with the seconds of a wait beside it as a
// number, on the same stage as the sentences
// (phone-answers-english-integration.test.ts).

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ANSWERS, WAITS } from '../src/answer-codes'
import type { StagedAnswer, World } from './phone-answers.fixture'
import { closeWorld, openWorld, STAGED, STAGED_ANSWERS, } from './phone-answers.fixture'

type Coded = readonly [code: string, retryAfter?: number]

const wait = (seconds: number): Coded => ['too_many_requests', seconds]

/** Each answer's code, and its seconds where it asks for a wait. */
const CODES: Record<StagedAnswer, Coded> = {
  'a sign-in code asked for too often': wait(477),
  'a sign-in code typed too often': wait(899),
  'a password typed too often from one address': wait(200),
  'a password typed too often for one account': wait(600),
  'Google signed in with too often': wait(49),
  'Apple signed in with too often': wait(48),
  'a second factor typed too often': ['too_many_attempts', 700],
  'a device made an account too often today': wait(86_000),
  'a confirm link asked for too often from one address': wait(587),
  'a confirm link asked for too often for one account': wait(3000),
  'the devices asked for too often': wait(286),
  'a device signed out too often': wait(285),
  'an account deleted too often': wait(584),
  'product updates turned on or off too often': wait(283),
  'a confirm link opened too often': wait(42),
  'a reset link checked too often': wait(281),
  'an unsubscribe link opened too often': wait(280),

  'a sign-in code for something that is no address': ['email_invalid'],
  'a sign-in code for a reserved address': ['email_reserved'],
  'a sign-in code asked for without the CAPTCHA': ['captcha_failed'],
  'a CAPTCHA refused on a phone': ['captcha_failed'],
  'a sign-in code nobody asked for': ['email_code_invalid'],
  'a sign-in code past its time': ['email_code_invalid'],
  'a wrong password': ['credentials_invalid'],
  'Google where it is not set up': ['google_unavailable'],
  'Google with a token that is not its own': ['google_token_invalid'],
  'Apple where it is not set up': ['apple_unavailable'],
  'a device that belongs to an account': ['login_required'],
  'a device that cannot prove itself': ['login_required'],

  'a second factor where there is none to be had': ['two_factor_unavailable'],
  'a second factor for a sign-in that ran out': ['two_factor_expired'],
  'a wrong second factor': ['two_factor_code_invalid'],
  'a second factor of an account erased meanwhile': ['signed_out'],

  'the account of nobody': ['signed_out'],
  'the deletion of nobody': ['signed_out'],
  'a session renewed by nobody': ['signed_out'],
  'a sign-out of nobody': ['signed_out'],
  'the devices of nobody': ['signed_out'],
  'a device signed out by nobody': ['signed_out'],
  'a confirm link asked for by nobody': ['signed_out'],
  'the second factor of nobody': ['signed_out'],
  'product updates for nobody': ['signed_out'],
  'the blocked singers of nobody': ['signed_out'],
  'a singer blocked by nobody': ['signed_out'],
  'a block lifted by nobody': ['signed_out'],
  'a singer reported by nobody': ['signed_out'],
  'a session too old to renew': ['signed_out'],
  'a session of an account erased meanwhile': ['signed_out'],

  'an account erased while it is read': ['account_missing'],
  'a confirm link for an account erased meanwhile': ['account_missing'],
  'a confirm link for an account with no address': ['email_missing'],
  'a confirm link where no mail is sent': ['email_unavailable'],
  'a device that is not on the list': ['session_missing'],

  // The three that had their code before the table.
  'a suspended account': ['account_suspended'],
  'a testing account whose time is up': ['test_account_inactive'],
  'a testing account taken back': ['test_account_inactive'],
  'a name that is refused': ['display_name_refused'],

  'a deletion while a refund is owed': ['deletion_held_for_refund'],
  'a deletion while a mail is owed': ['deletion_held_for_mail'],
  'a deletion a refund overtakes': ['deletion_held_for_refund'],
  'a deletion when what is owed cannot be read': ['deletion_unavailable'],
  'a deletion when the shared gifts cannot be reached': [
    'deletion_unavailable',
  ],
  'a deletion overtaken, and what is owed cannot be read': [
    'deletion_unavailable',
  ],

  'a singer blocked without an account': ['account_required_to_block'],
  'oneself blocked': ['block_self'],
  'a singer blocked who is gone': ['singer_missing'],
  'one singer blocked too many': ['blocks_full'],
  'a singer reported without an account': ['account_required_to_report'],
  'a singer reported who is gone': ['report_target_missing'],
  'oneself reported': ['report_self'],
}

let world: World

beforeEach(() => {
  world = openWorld()
})

afterEach(() => {
  closeWorld(world)
})

describe('the code beside an answer', () => {
  it.each(STAGED_ANSWERS)('%s', async (name) => {
    const answer = await STAGED[name](world)
    const { code, retryAfter } = await answer.json<Record<string, unknown>>()
    const [expected, seconds] = CODES[name]

    expect({ code, retryAfter }).toEqual({
      code: expected,
      retryAfter: seconds,
    })
  })
})

describe('the table of codes', () => {
  it('holds no reason the stage never meets', () => {
    const met = new Set(Object.values(CODES).map(([code]) => code))

    expect(
      [...Object.keys(ANSWERS), ...Object.keys(WAITS)].filter(
        (code) => !met.has(code),
      ),
    ).toEqual([])
  })
})
