// ============================================================
// What our servers ask for one song, in credits
// ============================================================

import { fetchPricing } from '@/db/services/billing-service'
import { audioDurationSecs } from './audio-duration'
import { DEFAULT_PROCESS_REQUEST, uvrLengthFactor } from './uvr-api'

export interface SongPrice {
  credits: number
  /** The song's length couldn't be read, and a long one costs more than this. */
  from: boolean
}

/**
 * The credits that separating `file` into voice and backing costs: a long
 * song costs more than one. Null while the price can't be read. Never rejects.
 */
export async function creditsForSong(file: Blob): Promise<SongPrice | null> {
  try {
    const [pricing, seconds] = await Promise.all([
      fetchPricing(),
      audioDurationSecs(file),
    ])
    const price = pricing?.uvrModelCredits?.[DEFAULT_PROCESS_REQUEST.model!]
    if (price === undefined || !(price > 0)) return null
    return {
      credits: price * uvrLengthFactor(seconds ?? undefined),
      from: seconds === null,
    }
  } catch {
    return null
  }
}
