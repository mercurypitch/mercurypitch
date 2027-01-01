// ============================================================
// One song: the visitor's own song, its ways and their prices (pure)
// ============================================================
//
// The last stop. What the rooms did with our song, MercuryPitch does with
// theirs: on this device for free, or on our servers for credits. The prices
// are the server's, never written down here, and a way whose price is not
// known is not offered with one.

import { creditCosts } from '@/components/billing/credit-cost-model'
import type { Pricing, PricingPlan } from '@/db/services/billing-service'
import type { Instrument } from './rooms'
import type { SongPart } from './song-parts'

const TWO: readonly SongPart[] = ['voice', 'band']
const SIX: readonly SongPart[] = [
  'voice',
  'drums',
  'bass',
  'guitar',
  'piano',
  'rest',
]

/** On this device; on our servers in voice and band; in all its parts. */
export type WayId = 'here' | 'studio' | 'parts'

export interface Way {
  id: WayId
  /** What one song costs; 0 on this device. */
  credits: number
}

export const partsIn = (way: WayId | undefined): readonly SongPart[] =>
  way === 'parts' ? SIX : TWO

/** What is muted as a way is picked: in all its parts, the one they played. */
export const mutedAtFirst = (
  way: WayId,
  played: Instrument,
): ReadonlySet<SongPart> => new Set(way === 'parts' ? [played] : [])

/** A pack of credits that can be bought, at a price. */
export type Pack = PricingPlan & { amount: number; credits: number }

/** The packs on sale, from the smallest up. */
export function packsOnSale(pricing: Pricing | null): readonly Pack[] {
  return (pricing?.packs ?? [])
    .filter(
      (pack): pack is Pack =>
        pack.purchasable && (pack.amount ?? 0) > 0 && (pack.credits ?? 0) > 0,
    )
    .sort((one, other) => one.amount - other.amount)
}

/** How many songs a pack is for. A very long one costs more, so the page
 *  says "up to". */
export const songsFrom = (pack: Pack, way: Way): number =>
  way.credits > 0 ? Math.floor(pack.credits / way.credits) : 0

/**
 * The ways for a song of their own. Free comes first, where this device does
 * it (`splitsHere`: an iPhone doesn't). Credits are only spoken of where they
 * can be bought, and a way only with its price.
 */
export function waysFor(
  pricing: Pricing | null,
  splitsHere: boolean,
): readonly Way[] {
  const ways: Way[] = splitsHere ? [{ id: 'here', credits: 0 }] : []
  if (pricing === null || packsOnSale(pricing).length === 0) return ways
  // The same sums as the guide in Settings: a band is split after the voice
  // has been taken out, and costs both.
  const costs = creditCosts(pricing)
  if (costs === null) return ways
  ways.push({ id: 'studio', credits: costs.twoStems })
  if (costs.fullBand !== null)
    ways.push({ id: 'parts', credits: costs.fullBand })
  return ways
}
