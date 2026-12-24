// ============================================================
// Party screens — what the room notes about a TV or a phone
// ============================================================

/** Kept on the screen's socket, where it outlasts the room's sleep. */
export type Attachment =
  | { role: 'pending' }
  | { role: 'tv'; ready?: boolean; behind?: boolean; receives?: boolean }
  /** songIds: the phone songs this page can send. sings: the song it last
   * offered to be the microphone for. */
  | { role: 'guest'; guestId: string; songIds?: string[]; sings?: string }

export function readAttachment(ws: WebSocket): Attachment {
  return (
    (ws.deserializeAttachment() as Attachment | null) ?? { role: 'pending' }
  )
}
