// ============================================================
// A voiceprint that travelled — link building and link reading
// ============================================================
//
// The Mirror's share card is generated ~310 times a month and used to
// send people to the *generic* Mirror page, where a recipient found an
// empty instrument asking them to sing. They came to look at what they
// were sent, not to perform, and they left in about three seconds.
//
// So a share link now carries the voiceprint itself. The payload is
// self-contained rather than a short id on purpose: short ids in
// SHARE_STORE expire after 60 days (src/share-handler.ts) and a
// voiceprint is a keepsake — a link someone opens next year should
// still open. See docs/plans/voiceprint-share-link.md.

import { fetchWithDeadline } from '@/db/api-fetch'
import { midiToNoteNameOctave } from '@/lib/note-utils'
import type { VoiceprintShareData } from '@/lib/share-codec'
import { decodeSharePayload, encodeVoiceprintForShare } from '@/lib/share-codec'
import { PUBLIC_ORIGIN, shareOrigin } from '@/lib/share-origin'

/** The card an unfurl shows is square, this many pixels a side. One number
 *  for the three places that have to agree on it: the app draws it, the
 *  store refuses anything else, and the tags declare it to the crawler. */
export const OG_CARD_SIZE = 1080

/**
 * Where a link carrying a voiceprint should point.
 *
 * The Mirror on the public site, or on the staging site it was made on
 * (share-origin.ts). Here a staging link has a second reason to stay at home:
 * the card is stored beside the page that uploaded it, so a link sent off to
 * the public site would unfurl without it.
 */
export function voiceprintShareBase(
  here?: Pick<Location, 'hostname' | 'origin'>,
): string {
  return `${shareOrigin(here)}/mirror`
}

/** Kept fixed so card-driven traffic stays one series in GA4, continuous
 *  with the sessions recorded before the payload existed. Deliberately not
 *  a paid-campaign tag: a card reaching someone through a friend is
 *  organic, whoever seeded it. */
const SHARE_TAG = 'utm_source=voiceprint&utm_medium=share'

/** The query parameter carrying the encoded voiceprint. */
export const VOICEPRINT_PARAM = 'v'

/** The query parameter naming the stored card an unfurl should use. */
export const OG_CARD_PARAM = 'og'

/** The tagged Mirror URL with no voiceprint attached — what a card shares
 *  when there is nothing to carry. The single definition of this string;
 *  `card-renderer` re-exports it rather than keeping its own copy. */
export const MIRROR_SHARE_URL = `${PUBLIC_ORIGIN}/mirror?${SHARE_TAG}`

const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'

/**
 * A fresh id for a card this device is about to upload.
 *
 * Chosen here rather than asked of the server, so that the share sheet
 * opens on the same tap that produced it — Safari only honours a share
 * that begins inside the gesture, and a round trip would land outside it.
 * Ten base62 characters, the same shape and entropy as a share id.
 */
export function newOgCardId(): string {
  const bytes = new Uint8Array(10)
  // `globalThis.` on purpose: the bare global is on the restricted list,
  // and this module is read by the worker as well as the browser.
  globalThis.crypto.getRandomValues(bytes)
  let id = ''
  for (let i = 0; i < 10; i++) id += BASE62[bytes[i] % 62]
  return id
}

/**
 * Store the card so the link unfurls as itself.
 *
 * Deliberately not awaited by its callers: the share sheet must never wait
 * on the network, and a failed upload costs only a stock unfurl. Errors are
 * swallowed here rather than left to an unowned tail — a rejected
 * fire-and-forget fetch outliving its test file fails an otherwise green
 * run.
 */
export function uploadOgCard(id: string, card: Blob): void {
  // The site worker's own route (src/og-card-handler.ts), not the API. Its
  // deadline grows with the picture, which the worker takes up to 1 MB of:
  // at 64 kbit/s a few hundred kilobytes need more than a write's 20 s.
  void fetchWithDeadline(
    `/api/og/card/${id}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': card.type },
      body: card,
    },
    { siteWorker: true },
  ).catch(() => {
    // Nothing to do and nothing to tell the singer: the link still works.
  })
}

/**
 * Whether this link asks for that card. A take with nothing worth encoding
 * shares the bare Mirror URL, which names no card — and a card stored for a
 * link that does not mention it has left the device for nothing.
 */
export function linkNamesCard(link: string, id: string): boolean {
  return link.includes(`&${OG_CARD_PARAM}=${id}&`)
}

export interface ShareableVoiceprint {
  lowMidi?: number | null
  highMidi?: number | null
  semitones?: number | null
  accuracy?: number | null
  steadiness?: number | null
}

/**
 * Build the link that opens this voiceprint for whoever receives it.
 * Falls back to the bare tagged Mirror URL when there is nothing worth
 * encoding, so a caller never has to decide whether it has enough data.
 */
export function voiceprintShareUrl(
  summary: ShareableVoiceprint | null | undefined,
  twin?: string | null,
  displayName?: string | null,
  ogCardId?: string | null,
): string {
  if (summary == null) return MIRROR_SHARE_URL

  const encoded = encodeVoiceprintForShare(summary, twin, displayName)
  // A payload the decoder would reject is worse than no payload: it would
  // open the recipient on an error instead of the ordinary invitation.
  if (decodeSharePayload(encoded) == null) return MIRROR_SHARE_URL

  // `og` names the stored card the link should unfurl with. It is only a
  // picture: the voiceprint itself travels in `v`, so a link whose card has
  // expired still opens on the right take.
  const card =
    ogCardId != null && ogCardId !== '' ? `&${OG_CARD_PARAM}=${ogCardId}` : ''

  return `${voiceprintShareBase()}?${VOICEPRINT_PARAM}=${encoded}${card}&${SHARE_TAG}`
}

/**
 * Read a shared voiceprint out of a location. Accepts the query string the
 * links above produce. Returns null for an absent, malformed, or
 * wrong-type payload — every one of which means "show the ordinary
 * Mirror", never an error screen.
 */
export function parseVoiceprintLink(
  search: string,
): VoiceprintShareData | null {
  let encoded: string | null
  try {
    encoded = new URLSearchParams(search).get(VOICEPRINT_PARAM)
  } catch {
    return null
  }
  if (encoded == null || encoded === '') return null

  const payload = decodeSharePayload(encoded)
  if (payload == null || payload.t !== 'voiceprint') return null

  return payload.d as VoiceprintShareData
}

/**
 * The headline a link gets where it is posted: "David Bowie is Marko's voice
 * twin", or whatever of that it carries.
 *
 * It speaks for the sender ("my voice twin"), and in English to everybody: a
 * preview is written by the site's worker, for a chat whose readers' language
 * nobody knows. The page that the link opens tells the reader about the
 * sender, in the reader's language (`theirTitle` in
 * features/mirror/shared-voiceprint-words.ts).
 */
export function sharedVoiceprintTitle(data: VoiceprintShareData): string {
  const name = data.n
  const twin = data.tw
  const named = name != null && name !== ''
  if (twin != null && twin !== '') {
    return named
      ? `${twin} is ${name}'s voice twin`
      : `${twin} is my voice twin`
  }
  return named ? `${name}'s voiceprint` : 'A voiceprint'
}

/**
 * The two ends of the range by name: C3 and D5. Null when the payload carried
 * no range, since a take can measure accuracy without completing the glide.
 */
export function sharedRange(
  data: VoiceprintShareData,
): { low: string; high: string } | null {
  if (data.lo == null || data.hi == null) return null
  // Rounded because a link is something anyone can write: a note is named by
  // indexing twelve names, and 60.5 indexes none of them.
  return {
    low: midiToNoteNameOctave(Math.round(data.lo)),
    high: midiToNoteNameOctave(Math.round(data.hi)),
  }
}

/** The range, as a preview says it: "C3 to D5". */
export function sharedRangeNotes(data: VoiceprintShareData): string | null {
  const range = sharedRange(data)
  return range === null ? null : `${range.low} to ${range.high}`
}

/** A span in whole octaves and the semitones over them; null for none. */
export function spanParts(
  semitones: number | null | undefined,
): { octaves: number; semitones: number } | null {
  if (semitones == null || !Number.isFinite(semitones) || semitones <= 0) {
    return null
  }
  return {
    octaves: Math.floor(semitones / 12),
    semitones: Math.round(semitones % 12),
  }
}

/**
 * A semitone count in the words a preview uses: "2 octaves + 2 semitones".
 * Exact octaves drop the remainder, and a single unit is singular, because
 * "1 octaves + 1 semitones" is the kind of detail that makes a shared card
 * look automated.
 */
export function formatSpan(
  semitones: number | null | undefined,
): string | null {
  const span = spanParts(semitones)
  if (span === null) return null
  const plural = (n: number, word: string): string =>
    `${n} ${word}${n === 1 ? '' : 's'}`

  if (span.octaves === 0) return plural(span.semitones, 'semitone')
  if (span.semitones === 0) return plural(span.octaves, 'octave')
  return `${plural(span.octaves, 'octave')} + ${plural(span.semitones, 'semitone')}`
}
