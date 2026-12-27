// ============================================================
// Party TV mic sign state — decides when the stage shows the mic sign
// ============================================================
//
// Shows only on our own songs, never over or beside a YouTube video.
// Shows 'off' only while the singer on stage has an online phone that can
// offer a microphone; when nobody has a mic to give, returns null so no
// misleading 'Mic off' appears on the TV.

import type { PublicItem, PublicState } from '../src/protocol'
import type { MicSignState } from './stage-api'

export function tvMicSignState(
  party: PublicState | null,
  current: PublicItem | null,
  voice: MicSignState,
  hasWebRtc = typeof RTCPeerConnection === 'function',
): MicSignState | null {
  if (current === null || current.media.kind === 'youtube') return null
  if (!hasWebRtc) return null
  if (voice !== 'off') return voice
  if (party === null) return null
  const singer = party.guests.find((guest) => guest.id === current.guestId)
  if (singer === undefined || !singer.online || singer.canMic === false)
    return null
  return 'off'
}
