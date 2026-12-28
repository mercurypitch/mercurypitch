// ============================================================
// Party page helpers — shared DOM/storage/socket primitives for karaoke party
// ============================================================
//
// Re-exports Chromium 53 safe helpers from workers/party-shared and binds
// connectParty to the karaoke party's /api/party/<code> endpoints.

import type { RoomConnection, RoomHandlers, } from '../../party-shared/client/socket'
import { connectRoom } from '../../party-shared/client/socket'
import type { ClientMessage, ServerMessage } from '../src/protocol'

export {
  byId,
  escapeHtml,
  formatCode,
  isPhone,
  loadScript,
  movesLess,
  onceDrawn,
  randomHex,
  setHtml,
  setText,
  store,
} from '../../party-shared/client/dom'

export type PartyHandlers = RoomHandlers<ServerMessage>

export interface PartyConnection {
  send(message: ClientMessage): boolean
}

/** One reconnecting socket to the karaoke party room. */
export function connectParty(
  code: string,
  handlers: PartyHandlers,
): PartyConnection {
  const room: RoomConnection<ClientMessage> = connectRoom(
    `/api/party/${code}/ws`,
    `/api/party/${code}`,
    handlers,
  )
  return { send: room.send }
}
