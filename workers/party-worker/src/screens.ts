// ============================================================
// Party screens — what the room notes about a TV or a phone
// ============================================================

import type { Actor } from './party-core'
import type { SaidTime } from './song-time'

/** Kept on the screen's socket, where it outlasts the room's sleep. */
export type Attachment =
  | { role: 'pending' }
  /** originalOf: the song on stage whose original singer it has. time: where
   * it last said the song stands. */
  | {
      role: 'tv'
      /** The song on stage that nobody sings in. */
      noVocalsOf?: string
      ready?: boolean
      behind?: boolean
      receives?: boolean
      after?: boolean
      scoreboard?: boolean
      originalOf?: string
      time?: SaidTime
    }
  /** songIds: the phone songs this page can send. sings: the song it last
   * offered to be the microphone for. canMic: false when this browser has no
   * microphone or WebRTC to offer the TV. */
  | {
      role: 'guest'
      guestId: string
      songIds?: string[]
      sings?: string
      canMic?: boolean
    }

export function readAttachment(ws: WebSocket): Attachment {
  return (
    (ws.deserializeAttachment() as Attachment | null) ?? { role: 'pending' }
  )
}

/** A TV has a song on stage that nobody sings in, or one with a singer ('').
 * `tell` is called when that is news. */
export function noteNoVocals(
  ws: WebSocket,
  itemId: string,
  tell: () => void,
): void {
  const tv = readAttachment(ws)
  if (tv.role !== 'tv' || (tv.noVocalsOf ?? '') === itemId) return
  ws.serializeAttachment({ ...tv, noVocalsOf: itemId } satisfies Attachment)
  tell()
}

/** Whether a page is a phone that has this song. */
export function canSend(page: Attachment, songId: string): boolean {
  return page.role === 'guest' && page.songIds?.includes(songId) === true
}

/** Constant-time token comparison for host/TV room secrets. */
export function sameToken(given: string, expected: string): boolean {
  if (given.length !== expected.length || expected === '') return false
  let diff = 0
  for (let i = 0; i < given.length; i += 1) {
    diff |= given.charCodeAt(i) ^ expected.charCodeAt(i)
  }
  return diff === 0
}

/** Actor identity derived from a joined WebSocket attachment. */
export function actorOf(attachment: Attachment): Actor | null {
  if (attachment.role === 'tv') return { kind: 'tv' }
  if (attachment.role === 'guest') {
    return { kind: 'guest', guestId: attachment.guestId }
  }
  return null
}
