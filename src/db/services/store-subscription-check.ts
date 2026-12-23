// ============================================================
// Store subscription check: the app's ask when a webhook may be lost
// ============================================================
//
// The server hears of a store purchase from RevenueCat's webhook, which can
// be late or never come. This has it ask RevenueCat itself. The worker's half
// is workers/db-worker/src/revenuecat-check.ts.

import { API_WRITE_DEADLINE_MS, fetchWithDeadline } from '@/db/api-fetch'
import { getAuthHeaders } from '@/db/services/user-service'
import { API_BASE_URL } from '@/lib/defaults'

/** Have the server ask RevenueCat what this singer holds, for a purchase or
 *  a renewal its webhook has not told it about. What comes of it shows in
 *  fetchBillingMe, so this answers nothing, and a check that fails is the
 *  caller's next read. */
export async function checkStoreSubscription(
  base: string | undefined = API_BASE_URL,
): Promise<void> {
  if (base === undefined || base === '') return
  try {
    await fetchWithDeadline(
      `${base.replace(/\/+$/u, '')}/api/billing/revenuecat/check`,
      { method: 'POST', headers: getAuthHeaders() },
      // Its answer waits on the worker's own ask to RevenueCat.
      { deadlineMs: API_WRITE_DEADLINE_MS },
    )
  } catch {
    // Out of reach: the reads that follow say so.
  }
}
