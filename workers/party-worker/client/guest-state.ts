// ============================================================
// Party phone state — what the phone page's parts share
// ============================================================

import type { ClientMessage, PublicState } from '../src/protocol'
import { isPhone } from './common'
import { savedSession } from './tv-saved'

interface GuestState {
  party: PublicState | null
  guestId: string | null
  /** The app's server, or '' where the party doesn't know it. */
  api: string
  /** The TV found no direct way to this phone for its last song. */
  isApart: boolean
  /** Sends to the party room; false while the phone is not connected. */
  send(message: ClientMessage): boolean
}

export const phone: GuestState = {
  party: null,
  guestId: null,
  api: '',
  isApart: false,
  send: () => false,
}

export function isMine(item: { guestId: string }): boolean {
  return item.guestId === phone.guestId
}

/** True when this phone originally added the song (even if assigned to another singer). */
export function isUploader(item: {
  guestId: string
  addedBy?: string
}): boolean {
  return (item.addedBy ?? item.guestId) === phone.guestId
}

/** The TV page is one more tab of this browser, and this page lies in front of
 * it. A phone's browser runs only one of them. On a computer it's enough to
 * bring that page back on screen. */
export function hidesTvPage(): boolean {
  if (!isPhone()) return false
  const { party } = phone
  if (party === null || (party.tvOnline && !party.tvBehind)) return false
  const saved = savedSession()
  return saved !== null && saved.code === party.code
}

/** This phone runs the party: it was first in, or a host shared the job. */
export function isHost(): boolean {
  const guests = phone.party === null ? [] : phone.party.guests
  return guests.some((guest) => guest.id === phone.guestId && guest.isHost)
}
