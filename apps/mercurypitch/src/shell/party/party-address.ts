// ============================================================
// The party on a TV: where its server is
// ============================================================
//
// The party is part of the web host that goes with this build's worker, the
// one UVR_ORIGIN names: dev's for a test build. The app's own pages have no
// address a TV could open, so both the line to the party and the address the
// screen shows come from here.

import { UVR_ORIGIN } from '@/lib/native-build'

export const PARTY_SERVER = UVR_ORIGIN

/** What a party stores and for how long, on the party's own site. */
export const PARTY_PRIVACY_URL = `${PARTY_SERVER}/party/privacy`

/** What to open on the TV, as one types it: no scheme. */
export function tvAddress(server: string = PARTY_SERVER): string {
  return `${server.replace(/^https?:\/\//u, '')}/tv`
}

/** The letters and digits a party's code is made of: none that reads as
 *  another. */
const CODE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/u

/** The code as the server has it, from however it was typed, or null. */
export function partyCode(typed: string): string | null {
  const cleaned = typed.toUpperCase().replace(/[^A-Z0-9]/gu, '')
  return CODE.test(cleaned) ? cleaned : null
}
