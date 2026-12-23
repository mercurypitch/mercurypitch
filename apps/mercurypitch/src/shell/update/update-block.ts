// ============================================================
// The update block: the API refuses this version, held in memory only
// ============================================================
//
// Raised by the version floor's check alone, on the API's refusal, and lifted
// by the next check the API serves (update-check.ts). It is kept nowhere but
// here: a relaunch starts without it, so a launch with no network is never
// blocked, the first one after an update included, and a phone is never held
// by a stale answer. A floor lowered on the server frees it at its next check.
//
// The screen waits while a run is playing or counting in, so a take is never
// cut off, and shows as the run stops: `updateScreenUp` is the block less
// that wait. Back reads it too (shell-navigation.ts).

import { createSignal } from 'solid-js'
import type { AppPlatform } from '@/lib/app-version'
import { countingIn, runState } from '../run-shell-store'

/** The version the API refused, as the binary reports it. */
export interface UpdateBlock {
  readonly platform: AppPlatform
  readonly version: string
}

// The same refusal again, at every return while the screen is up, is no
// change: the screen and its focus trap stay as they are.
const [block, setBlock] = createSignal<UpdateBlock | null>(null, {
  equals: (a, b) =>
    a === b ||
    (a !== null &&
      b !== null &&
      a.platform === b.platform &&
      a.version === b.version),
})

/** The block, or null while the API serves this version. Reactive. */
export const updateBlock = block

export function raiseUpdateBlock(refused: UpdateBlock): void {
  setBlock(refused)
}

export function liftUpdateBlock(): void {
  setBlock(null)
}

/** A run playing or counting in, which the screen waits for. */
function runGoing(): boolean {
  return runState() === 'active' || countingIn()
}

/** Whether the update screen is up: the block, once no run is going. */
export function updateScreenUp(): boolean {
  return block() !== null && !runGoing()
}
