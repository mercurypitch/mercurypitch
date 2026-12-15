// ============================================================
// App funnel instrumentation — product-usage counters.
//
// The app-side twin of src/features/mirror/funnel.ts: anonymous
// random clientId, events beaconed to the db-worker
// (POST /api/mirror/event → mirrorEvents table, shared with the
// Voice Mirror funnel), and everything degrades silently when no
// API is configured (pure-local dev, tour builds). Events carry
// no payload — counts only, no PII, no scores.
// ============================================================

import { fetchWithDeadline } from '@/db/api-fetch'
import { API_BASE_URL } from '@/lib/defaults'
import { funnelEventBody, trackFunnelTags } from '@/lib/funnel'
import type { AppFunnelEventName } from '@/lib/funnel-event-catalog'
import { usageCountsOn } from '@/lib/usage-counts'

export type AppFunnelEvent = AppFunnelEventName

const APP_OPEN_SENT_KEY = 'mp.analytics.appOpenSent.v1'

/** app_open counts browser sessions, not renders/reloads. */
function alreadySentThisSession(): boolean {
  try {
    if (sessionStorage.getItem(APP_OPEN_SENT_KEY) === '1') return true
    sessionStorage.setItem(APP_OPEN_SENT_KEY, '1')
    return false
  } catch {
    return false
  }
}

function beacon(event: AppFunnelEvent): void {
  if (API_BASE_URL === undefined || API_BASE_URL === '') return
  const url = `${API_BASE_URL}/api/mirror/event`
  // One body shape for every transport — acquisition included. See
  // funnelEventBody for why it is not built here.
  const payload = funnelEventBody(event)
  try {
    // NOT navigator.sendBeacon: it is always credentialed, and the worker
    // answers CORS with a wildcard origin — the browser then drops the
    // request after a passing preflight while sendBeacon still reports
    // success. keepalive fetch with credentials omitted survives page
    // unloads (checkout_start fires right before the Stripe redirect)
    // and is compatible with the wildcard.
    // Through the API's helper: a deadline, and while the API is out of reach
    // the event is not sent at all (api-fetch.ts), since it could not arrive.
    void fetchWithDeadline(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
      credentials: 'omit',
    }).catch(() => undefined)
  } catch {
    // Telemetry must never break the product.
  }
}

export function trackEvent(event: AppFunnelEvent): void {
  // Off (usage-counts.ts): not sent, and app_open is not marked as sent.
  if (!usageCountsOn()) return
  if (event === 'app_open' && alreadySentThisSession()) return
  console.info('[funnel]', event)
  beacon(event)
  // No Ads conversion for app events (app_open's action is fired by the
  // Mirror's cta_app_click, where the click is attributable) — but GA4
  // still gets the event, which is what in-app audiences are built from.
  trackFunnelTags(event)
}
