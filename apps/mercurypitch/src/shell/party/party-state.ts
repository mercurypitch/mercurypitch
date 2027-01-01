// ============================================================
// The party on a TV: what this phone knows of it
// ============================================================
//
// The room's last word, who this phone is in it, and the line to it. The
// songs, the microphone and the screen all read the party here; the session
// (party-session.ts) alone writes it. Kept outside the screen, so a party
// goes on while the singer looks at another room.

import { createSignal } from 'solid-js'
import { createStore, reconcile } from 'solid-js/store'
import type { ClientMessage, PublicGuest, PublicItem, PublicState, } from '../../../../../workers/party-worker/src/protocol'

const [room, setRoom] = createStore<{ party: PublicState | null }>({
  party: null,
})

/** The room's last word, or null outside a party. */
export const party = (): PublicState | null => room.party

/** Every change of the room comes as its whole state. Merged by id, a row
 *  that stays keeps its button, which a finger may be on. */
export function setParty(next: PublicState | null): void {
  setRoom('party', reconcile(next, { key: 'id', merge: false }))
}

const [guestId, setGuestId] = createSignal<string | null>(null)
/** The line to the party's server is up. */
const [online, setOnline] = createSignal(false)

export { guestId, online, setGuestId, setOnline }

type Line = (message: ClientMessage) => boolean
const DEAD: Line = () => false
let line: Line = DEAD

export function setLine(next: Line | null): void {
  line = next ?? DEAD
}

/** Says it to the party. False when nobody heard. */
export const say: Line = (message) => line(message)

/** This phone sings it. */
export function isMine(item: PublicItem): boolean {
  return item.guestId === guestId()
}

/** This phone sends its sound, whoever sings it. */
export function isSender(item: PublicItem): boolean {
  return (
    item.media.kind === 'phone' && (item.addedBy ?? item.guestId) === guestId()
  )
}

export function isMe(guest: PublicGuest): boolean {
  return guest.id === guestId()
}

export function amHost(): boolean {
  return party()?.guests.some((guest) => guest.isHost && isMe(guest)) === true
}

/** The song on stage, then the ones that wait. */
export function allSongs(): PublicItem[] {
  const now = party()
  if (now === null) return []
  return now.current === null ? now.queue : [now.current, ...now.queue]
}
