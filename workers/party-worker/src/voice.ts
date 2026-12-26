// ============================================================
// Party voice — how the singer's phone and the TV find each other
// ============================================================
//
// The phone of the one on stage can be the microphone. Its pitch goes straight
// to the TV, or over Cloudflare's relay where the two find no direct way
// (song-relay.ts). The room hears only the final score.

import type { PartyEnv } from './env'
import { MAX_SIGNAL_CHARS, text, tryOf } from './messages'
import type { PartyState, QueueItem } from './party-core'
import type { ClientMessage, ServerMessage } from './protocol'
import { readAttachment } from './screens'
import { borrowRelay } from './song-relay'

/** From the tap to the end of the song, with a pause or two in between. */
const LEND_SECONDS = 1200

/** What it needs of the room. */
export interface VoiceRoom {
  readonly env: PartyEnv
  screens(): WebSocket[]
  send(screen: WebSocket, message: ServerMessage): void
}

/** The song on stage, if that is the one. */
function onStage(party: PartyState, itemId: string): QueueItem | null {
  const song = party.current
  return song?.id === itemId ? song : null
}

/** Whether a screen is a phone of the one who sings this. */
function isSingers(screen: WebSocket, { guestId }: QueueItem): boolean {
  const page = readAttachment(screen)
  return page.role === 'guest' && page.guestId === guestId
}

/** Passes the phone's offer on to the TV, or the TV's answer to the phone. */
export function passVoice(
  room: VoiceRoom,
  from: WebSocket,
  party: PartyState,
  msg: Extract<ClientMessage, { t: 'voice' }>,
): void {
  const itemId = text(msg.itemId)
  const song = onStage(party, itemId)
  if (song === null) return
  const sdp = text(msg.sdp, MAX_SIGNAL_CHARS)
  const wait = tryOf({ n: msg.wait })
  const word: ServerMessage = { t: 'voice', itemId, n: tryOf(msg), sdp, wait }
  const screens = room.screens()
  const sender = readAttachment(from)
  if (sender.role === 'guest' && isSingers(from, song)) {
    // The answer goes to the page that asked last, if the singer has two.
    for (const screen of screens) {
      const page = readAttachment(screen)
      if (page.role === 'tv') room.send(screen, word)
      else if (page.role === 'guest' && page.sings !== undefined)
        screen.serializeAttachment({ ...page, sings: undefined })
    }
    from.serializeAttachment({ ...sender, sings: itemId })
  } else if (sender.role === 'tv') {
    const phone = screens.find((screen) => {
      const page = readAttachment(screen)
      return page.role === 'guest' && page.sings === itemId
    })
    if (phone !== undefined) room.send(phone, word)
  }
}

/** Lends the singer's phone and the TV the relay, or tells the phone that
 * there is none. Whether the party's count has changed. */
export async function lendVoiceRelay(
  room: VoiceRoom,
  phone: WebSocket,
  party: PartyState,
  msg: Extract<ClientMessage, { t: 'voiceRelay' }>,
): Promise<boolean> {
  const itemId = text(msg.itemId)
  const song = onStage(party, itemId)
  if (song === null || !isSingers(phone, song)) return false
  /** The TV that listens, as long as this song is on. */
  const listener = (): WebSocket | undefined =>
    party.current === song && song.media.kind !== 'youtube'
      ? room.screens().find((screen) => {
          const page = readAttachment(screen)
          return page.role === 'tv' && page.receives === true
        })
      : undefined
  const lent =
    listener() === undefined
      ? null
      : await borrowRelay(room.env, party, song, LEND_SECONDS)
  // The song may be over by now, and the TV's page gone.
  const tv = listener()
  const servers = tv === undefined ? null : lent
  // The TV first: it needs its end of it for the phone's next offer.
  if (tv !== undefined && servers !== null)
    room.send(tv, { t: 'voiceRelay', itemId, servers })
  room.send(phone, { t: 'voiceRelay', itemId, servers })
  return lent !== null
}
