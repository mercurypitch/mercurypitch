// ============================================================
// The iPhone's one output, kept alive
// ============================================================
//
// Every clock of the app plays through one output of WebKit's, and iOS lets
// it start only beside something that is heard. The keeper owns that start
// (src/lib/output-keeper.ts, where the why is); here the iOS app hands it
// what it has: the element to be heard, which is the unlock clip or the lock
// screen's carrier, whether a Karaoke song is kept playing behind another
// app, whether the sound is moving to headphones or a speaker, which takes a
// while and is no fault, and the words for an output that nothing brings back.
//
// From `main.tsx`, before anything makes an AudioContext: the keeper keeps
// those made after it. Android gives every app its output whenever it asks,
// so nothing is installed there, and its clocks follow the page as before.

import { Capacitor } from '@capacitor/core'
import { keepSharedAudioContextParkedOnReturn, sharedAudioContextHeldInBackground, } from '@irchiinnuss/audio-io'
import type { AudioRouteChange } from '@irchiinnuss/mobile-runtime/platform'
import { onAudioRoute } from '@irchiinnuss/mobile-runtime/platform'
import { createEffect, createMemo, createRoot, on } from 'solid-js'
import { APP_NOTICES } from '@/lib/app-notices.messages'
import { audioReporter } from '@/lib/audio-diagnostics'
import { soundAnElement, unlockClipStandsAside } from '@/lib/audio-unlock'
import { keepOutputAlive } from '@/lib/output-keeper'
import { airPlayAlone } from '@/stores/airplay-suspicion'
import { showNotification } from '@/stores/notifications-store'

/** How long a clock may stand once the sound goes to another output. */
const MOVE_MS = 3000

/** The phone's own two. Every microphone moves the sound from one to the
 *  other, 'category change', and no clock stands for that. */
const OWN_PORTS = new Set(['Receiver', 'Speaker'])

/** Whether the sound goes to, or comes from, something beside the phone. */
function movesTheSound(change: AudioRouteChange): boolean {
  if (change.reason !== 'route') return false
  const beside = (types: readonly string[]): string =>
    types.filter((type) => !OWN_PORTS.has(type)).join()
  const to = beside(change.outputs.map(({ type }) => type))
  // One pair of headphones after another is the same port twice.
  return (
    to !== beside(change.previousOutputs) ||
    (to !== '' && change.routeReason === 'new device')
  )
}

/** Once, from `main.tsx`; the stop puts everything back, for a test. */
export function keepTheOutput(): () => void {
  if (Capacitor.getPlatform() !== 'ios') return () => undefined
  // The rooms' clock comes back with the first start, never with the page.
  keepSharedAudioContextParkedOnReturn(true)
  let movedAt = Number.NEGATIVE_INFINITY
  const moved = (): void => {
    movedAt = performance.now()
  }
  const stopListening = onAudioRoute((_route, change) => {
    if (movesTheSound(change)) moved()
  })
  // The route is the app's own session's, and AirPlay can take WebKit's
  // alone: then the page's rate says it (airplay-suspicion.ts).
  const stopFollowing = createRoot((dispose) => {
    createEffect(on(createMemo(airPlayAlone), moved, { defer: true }))
    return dispose
  })
  const stop = keepOutputAlive({
    element: soundAnElement,
    held: sharedAudioContextHeldInBackground,
    pressOnly: unlockClipStandsAside,
    moving: () => performance.now() - movedAt < MOVE_MS,
    onStuck: () => {
      showNotification(APP_NOTICES.soundStuck, 'error')
    },
    report: audioReporter('keeper'),
  })
  return () => {
    stop()
    stopListening()
    stopFollowing()
    keepSharedAudioContextParkedOnReturn(false)
  }
}
