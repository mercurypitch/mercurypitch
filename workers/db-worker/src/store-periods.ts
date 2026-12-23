// ── A store period is paid once ──────────────────────────────────────
//
// A subscription period's songs can be asked for by two hands: RevenueCat's
// event (revenuecat.ts), and the check the app asks for when no event came
// (revenuecat-check.ts). Both name the period by its store transaction: the
// event's `transaction_id`, and REST v2's `store_subscription_identifier`,
// which RevenueCat documents as the subscription's latest transaction id for
// the App Store and its last renewal's order id for Google Play.
//
// So the grant claims that transaction: a billingEvents row
// `rc-period:<transaction>`, written in one batch with the ledger row, whose
// primary key lets a single claim in. The claim is the deployment's, not the
// account's. A subscription restored to another account in mid-period is not
// paid there again, and since billingEvents names no user the claim outlives
// an erased account.
//
// The claim's type says who came first, which is how the owner hears of an
// event that never came: `check` until the period's own event arrives, or
// until the owner was told (reportUnheardPeriods).
//
// Store sandbox periods on production are bounded instead
// (revenuecat-sandbox.ts), and claim nothing.

import type { Env } from './auth'
import type { Ledger, LedgerWrite } from './ledger'
import { writeOnLedgerOnce } from './ledger'
import { periodGrant, songAllowance, SUBSCRIPTION_GRANT, subscriptionSongs, } from './songs-allowance'

const CLAIM = 'rc-period:'
/** The first id past every claim's: `;` follows `:`. */
const PAST_CLAIMS = 'rc-period;'

/** What a claim's `type` says of it. */
const CLAIMED_BY = {
  event: 'revenuecat:PERIOD',
  check: 'revenuecat:PERIOD-CHECK',
} as const
const REPORTED = 'revenuecat:PERIOD-REPORTED'

export interface StorePeriod {
  /** The ledger row's idempotency key. */
  key: string
  /** The store transaction the period was bought in; null when an event
   *  names none, and then only `key` keeps it from being paid twice. */
  transaction: string | null
  product: string | null
  askedBy: keyof typeof CLAIMED_BY
}

async function claimed(env: Env, transaction: string): Promise<boolean> {
  const row = await env.DB.prepare('SELECT id FROM billingEvents WHERE id = ?')
    .bind(`${CLAIM}${transaction}`)
    .first<{ id: string }>()
  return row !== null
}

/** The period's row, from one read of the ledger: its songs and its claim,
 *  or no songs when the transaction was paid already, here (a grant from
 *  before the claims names it too) or on another account. */
async function periodRow(
  env: Env,
  ledger: Ledger,
  period: StorePeriod,
): Promise<LedgerWrite> {
  const { transaction } = period
  const songs = periodGrant(
    subscriptionSongs(ledger.rows).held,
    songAllowance(env),
  )
  if (transaction === null) return { delta: songs, jobRef: period.product }
  const paid =
    ledger.rows.some(
      (row) => row.reason === SUBSCRIPTION_GRANT && row.jobRef === transaction,
    ) || (await claimed(env, transaction))
  if (paid) return { delta: 0, jobRef: transaction }
  return {
    delta: songs,
    jobRef: transaction,
    alongside: (guard) => [
      env.DB.prepare(
        `INSERT INTO billingEvents (id, createdAt, type) SELECT ?, ?, ? WHERE ${guard.sql}`,
      ).bind(
        `${CLAIM}${transaction}`,
        new Date().toISOString(),
        CLAIMED_BY[period.askedBy],
        ...guard.values,
      ),
    ],
  }
}

/** One period's songs, topping the subscription's songs up to the cap.
 *  Bought, promo and testing credits never count (owner, 28 Sep). The row
 *  names the store transaction the period was bought in, which a refund
 *  names too. A zero grant still writes its row: the row is what makes a
 *  redelivery a no-op. Returns the songs. */
export async function payPeriod(
  env: Env,
  userId: string,
  period: StorePeriod,
): Promise<number> {
  const write = (): Promise<{ delta: number }> =>
    writeOnLedgerOnce(env, userId, period.key, SUBSCRIPTION_GRANT, (ledger) =>
      periodRow(env, ledger, period),
    )
  try {
    return (await write()).delta
  } catch (error) {
    // Another account's grant claimed the transaction after this one read
    // it, and the claim's key undid this batch whole. Read again: it is paid.
    if (period.transaction === null) throw error
    if (!(await claimed(env, period.transaction))) throw error
    return (await write()).delta
  }
}

/** The period's own event is here: a check that paid it first missed
 *  nothing after all. */
export async function periodHeard(
  env: Env,
  transaction: string | null,
): Promise<void> {
  if (transaction === null) return
  await env.DB.prepare(
    'UPDATE billingEvents SET type = ? WHERE id = ? AND type = ?',
  )
    .bind(CLAIMED_BY.event, `${CLAIM}${transaction}`, CLAIMED_BY.check)
    .run()
}

/** A period a check paid before `before`, whose event has not come. */
export interface UnheardPeriod {
  transaction: string
  paidAt: string
}

/** The oldest of them, `limit` at most. */
export async function unheardPeriods(
  env: Env,
  before: string,
  limit: number,
): Promise<UnheardPeriod[]> {
  const { results } = await env.DB.prepare(
    `SELECT id, createdAt FROM billingEvents
      WHERE id >= ? AND id < ? AND type = ? AND createdAt < ?
      ORDER BY createdAt LIMIT ?`,
  )
    .bind(CLAIM, PAST_CLAIMS, CLAIMED_BY.check, before, limit)
    .all<{ id: string; createdAt: string }>()
  return results.map((row) => ({
    transaction: row.id.slice(CLAIM.length),
    paidAt: row.createdAt,
  }))
}

/** The owner was told of these: never again. */
export async function periodsReported(
  env: Env,
  periods: readonly UnheardPeriod[],
): Promise<void> {
  if (periods.length === 0) return
  await env.DB.batch(
    periods.map(({ transaction }) =>
      env.DB.prepare(
        'UPDATE billingEvents SET type = ? WHERE id = ? AND type = ?',
      ).bind(REPORTED, `${CLAIM}${transaction}`, CLAIMED_BY.check),
    ),
  )
}
