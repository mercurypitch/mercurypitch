// ============================================================
// What a way to separate a song costs, on its card
// ============================================================

import type { PricingPlan } from '@/db/services/billing-service'
import { formatPrice } from '@/lib/price-format'
import { PRICING_PANEL } from './pricing-panel.messages'

/** The price of a separation tier. Tiers cost CREDITS per song, not money:
 *  a live one has no `amount` and has `credits`, which formatPrice alone would
 *  call "Soon". So a tier with credits says how many, and formatPrice has the
 *  rest: the free tier (amount 0), one priced in money, and one that is not
 *  launched (neither, "Soon"). The unit behind it is the panel's to draw. */
export function formatTierPrice(
  plan: Pick<PricingPlan, 'amount' | 'credits' | 'currency'>,
): string {
  if (plan.amount == null && plan.credits != null) {
    return PRICING_PANEL.cost(plan.credits)
  }
  return formatPrice(plan.amount, plan.currency)
}
