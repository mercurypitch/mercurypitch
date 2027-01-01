// ============================================================
// What a refusal about money says, in English and in another language
// ============================================================
//
// The worker says why it refused in a sentence, and sends no code with it. A
// page in English draws that sentence. One in another language finds its line
// by it, so the two have to be the same to the letter: this reads the
// worker's source, and a sentence that is reworded there, or a new one, shows
// up here. So does a line that nothing asks for any more.
//
// The same holds for the few sentences that billing-service.ts says itself.

import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ApiDeadlineError } from '@/db/api-fetch'
import { ACCOUNT_ERRORS } from '@/lib/account-errors.messages'
import { failureWords } from '@/lib/failure-words'
import { setAppLocale } from '@/lib/i18n/locale'
import { resetLocaleForTests, withLocale } from '@/lib/i18n/testing'
import { sayFailures } from '@/lib/no-answer-copy'
import { SERVER_ANSWERS } from '@/lib/server-answers.messages'
import { PROMO_REFUSALS } from '../../../workers/db-worker/src/promo-rules'
import { billingFailureLine } from './billing-refusals'
import { BILLING_REFUSALS, BILLING_REFUSALS_ENGLISH, } from './billing-refusals.messages'
import { WITHDRAWAL_REFUSALS, WITHDRAWAL_REFUSALS_ENGLISH, } from './withdrawal-refusals.messages'

const OWN = 'The line of the screen.'

/** Every refusal in the source of one function, or of one table of them,
 *  with 30 for a wait. */
function refusalsIn(file: string, start: string): string[] {
  const source = readFileSync(file, 'utf8')
  const from = source.indexOf(start)
  if (from < 0) throw new Error(`no "${start}" in ${file}`)
  const part = source.slice(from, source.indexOf('\n}\n', from))
  // Whatever stands behind `error:`, and a sentence that is returned or
  // thrown, or stands in a table or behind a condition.
  const refusal =
    /(?:error:\s+|(?::|return|Error\()\s*(?=['"`][A-Z][a-z]))(['"`])((?:(?!\1).)+)\1/gu
  return [...part.matchAll(refusal)].map(([, , said]) =>
    said.replace('${after}', '30'),
  )
}

const WORKER = 'workers/db-worker/src'
const SERVICE = 'src/db/services/billing-service.ts'

const REFUSALS = {
  'the payment page': [
    ...refusalsIn(`${WORKER}/billing.ts`, 'function tooManyStripeSessions('),
    ...refusalsIn(`${WORKER}/billing.ts`, 'function handleCheckout('),
  ],
  'the promo codes': [
    ...refusalsIn(`${WORKER}/promo-claim.ts`, 'const CLAIM_REFUSALS'),
    ...refusalsIn(`${WORKER}/promo-claim.ts`, 'function handlePromoRedeem('),
    ...Object.values(PROMO_REFUSALS).map(({ error }) => error),
  ],
  'canceling a purchase': [
    ...refusalsIn(`${WORKER}/withdrawal.ts`, 'function readBody('),
    ...refusalsIn(`${WORKER}/withdrawal.ts`, 'function refusal('),
    ...refusalsIn(`${WORKER}/withdrawal.ts`, 'function placeStatement('),
    ...refusalsIn(`${WORKER}/withdrawal.ts`, 'function handleStatement('),
  ],
  'a call before it is made, or one with no reason': [
    ...refusalsIn(SERVICE, 'function startCheckout('),
    ...refusalsIn(SERVICE, 'function redeemPromoCode('),
    ...refusalsIn(SERVICE, 'function submitWithdrawal('),
  ],
}

/** The ones that have no line of their own, and read as the screen's. */
const NO_LINE = [
  // Refusals of a call that no page of ours makes: each sends a plan, a code
  // or a purchase, in the shape the worker reads.
  'Invalid JSON body',
  'planId required',
  'Promo code is required.',
  'Choose the purchase to cancel.',
  // The screen's own line, word for word.
  'Failed to redeem promo code',
]

/** The sentences that are refusals of the account's calls too, by the line
 *  they have there. */
const ACCOUNTS: Partial<Record<string, () => string>> = {
  Unauthorized: () => SERVER_ANSWERS.signed_out,
  'User not found': () => SERVER_ANSWERS.account_missing,
  'Too many attempts. Try again in 30 seconds.': () =>
    SERVER_ANSWERS.too_many_attempts(30),
}

const refused = (sentence: string): string =>
  billingFailureLine(new Error(sentence), OWN)

const inPseudo = (read: () => string): string => withLocale('en-XA', read)

const REFUSED = { ...BILLING_REFUSALS_ENGLISH, ...WITHDRAWAL_REFUSALS_ENGLISH }
const KEYS = Object.keys(REFUSED) as Array<keyof typeof REFUSED>

/** One of the lines of the two tables, with 30 for a wait. */
const lineOf = (key: (typeof KEYS)[number]): string => {
  const line =
    key in BILLING_REFUSALS_ENGLISH
      ? BILLING_REFUSALS[key as keyof typeof BILLING_REFUSALS_ENGLISH]
      : WITHDRAWAL_REFUSALS[key as keyof typeof WITHDRAWAL_REFUSALS_ENGLISH]
  return typeof line === 'string' ? line : line(30)
}

/** What a refusal says in the pseudo-language: its line, which is found by
 *  the English, or the account's. */
function wordsFor(sentence: string): string {
  const key = KEYS.find((name) => lineOf(name) === sentence)
  const line = key === undefined ? ACCOUNTS[sentence] : () => lineOf(key)
  if (line === undefined) throw new Error(`no line for "${sentence}"`)
  return inPseudo(line)
}

let release = (): void => undefined
beforeEach(() => {
  release = sayFailures(failureWords)
})
afterEach(() => {
  release()
  resetLocaleForTests()
})

describe.each(Object.entries(REFUSALS))('what refuses %s', (_, said) => {
  const sentences = [...new Set(said)]

  it.each(sentences)('in English it is drawn as it came: %s', (sentence) => {
    expect(refused(sentence)).toBe(sentence)
  })

  const known = sentences.filter((sentence) => !NO_LINE.includes(sentence))

  it.each(known)('in another language it has a line: %s', (sentence) => {
    const words = wordsFor(sentence)

    setAppLocale('en-XA')

    expect(refused(sentence)).toBe(words)
  })
})

describe('the two tables of the refusals', () => {
  const said = Object.values(REFUSALS).flat()

  it('hold no sentence that nothing says', () => {
    expect(KEYS.filter((key) => !said.includes(lineOf(key)))).toEqual([])
  })

  it('leave out no sentence that is not said', () => {
    expect(NO_LINE.filter((sentence) => !said.includes(sentence))).toEqual([])
  })
})

describe('a failure that has no line here', () => {
  it.each<readonly [string, unknown]>([
    ...NO_LINE.map((sentence) => [sentence, new Error(sentence)] as const),
    ['a sentence of the server that is new', new Error('A new reason.')],
    ['no sentence at all', new Error('')],
    ['something thrown that is no error', 'out of the blue'],
  ])('%s: the line of the screen, in another language', (_, error) => {
    setAppLocale('en-XA')

    expect(billingFailureLine(error, OWN)).toBe(OWN)
  })

  it('no sentence at all is the line of the screen in English too', () => {
    expect(billingFailureLine(new Error(''), OWN)).toBe(OWN)
  })

  it('a call that reached nobody says so', () => {
    const nobody = new ApiDeadlineError('https://api.test/api/billing', 8000)
    const words = inPseudo(() => ACCOUNT_ERRORS.noAnswer)

    expect(billingFailureLine(nobody, OWN)).toBe(ACCOUNT_ERRORS.noAnswer)

    setAppLocale('en-XA')

    expect(billingFailureLine(nobody, OWN)).toBe(words)
  })
})
