// ============================================================
// The launch offer in the app: its lines, and what this browser remembers
// ============================================================
//
// GET /api/billing/me says where the account stands (LaunchOffer,
// workers/db-worker/src/offer-rules.ts): use all of the launch credits by a
// day, and the next pack comes with extra credits. Earned, the reward does
// not expire, so no line here names an end for it (owner decision D4).
//
// The progress block (LaunchOfferProgress) and the reward sheet
// (LaunchOfferRewardSheet) share these lines. The sheet opens once per
// account in this browser; the progress counts as seen once a page session.
// "See the packs" asks Settings › Credits to open at the packs.

import { createSignal } from 'solid-js'
import { currentAccountId } from '@/db/services/auth-service'
import type { LaunchOffer } from '@/db/services/billing-service'
import { trackEvent } from '@/lib/analytics'
import { offerDay } from '@/lib/launch-gift-copy'
import { LAUNCH_OFFER } from '@/lib/launch-offer.messages'

// The day is formatted where the gift's offer line formats it, so the line
// before the claim and the progress after it name the same day alike.
export { offerDay }

/** While the window is open: what to do, by when, and what it earns. The
 *  gift's own line (LAUNCH_GIFT.offer) says "credit pack": who reads that one
 *  has not met the packs yet. */
export function offerProgressLine(offer: LaunchOffer): string {
  return LAUNCH_OFFER.progress(offer.bonusCredits, {
    goal: offer.goal,
    day: offerDay(offer.deadline),
  })
}

/** Once it is earned. */
export function offerRewardLine(offer: LaunchOffer): string {
  return LAUNCH_OFFER.reward(offer.bonusCredits)
}

/** The offer when there is something to show of it: counting, or earned and
 *  waiting for a pack. Used and lapsed offers say nothing. */
export function offerToShow(
  offer: LaunchOffer | null | undefined,
): LaunchOffer | null {
  return offer?.state === 'counting' || offer?.state === 'unlocked'
    ? offer
    : null
}

let progressCounted = false

/** Count the progress block as seen, once a page session. */
export function countProgressView(): void {
  if (progressCounted) return
  progressCounted = true
  trackEvent('offer_progress_view')
}

const SEEN_KEY = 'mp.launchOffer.rewardSeen.v1'

function seenAccounts(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]') as unknown
    return Array.isArray(raw)
      ? raw.filter((id): id is string => typeof id === 'string')
      : []
  } catch {
    return []
  }
}

/** Whether the account signed in here has had its reward sheet. */
export function rewardSheetSeen(): boolean {
  const account = currentAccountId()
  return account !== null && seenAccounts().includes(account)
}

/** The sheet opened for the account signed in here: never again. */
export function markRewardSheetSeen(): void {
  const account = currentAccountId()
  if (account === null) return
  try {
    const seen = seenAccounts().filter((id) => id !== account)
    localStorage.setItem(
      SEEN_KEY,
      JSON.stringify([...seen, account].slice(-20)),
    )
  } catch {
    // Storage blocked: the sheet may open again next visit. Nothing breaks.
  }
}

const PACKS_KEY = 'mp.launchOffer.showPacks.v1'

function storedPacksAsk(): boolean {
  try {
    return sessionStorage.getItem(PACKS_KEY) === '1'
  } catch {
    return false
  }
}

// Kept in this tab's session storage as well, because Karaoke Night hands
// the singer to another page: the app reads the ask when it loads.
const [packsAsked, setPacksAsked] = createSignal(storedPacksAsk())

/** Whether "See the packs" is waiting for Settings › Credits to show them. */
export { packsAsked }

// A pack somebody already chose, on this page only: a page that loads anew
// shows the packs and buys nothing.
let chosenPack: string | null = null

/** "See the packs": Settings › Credits opens at the packs, not at its top,
 *  where the claim card and the processing cards come first. With a pack
 *  chosen, it goes on as that pack's own button does. */
export function askForPacks(pack: string | null = null): void {
  chosenPack = pack
  setPacksAsked(true)
  try {
    sessionStorage.setItem(PACKS_KEY, '1')
  } catch {
    // Storage blocked: a page that stays put still opens at the packs.
  }
}

/** The pack that was chosen with the ask, for whoever answers it: given out
 *  once, so that no later visit to the packs finds it here. */
export function takeChosenPack(): string | null {
  const chosen = chosenPack
  chosenPack = null
  return chosen
}

/** The packs are on screen: the ask is answered, once. */
export function packsShown(): void {
  setPacksAsked(false)
  try {
    sessionStorage.removeItem(PACKS_KEY)
  } catch {
    // Nothing to clear.
  }
}
