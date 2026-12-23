// ── An erased account's customer at RevenueCat ───────────────────────
//
// The app signs the store in with the account's own id
// (apps/mercurypitch/src/shell/karaoke-subscription.ts), so RevenueCat keeps
// that customer's purchases, and their history, under the id. Once the
// account is erased (auth.ts › handleDeleteMe), this asks RevenueCat to
// delete the customer too, through REST API v2: DELETE
// /v2/projects/{project}/customers/{id}, with the secret key
// (customer_information:customers:read_write). RevenueCat queues the
// deletion, and answers 404 for a customer it never had, which is most
// accounts.
//
// Deleting the customer cancels nothing. Apple or Google bills a store
// subscription until the person cancels it with them, which is why the app
// and delete-account.html say to cancel first.
//
// Best effort, and bounded. The account is already gone when this runs, so
// nothing here changes the deletion's answer. A failure, a timeout or a
// network error is logged, and the owner gets one mail with the id, to delete
// the customer by hand. The call and the mail each have a deadline
// (deadline.ts), so a deletion waits on this OUTBOUND_DEADLINE_MS twice at
// most. With the key or the project id unset, nothing is asked at all.

import type { Env } from './auth'
import { OUTBOUND_DEADLINE_MS, withinDeadline } from './deadline'
import { mailSender, sendBillingAlert } from './email'

export const REVENUECAT_API = 'https://api.revenuecat.com/v2'

/** What became of the customer: deleted (queued at RevenueCat), absent
 *  (RevenueCat never had it), not configured (nothing was asked), or failed
 *  (the owner was mailed). */
export type CustomerOutcome = 'deleted' | 'absent' | 'not configured' | 'failed'

/** RevenueCat's answer, a failure as the owner's mail puts it. */
type Answer = 'deleted' | 'absent' | { failed: string }

/** The owner alert (BILLING_ALERT_EMAIL), given up on after the deadline:
 *  for a caller whose own answer must not wait on the mail service. False
 *  when it was not sent in time, though a late one may still arrive. Never
 *  throws. */
export function alertOwnerInTime(
  env: Env,
  subject: string,
  lines: string[],
): Promise<boolean> {
  return withinDeadline(OUTBOUND_DEADLINE_MS, false, () =>
    sendBillingAlert(
      { apiKey: env.RESEND_API_KEY, from: env.EMAIL_FROM },
      env.BILLING_ALERT_EMAIL ?? '',
      subject,
      lines,
      mailSender(env),
    ).catch(() => false),
  )
}

/** Ask RevenueCat to delete the customer named by an erased account's id.
 *  Never throws. */
export async function forgetRevenueCatCustomer(
  env: Env,
  userId: string,
): Promise<CustomerOutcome> {
  const key = env.REVENUECAT_SECRET_KEY?.trim() ?? ''
  const project = env.REVENUECAT_PROJECT_ID?.trim() ?? ''
  if (key === '' || project === '') {
    console.info(
      `[revenuecat] customer ${userId} kept: no REST key or project configured`,
    )
    return 'not configured'
  }

  const answer = await withinDeadline<Answer>(
    OUTBOUND_DEADLINE_MS,
    { failed: `timed out after ${OUTBOUND_DEADLINE_MS / 1000} s` },
    (signal) => askToDelete(key, project, userId, signal),
  )
  if (typeof answer === 'string') {
    console.info(
      answer === 'deleted'
        ? `[revenuecat] customer ${userId}: deletion queued`
        : `[revenuecat] customer ${userId}: none to delete`,
    )
    return answer
  }

  console.error(`[revenuecat] customer ${userId} not deleted: ${answer.failed}`)
  await alertOwnerInTime(env, 'RevenueCat customer not deleted', [
    'An account was erased, and RevenueCat did not confirm deleting its customer.',
    '',
    `Customer: ${userId}`,
    `Answer: ${answer.failed}`,
    '',
    "Delete it by hand on the customer's page in the RevenueCat dashboard.",
  ])
  return 'failed'
}

async function askToDelete(
  key: string,
  project: string,
  userId: string,
  signal: AbortSignal,
): Promise<Answer> {
  try {
    const response = await fetch(
      `${REVENUECAT_API}/projects/${encodeURIComponent(project)}/customers/${encodeURIComponent(userId)}`,
      {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${key}` },
        signal,
      },
    )
    if (response.ok) return 'deleted'
    if (response.status === 404) return 'absent'
    return { failed: `HTTP ${response.status}` }
  } catch {
    return { failed: 'network error' }
  }
}
