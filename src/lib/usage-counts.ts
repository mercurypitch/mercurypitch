// ============================================================
// Usage counts — the singer's switch for the app's anonymous counts
// ============================================================
//
// Every funnel transport asks here before it counts anything: createFunnel
// (funnel.ts: the onboarding's steps, the tours, the Mirror), trackEvent
// (analytics.ts: app_open, signup and the rest of the app's events), and the
// Karaoke Night and Glass funnels. Off, a count is dropped where it is made:
// not logged, not sent, not handed to a tag. Nothing waits to be sent later.
// Each transport makes its one request at the moment it counts, so a count
// made while the switch is off is never requested, then or after it goes
// back on.
//
// The choice is this device's, kept in localStorage under a key the account
// settings sync never carries (settings-service.ts syncs only `pitchperfect_`
// keys): a phone turned off says nothing about another. Absent means on, as
// the app counted before the switch existed. The native app's Settings
// (Privacy) is the only place that writes it; the web app has no switch, so
// it counts as it always has. A phone may clear localStorage, so the native
// app keeps a second copy of the answer in the storage port and puts it back
// at start (apps/mercurypitch, shell/settings/usage-counts-keeper.ts).
//
// A signal holds the session's answer, so a phone whose storage refuses the
// write still keeps the choice until the app closes.

import type { Accessor, Setter } from 'solid-js'
import { createSignal } from 'solid-js'

export const USAGE_COUNTS_KEY = 'mp.usageCounts.v1'

let choice: { on: Accessor<boolean>; set: Setter<boolean> } | null = null

/** What this device keeps: on unless it says off. */
function stored(): boolean {
  try {
    return localStorage.getItem(USAGE_COUNTS_KEY) !== 'off'
  } catch {
    return true
  }
}

function state(): { on: Accessor<boolean>; set: Setter<boolean> } {
  if (choice === null) {
    const [on, set] = createSignal(stored())
    choice = { on, set }
  }
  return choice
}

/** Whether the app may count anything. Reactive inside a Solid scope. */
export function usageCountsOn(): boolean {
  return state().on()
}

/** The singer's answer: kept on this device, and in force at once. */
export function setUsageCountsOn(next: boolean): void {
  state().set(next)
  try {
    localStorage.setItem(USAGE_COUNTS_KEY, next ? 'on' : 'off')
  } catch {
    // Storage refused: the session still holds the choice.
  }
}

/** Test seam: forget the session's answer, as a relaunch does. */
export function resetUsageCountsForTests(): void {
  choice = null
}
