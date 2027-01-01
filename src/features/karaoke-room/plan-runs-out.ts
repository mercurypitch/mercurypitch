// ============================================================
// Whether the month paid is the subscription's last
// ============================================================
//
// Canceled in the App Store or Google Play, a subscription runs on to the
// end of its month. Our server does not hear of it until that end
// (db-worker revenuecat.ts reads the expiration, not the cancellation), so
// its "renews on" would be false for up to a month. The store knows: the
// shell asks it (`runsOut`, karaoke-subscription.ts).
//
// The answer belongs to the account it was asked for, as the songs do
// (karaoke-songs.ts). While a store that can say has not, no day is named.
// Without one there is nobody to ask, and the server's word stands.

import { createSignal } from 'solid-js'
import { nativeShellApi } from '@/stores/native-shell-store'
import type { PlanDate } from './karaoke-songs'
import { songsOwner } from './karaoke-songs'

interface Said {
  readonly who: string | null
  readonly date: PlanDate
}

const [said, setSaid] = createSignal<Said | null>(null)

/** What the store last said of it. Reactive. */
export function planDate(): PlanDate {
  if (nativeShellApi()?.karaokeSubscription?.runsOut === undefined) {
    return 'renews'
  }
  const known = said()
  return known !== null && known.who === songsOwner() ? known.date : 'unknown'
}

/** Ask the store. What it said before stands when it does not answer. */
export async function askPlanDate(): Promise<void> {
  const ask = nativeShellApi()?.karaokeSubscription?.runsOut
  if (ask === undefined) return
  const who = songsOwner()
  const runsOut = await ask().catch(() => null)
  if (runsOut === null || who !== songsOwner()) return
  setSaid({ who, date: runsOut ? 'ends' : 'renews' })
}

export function resetPlanRunsOutForTests(): void {
  setSaid(null)
}
