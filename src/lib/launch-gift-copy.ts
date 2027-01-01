// ============================================================
// Launch gift copy — how every surface names the free credits
// ============================================================
//
// One gift, named in the same words wherever it is offered, so they live
// once, in launch-gift.messages.ts, and a swap is a one-line change. The
// sentences that still name it in English in their own code take giftCount.
// Read by:
//   - onboarding's Keep card and Keep caption (the Map says it in lines of
//     its own, beats/first-light-map.messages.ts in src/features/onboarding);
//   - the Voice Mirror's account ask (MirrorAccountAsk);
//   - Karaoke Night's signed-out gift line (KaraokeGiftLine);
//   - the promo card in Settings > Credits, for a reader who is signed out
//     (PromoCodeCard; signed in, it counts credits instead);
//   - the password sign-up toast (launch-gift-store's signUpGiftMessage).
// The offer line under the gift (giftOfferLine) is read by the same
// surfaces. The header's Promo pill, whose title has no room for it, has
// giftCount's words in a message of its own (header-account.messages.ts in
// src/components/account), which HeaderAccount.test.tsx holds to these.
// The owner rejected "free Karaoke Night credits": the gift is named by what
// it buys, a song split into voice and band. The count is always the
// server's (promo-store), never a number written into the copy.

import type { FeaturedPromo } from '@/db/services/billing-service'
import { formatDay } from '@/lib/i18n/format'
import { LAUNCH_GIFT } from './launch-gift.messages'

/** The gift's count in words, for the sentences that still stand in the code
 *  in English. One credit is one separation, said plainly: "up to 1 free song
 *  separations" read as a typo (review of PR 977). */
export function giftCount(credits: number): string {
  return credits === 1
    ? '1 free song separation'
    : `up to ${credits} free song separations`
}

/**
 * The launch gift, named by what it buys. A credit splits one song of up to
 * 12 minutes into voice and band on the Cloud GPU; a longer song or a full
 * band split costs more (billing-core `uvrJobCost`), so the count is "up
 * to".
 */
export function giftTitle(credits: number): string {
  return LAUNCH_GIFT.title(credits)
}

/** "23 October": the launch offer's last day, in UTC like its window. The
 *  one format for it, shared with the progress line (launch-offer.ts). */
export function offerDay(deadline: string): string {
  return formatDay(new Date(deadline), {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  })
}

/**
 * Under the gift: what using it earns. The server's terms for a claim made
 * today (GET /api/billing/promo/featured, `offer`), so the count, the day
 * and the bonus are the ones the progress line shows once the gift is
 * claimed. Null when the server states no offer, and once its day is past.
 */
export function giftOfferLine(
  promo: FeaturedPromo,
  now: number = Date.now(),
): string | null {
  const offer = promo.offer
  if (offer === undefined || offer === null) return null
  if (!(now <= Date.parse(offer.deadline))) return null
  return LAUNCH_GIFT.offer(offer.bonusCredits, {
    goal: offer.goal,
    day: offerDay(offer.deadline),
  })
}
