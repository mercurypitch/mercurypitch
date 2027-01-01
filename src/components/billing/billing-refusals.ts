// ============================================================
// The line for a call about money that failed
// ============================================================
//
// The worker's answers about money hold a sentence and no code
// (workers/db-worker/src/billing.ts, promo-claim.ts, withdrawal.ts), and
// billing-service.ts throws that sentence on, or one of its own. A page in
// English draws it as it came, as any failure (no-answer-copy.ts
// `failureLine`). In another language the refusal is known here by that
// sentence, and its line is a message: billing-refusals.messages.ts, and
// withdrawal-refusals.messages.ts for a purchase that was not canceled. A
// sentence no line stands in for reads as the screen's own.
//
// billing-refusals.test.ts reads the worker's source, so a sentence that is
// reworded there, or a new one, shows up in it.

import { AccountError } from '@/lib/account-error'
import { failureLine } from '@/lib/no-answer-copy'
import type { BillingRefusalsMessages } from './billing-refusals.messages'
import { BILLING_REFUSALS, BILLING_REFUSALS_ENGLISH, } from './billing-refusals.messages'
import type { WithdrawalRefusalsMessages } from './withdrawal-refusals.messages'
import { WITHDRAWAL_REFUSALS, WITHDRAWAL_REFUSALS_ENGLISH, } from './withdrawal-refusals.messages'

/** The refusals that are one sentence, without a wait in it. */
type Refusal = Exclude<keyof BillingRefusalsMessages, 'too_many_payments'>

/** The names of a table's lines, by the sentence each comes in. */
const bySentence = <Name extends string>(
  english: object,
): ReadonlyMap<unknown, Name> =>
  new Map(
    Object.entries(english).map(([name, sentence]) => [sentence, name as Name]),
  )

const REFUSALS = bySentence<Refusal>(BILLING_REFUSALS_ENGLISH)
const WITHDRAWALS = bySentence<keyof WithdrawalRefusalsMessages>(
  WITHDRAWAL_REFUSALS_ENGLISH,
)

/**
 * What the account's calls are refused with too, by the code it has there: a
 * page in another language has its line already (server-answers.messages.ts).
 */
const ACCOUNT_CODES: ReadonlyMap<string, string> = new Map([
  ['Unauthorized', 'signed_out'],
  ['User not found', 'account_missing'],
])

/** Too often: at the payment page, and at anything else. */
const TOO_MANY =
  /^Too many (payment )?attempts\. Try again in (\d+) seconds\.$/u

/** The line for a refusal known by its sentence alone. */
function refusalLine(sentence: string): string | undefined {
  const [, payment, wait] = TOO_MANY.exec(sentence) ?? []
  if (payment !== undefined) {
    return BILLING_REFUSALS.too_many_payments(Number(wait))
  }
  const refusal = REFUSALS.get(sentence)
  if (refusal !== undefined) return BILLING_REFUSALS[refusal]
  const withdrawal = WITHDRAWALS.get(sentence)
  return withdrawal === undefined ? undefined : WITHDRAWAL_REFUSALS[withdrawal]
}

/** The same failure with the code the account's lines go by, if it has one. */
function withAccountCode(error: Error): Error {
  const [, payment, wait] = TOO_MANY.exec(error.message) ?? []
  if (wait !== undefined && payment === undefined) {
    return new AccountError(error.message, {
      code: 'too_many_attempts',
      retryAfter: Number(wait),
    })
  }
  const code = ACCOUNT_CODES.get(error.message)
  return code === undefined ? error : new AccountError(error.message, { code })
}

/**
 * The line a screen draws for a call about money that failed. `own` is what
 * the screen says for one that nothing else is known of. Read it where the
 * line is drawn, as `failureLine`.
 */
export function billingFailureLine(error: unknown, own: string): string {
  if (!(error instanceof Error)) return failureLine(error, own)
  return failureLine(withAccountCode(error), refusalLine(error.message) ?? own)
}
