// ============================================================
// A running party, for the shell to show
// ============================================================
//
// While this phone is in a party on a TV, the party hands the shell its
// strip (party/PartySign.tsx), and the shell draws it over every tab and
// screen. The party lives in a chunk of its own, loaded with its screen, so
// it brings the strip rather than being asked for it: the shell knows only
// whether there is one. Without a party, and in a build without it
// (PARTY_HOST), there never is.

import type { Component } from 'solid-js'
import { createSignal } from 'solid-js'

const [partySign, setPartySign] = createSignal<Component | null>(null)

export { partySign }

/** The strip of a party that began, or null as it is over. */
export function showPartySign(sign: Component | null): void {
  setPartySign(() => sign)
}

/** This phone is in a party. */
export const isPartyOn = (): boolean => partySign() !== null
