// ============================================================
// Party screens — what the room notes about a TV or a phone
// ============================================================

/** Kept on the screen's socket, where it outlasts the room's sleep. */
export type Attachment =
  | { role: 'pending' }
  /** originalOf: the song on stage whose original singer it has. */
  | {
      role: 'tv'
      ready?: boolean
      behind?: boolean
      receives?: boolean
      after?: boolean
      originalOf?: string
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

/** Whether a page is a phone that has this song. */
export function canSend(page: Attachment, songId: string): boolean {
  return page.role === 'guest' && page.songIds?.includes(songId) === true
}
