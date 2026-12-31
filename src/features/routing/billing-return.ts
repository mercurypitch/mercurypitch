// ============================================================
// Back from the checkout: what the page says, and what it waits for
// ============================================================
//
// The router has already opened Settings when this runs (useHashRouter.ts,
// the `billing` route). The credits of a purchase arrive by webhook, which
// can trail the redirect, so this watches the balance until the amount the
// checkout expected is there, and says so when it is not: a webhook that
// failed in silence once left buyers with a success notice over an unchanged
// balance.
//
// The website's alone, and so are its messages: no address opens the app, and
// a credit is not sold there.

import { takeExpectedCredits } from '@/db/services/billing-service'
import { flushPendingPurchase } from '@/lib/consent'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { refreshBalance, waitForCreditGrant } from '@/stores/billing-store'
import { showNotification } from '@/stores/notifications-store'
import { BILLING_RETURN } from './billing-return.messages'

/** The one notice a return from the checkout has: a later one replaces it. */
const CHANNEL = 'billing-return'

/** Says how a checkout ended, and follows the balance after a purchase. */
export function handleBillingReturn(
  outcome: 'success' | 'cancel',
  kind: 'credits' | 'donation' = 'credits',
): void {
  if (IS_NATIVE_BUILD) return
  if (kind === 'donation') {
    // Donations buy no credits, so there is nothing to poll for and no
    // credits_purchase ads conversion to fire (a custom amount has no
    // client-known value anyway). The supporter entitlement lands via the
    // same webhook; refreshing the balance re-fetches /billing/me with it.
    if (outcome === 'success') {
      showNotification(BILLING_RETURN.donated, 'success', { channel: CHANNEL })
      refreshBalance()
      window.setTimeout(refreshBalance, 3000)
    } else {
      showNotification(BILLING_RETURN.donationCancelled, 'info')
    }
    return
  }
  if (outcome === 'cancel') {
    showNotification(BILLING_RETURN.checkoutCancelled, 'info')
    return
  }
  showNotification(BILLING_RETURN.paid, 'success', { channel: CHANNEL })
  // Fire the Google Ads credits_purchase conversion (with the stashed EUR
  // value). Dedup-safe: only fires once per checkout.
  flushPendingPurchase()
  const expectedMin = takeExpectedCredits()
  if (expectedMin == null) {
    // No stash (storage blocked, or a checkout started elsewhere): fall back
    // to blind refreshes, since we cannot tell what balance to expect.
    refreshBalance()
    window.setTimeout(refreshBalance, 3000)
    window.setTimeout(refreshBalance, 10000)
    return
  }
  void waitForCreditGrant(expectedMin).then((arrived) => {
    if (arrived) {
      showNotification(BILLING_RETURN.creditsAdded, 'success', {
        channel: CHANNEL,
      })
    } else {
      showNotification(BILLING_RETURN.creditsLate, 'warning', {
        channel: CHANNEL,
        durationMs: 15000,
      })
    }
  })
}
