// ============================================================
// The app's clock, started on the tap that opens a room Merc speaks in
// ============================================================
//
// Merc says his opening line aloud as a room opens (room-kit merc-speech.ts),
// through the app's one AudioContext, which iOS starts only inside a tap. A
// room opens a frame or more after the tap that opened it, so the tap starts
// the clock and the room finds it running: the premium rooms' cards
// (premium-exercise-wiring.ts), and the Sing door or the rail's Sing while
// the native onboarding is due over it (onboarding-layer.ts,
// expectOnboarding).

import { nativeDeviceApi } from '@/stores/native-shell-store'

/**
 * How long the opening tap holds the clock, ms. The room takes a lease of
 * its own as it mounts (useExerciseCapture), well inside it.
 */
export const DOOR_HOLD_MS = 5000

/**
 * Start the app's clock on the tap that opens a room Merc speaks in, so
 * his opening line finds it running. The tap holds it under a lease of its
 * own until the room has taken one, then lets go: a room that never opened
 * leaves it to park. Outside the native app there is no shared clock, and
 * a browser's room starts its own.
 */
export function startRoomClock(): void {
  const lease = nativeDeviceApi()?.acquireAudio('room-door')
  if (lease === undefined) return
  void lease.unlock()
  setTimeout(() => lease.release(), DOOR_HOLD_MS)
}
