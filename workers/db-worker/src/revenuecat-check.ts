// ── The subscription, asked for at RevenueCat itself ─────────────────
//
// POST /api/billing/revenuecat/check. The app calls it when the store says a
// singer is subscribed and this server does not. The server hears of a
// subscription from RevenueCat's webhook alone (revenuecat.ts), and
// RevenueCat stops trying a delivery after about 80 minutes, so a webhook
// that is wrong or off, or a longer outage, would leave a singer who paid
// with nothing. Here the server asks RevenueCat's REST API what the customer
// has, and gives what the lost event would have given:
//   - what a TRANSFER moves, when the subscription was another identity's
//     (moveSubscription, the webhook's own);
//   - the entitlement, to the end of the period;
//   - the period's songs, once per store transaction whoever asks first
//     (store-periods.ts), so an event that comes after all adds nothing.
// Most events take 5 to 60 seconds, so this is also how a purchase settles
// while the singer still looks at the screen.
//
// The customer asked about is the session's own user, never one the request
// names. Only a subscription the webhook would take counts: one that gives
// access now, unlocks `cloud`, was sold by a store, and is from a store
// environment this deployment takes (revenuecat.ts, takes). A few asks per
// user and window, and none while the server already says subscribed.
//
// The key is REVENUECAT_SECRET_KEY, the one an erased account's customer is
// deleted with (revenuecat-customer.ts). For this it also needs the
// permission customer_information:subscriptions:read; without it RevenueCat
// answers 403, and the owner gets a mail, once a day.
//
// AN EVENT THAT NEVER CAME reaches the owner. The six-hourly run
// (index.ts) mails about each period a check paid whose own event has not
// come in UNHEARD_AFTER_MS, once: by then RevenueCat has given up, and the
// next singer's purchase goes the same way until someone looks.

import { answer, tooMany } from './answer-codes'
import type { Env } from './auth'
import { checkRateLimit, getAuth } from './auth'
import { OUTBOUND_DEADLINE_MS, withinDeadline } from './deadline'
import { deploymentEnvironment, entitlementSource, moveSubscription, takes, upsertEntitlement, } from './revenuecat'
import { alertOwnerInTime, REVENUECAT_API } from './revenuecat-customer'
import { grantSandboxPeriod, sandboxOnProduction } from './revenuecat-sandbox'
import { SONGS_ENTITLEMENT } from './songs-allowance'
import { payPeriod, periodsReported, unheardPeriods } from './store-periods'

type Respond = (body: object | null, init?: ResponseInit) => Response

/** How long a period's event may take before the owner is told. RevenueCat's
 *  last try comes about 80 minutes after the first. */
export const UNHEARD_AFTER_MS = 3 * 60 * 60 * 1000
/** The periods one mail names at most; the next run names the rest. */
const REPORTED_AT_ONCE = 50

/** The stores whose subscriptions the app sells. A `promotional` one is
 *  given by hand at RevenueCat, and the webhook ignores it too. */
const STORES: ReadonlySet<unknown> = new Set([
  'app_store',
  'play_store',
  // RevenueCat's own store for tests, in the sandbox only.
  'test_store',
])

/** A subscription that gives access now, as this check reads it. */
interface HeldPeriod {
  transaction: string
  product: string | null
  endsAtMs: number
  /** Who RevenueCat first filed it under. */
  firstHolder: string | null
  /** A store sandbox purchase on production, while that is switched on. */
  sandbox: boolean
}

type Answer = { held: HeldPeriod[] } | { failed: string; refused?: true }

function record(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null
    ? (value as Record<string, unknown>)
    : {}
}

function list(value: unknown): unknown[] {
  const items = record(value).items
  return Array.isArray(items) ? items : []
}

/** An id, which RevenueCat's own examples write as a string and a number. */
function id(value: unknown): string | null {
  if (typeof value === 'number' && Number.isSafeInteger(value)) {
    return String(value)
  }
  return typeof value === 'string' && value !== '' ? value : null
}

function unlocksSongs(subscription: Record<string, unknown>): boolean {
  return list(subscription.entitlements).some(
    (entitlement) => record(entitlement).lookup_key === SONGS_ENTITLEMENT,
  )
}

/** One subscription of the list, or null where it gives nothing here. */
function heldPeriod(env: Env, item: unknown): HeldPeriod | null {
  const subscription = record(item)
  const taken = takes(env, id(subscription.environment)?.toUpperCase() ?? null)
  const transaction = id(subscription.store_subscription_identifier)
  const endsAtMs = subscription.current_period_ends_at
  if (
    subscription.gives_access !== true ||
    !STORES.has(subscription.store) ||
    !unlocksSongs(subscription) ||
    taken === null ||
    transaction === null ||
    typeof endsAtMs !== 'number' ||
    !Number.isFinite(endsAtMs)
  ) {
    return null
  }
  return {
    transaction,
    product: id(subscription.product_id),
    endsAtMs,
    firstHolder: id(subscription.original_customer_id),
    sandbox: taken === 'sandbox',
  }
}

/** The store environment to ask about: this deployment's own, or both while
 *  production takes sandbox purchases for a review. */
function environmentQuery(env: Env): string {
  const own = deploymentEnvironment(env)
  return own === 'PRODUCTION' && sandboxOnProduction(env)
    ? ''
    : `&environment=${own.toLowerCase()}`
}

/** What the customer has at RevenueCat now, the oldest period first. */
async function askRevenueCat(
  env: Env,
  access: { key: string; project: string },
  userId: string,
  signal: AbortSignal,
): Promise<Answer> {
  try {
    const response = await fetch(
      `${REVENUECAT_API}/projects/${encodeURIComponent(access.project)}/customers/${encodeURIComponent(userId)}/subscriptions?limit=100${environmentQuery(env)}`,
      { headers: { Authorization: `Bearer ${access.key}` }, signal },
    )
    // Most identities never bought anything, and RevenueCat has no customer.
    if (response.status === 404) return { held: [] }
    if (response.status === 401 || response.status === 403) {
      return { failed: `HTTP ${response.status}`, refused: true }
    }
    if (!response.ok) return { failed: `HTTP ${response.status}` }
    const held = list(await response.json())
      .map((item) => heldPeriod(env, item))
      .filter((period): period is HeldPeriod => period !== null)
    return { held: held.sort((a, b) => a.endsAtMs - b.endsAtMs) }
  } catch {
    return { failed: 'no readable answer' }
  }
}

/** Whether this server says subscribed now. */
async function subscribedHere(env: Env, userId: string): Promise<boolean> {
  const row = await env.DB.prepare(
    `SELECT 1 AS live FROM entitlements
      WHERE userId = ? AND feature = ? AND (expiresAt IS NULL OR expiresAt > ?)`,
  )
    .bind(userId, SONGS_ENTITLEMENT, new Date().toISOString())
    .first<{ live: number }>()
  return row !== null
}

/** What the period's lost event would have done. */
async function apply(
  env: Env,
  userId: string,
  period: HeldPeriod,
): Promise<void> {
  const { transaction, product, firstHolder, sandbox } = period
  if (firstHolder !== null) {
    await moveSubscription(
      env,
      `check-${transaction}`,
      firstHolder,
      userId,
      sandbox,
    )
  }
  await upsertEntitlement(
    env,
    userId,
    entitlementSource(product, sandbox),
    new Date(period.endsAtMs).toISOString(),
  )
  const key = `rc-check:${transaction}`
  const songs = sandbox
    ? (await grantSandboxPeriod(env, userId, key, transaction)).granted
    : await payPeriod(env, userId, {
        key,
        transaction,
        product,
        askedBy: 'check',
      })
  console.info(
    `[billing] revenuecat check: ${transaction} was not here; ${songs} songs`,
  )
}

/** RevenueCat turned the key away: no check works until the owner acts. */
async function alertRefused(env: Env, failed: string): Promise<void> {
  if (deploymentEnvironment(env) !== 'PRODUCTION') return
  const now = new Date().toISOString()
  const first = await env.DB.prepare(
    'INSERT OR IGNORE INTO billingEvents (id, createdAt, type) VALUES (?, ?, ?)',
  )
    .bind(
      `rc-check-refused:${now.slice(0, 10)}`,
      now,
      'revenuecat:CHECK-REFUSED',
    )
    .run()
  if (first.meta.changes === 0) return
  await alertOwnerInTime(env, 'RevenueCat refused to say who is subscribed', [
    'A singer has a subscription in the store that this server has not heard of. It asked RevenueCat about it and was refused.',
    '',
    `Answer: ${failed}`,
    '',
    'The key in REVENUECAT_SECRET_KEY needs two permissions: customer_information:customers:read_write and customer_information:subscriptions:read. Until it has both, a purchase whose webhook is lost gives the singer nothing.',
  ])
}

export async function handleRevenueCatCheck(
  request: Request,
  env: Env,
  respond: Respond,
): Promise<Response> {
  const auth = await getAuth(request, env)
  if (!auth) return respond(answer('signed_out'), { status: 401 })
  const { userId } = auth
  const rl = await checkRateLimit(env.DB, `user:${userId}`, 'store-check')
  if (!rl.allowed) return tooMany(respond, rl)

  if (await subscribedHere(env, userId)) return respond({ subscribed: true })

  const key = env.REVENUECAT_SECRET_KEY?.trim() ?? ''
  const project = env.REVENUECAT_PROJECT_ID?.trim() ?? ''
  if (key === '' || project === '') {
    console.warn('[billing] revenuecat check: no REST key or project is set')
    return respond({ error: 'RevenueCat is not configured' }, { status: 501 })
  }

  const said = await withinDeadline<Answer>(
    OUTBOUND_DEADLINE_MS,
    { failed: `timed out after ${OUTBOUND_DEADLINE_MS / 1000} s` },
    (signal) => askRevenueCat(env, { key, project }, userId, signal),
  )
  if ('failed' in said) {
    console.error(`[billing] revenuecat check: ${said.failed}`)
    if (said.refused === true) await alertRefused(env, said.failed)
    return respond(
      { error: 'RevenueCat did not answer. Try again.' },
      { status: 503 },
    )
  }
  for (const period of said.held) await apply(env, userId, period)
  return respond({ subscribed: await subscribedHere(env, userId) })
}

/** Mail the owner about the periods a check paid whose event never came,
 *  on production, each once. A mail that did not go out is tried again on
 *  the next run. */
export async function reportUnheardPeriods(
  env: Env,
  nowMs: number,
): Promise<void> {
  if (deploymentEnvironment(env) !== 'PRODUCTION') return
  const periods = await unheardPeriods(
    env,
    new Date(nowMs - UNHEARD_AFTER_MS).toISOString(),
    REPORTED_AT_ONCE,
  )
  if (periods.length === 0) return
  const count =
    periods.length === 1 ? '1 purchase' : `${periods.length} purchases`
  const sent = await alertOwnerInTime(
    env,
    `${count} had to be looked up at RevenueCat`,
    [
      "The app found a paid period on a singer's phone that this server had not heard of. The server asked RevenueCat and gave the singer the songs. Hours later, no webhook for that singer and period has come.",
      '',
      'The webhook is likely wrong or off. Check it in RevenueCat, under Integrations, before the next purchase. If a mail about a purchase for an account that is not here came too, start with that one: it can be the same purchase under another name.',
      '',
      'Store transactions:',
      ...periods.map(
        ({ transaction, paidAt }) => `${transaction}, given at ${paidAt}`,
      ),
    ],
  )
  if (sent) await periodsReported(env, periods)
}
