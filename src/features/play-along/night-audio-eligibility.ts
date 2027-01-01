// Night audio eligibility quotes every required stage before permitting preparation.
import { SERVER_MAX_UPLOAD_BYTES } from '@/lib/audio-upload-contract'
import { CAN_TAKE_PAYMENT } from '@/lib/native-build'
import { splitsHere } from '@/lib/splits-here'
import { DEFAULT_PROCESS_REQUEST, UVR_DEFAULT_MULTI_STEM_MODEL, uvrLengthFactor, } from '@/lib/uvr-api'
import type { NightAudioRequest } from './night-music-import'

export interface NightAudioFacts {
  signedIn: boolean
  balance: number | null
  prices: Record<string, number> | null
  duration: number | null
  bytes: number
  existing: boolean
  vocals: boolean
  instrumental: boolean
  band: boolean
  /** Set where a saved song loads whole (browserKeepsFiles): the most bytes
   *  this device can hold at once. */
  memoryLimit?: number
  /** Separated by our servers and paid for, and not on this device yet. */
  paid?: boolean
  issue?: string
}

export interface NightAudioEligibility {
  available: boolean
  message: string
  cost?: number
  recovery?: 'account' | 'credits' | 'retry' | 'cloud'
}

/** What a room loads for one song: 16-bit stereo at 44.1 kHz in every part. */
const PART_BYTES_PER_SECOND = 44_100 * 4
/** Guitar Night plays the voice and five parts, Drum Night the voice, the
 *  backing and the drums it takes out of it (the policies in song-port.ts). */
const PARTS_LOADED: Record<NightAudioRequest['target'], number> = {
  vocals: 2,
  guitar: 6,
  drums: 3,
}

export function nightAudioPartsBytes(
  seconds: number,
  target: NightAudioRequest['target'],
): number {
  return seconds * PART_BYTES_PER_SECOND * PARTS_LOADED[target]
}

export function nightAudioEligibility(
  facts: NightAudioFacts,
  mode: 'local' | 'server',
  target: NightAudioRequest['target'],
): NightAudioEligibility {
  const blocked = (
    message: string,
    recovery?: NightAudioEligibility['recovery'],
  ): NightAudioEligibility => ({ available: false, message, recovery })
  if (facts.issue !== undefined) return blocked(facts.issue, 'retry')
  const band = target !== 'vocals'
  const prepared = band ? facts.band : facts.vocals && facts.instrumental
  if (prepared)
    return {
      available: true,
      cost: 0,
      message: 'Saved parts are ready. No separation or credits needed.',
    }
  if (facts.existing && (!facts.instrumental || (!band && !facts.vocals)))
    return blocked(
      'Saved backing is missing. Prepare it again from the original file in your library.',
    )
  if (
    facts.memoryLimit !== undefined &&
    facts.duration !== null &&
    nightAudioPartsBytes(facts.duration, target) > facts.memoryLimit
  )
    return blocked(
      "A private window can't open a song this long. Open this page in a normal window and add it there.",
    )
  if (mode === 'local') {
    if (band) return blocked('Full-band separation needs Cloud.', 'cloud')
    // Nothing to add: what it makes stands under its button (action.detail).
    return { available: true, cost: 0, message: '' }
  }
  if (facts.paid === true && !band)
    return {
      available: true,
      cost: 0,
      message: 'Our servers have this song ready. It uses no second credit.',
    }
  const tooLarge = !facts.existing && facts.bytes > SERVER_MAX_UPLOAD_BYTES
  // Nobody signs in for a file our servers don't take.
  if (!facts.signedIn && (splitsHere() || !tooLarge))
    return blocked(
      splitsHere()
        ? 'Cloud requires sign-in. Local vocals + backing is free.'
        : 'Cloud requires sign-in.',
      'account',
    )
  if (tooLarge)
    return blocked(
      splitsHere()
        ? 'Cloud limit: 50 MB. Use Local vocals + backing or a smaller file.'
        : 'Our servers take songs of up to 50 MB. Choose a smaller file.',
    )
  if (
    facts.duration === null ||
    !Number.isFinite(facts.duration) ||
    facts.duration <= 0
  )
    return blocked(
      splitsHere()
        ? 'Song length is unavailable. Retry to check the cost, or use Local vocals + backing.'
        : 'Song length is unavailable. Retry to check the cost.',
      'retry',
    )
  const models = [
    ...(!facts.existing &&
    facts.paid !== true &&
    (!facts.vocals || !facts.instrumental)
      ? [DEFAULT_PROCESS_REQUEST.model!]
      : []),
    ...(band ? [UVR_DEFAULT_MULTI_STEM_MODEL] : []),
  ]
  const prices = models.map((model) => facts.prices?.[model])
  if (
    facts.balance === null ||
    !Number.isFinite(facts.balance) ||
    prices.some(
      (cost) => cost === undefined || !Number.isFinite(cost) || cost <= 0,
    )
  )
    return blocked(
      'Pricing or balance unavailable. Retry to check the cost.',
      'retry',
    )
  const cost =
    prices.reduce<number>((sum, price) => sum + price!, 0) *
    uvrLengthFactor(facts.duration)
  if (facts.balance < cost)
    return {
      ...blocked(
        `This needs ${cost} credits; you have ${facts.balance}.`,
        CAN_TAKE_PAYMENT ? 'credits' : undefined,
      ),
      cost,
    }
  return {
    available: true,
    cost,
    message: `Estimated ${cost} credits${models.length > 1 ? ' total for both stages' : ''} · ${facts.balance} available. Server confirms final cost.`,
  }
}
