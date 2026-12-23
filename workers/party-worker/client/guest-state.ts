// ============================================================
// Party phone state — what the phone page's parts share
// ============================================================

import type { ClientMessage, PublicState } from '../src/protocol'

interface GuestState {
  party: PublicState | null
  guestId: string | null
  /** The app's server, or '' where the party doesn't know it. */
  api: string
  /** Sends to the party room; false while the phone is not connected. */
  send(message: ClientMessage): boolean
}

export const phone: GuestState = {
  party: null,
  guestId: null,
  api: '',
  send: () => false,
}

export function isMine(item: { guestId: string }): boolean {
  return item.guestId === phone.guestId
}

/** This phone runs the party: it was first in, or a host shared the job. */
export function isHost(): boolean {
  const guests = phone.party === null ? [] : phone.party.guests
  return guests.some((guest) => guest.id === phone.guestId && guest.isHost)
}
