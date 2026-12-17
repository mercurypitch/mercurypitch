// ============================================================
// The alley's state, and the open in flight
// ============================================================
//
// Both outlive the component: the open unmounts it (the tab changes under
// the clone), and Back has to find the door it opened.

import { createSignal, untrack } from 'solid-js'
import type { AlleyEvent, AlleyState } from './alley-machine'
import { ALLEY_REST, alleyReducer } from './alley-machine'

const [alley, setAlley] = createSignal<AlleyState>(ALLEY_REST)

export { alley }

export function dispatch(event: AlleyEvent): AlleyState {
  const next = alleyReducer(untrack(alley), event)
  setAlley(next)
  return next
}

// The open in flight, if any. Back and a rail tab reach it through the
// shell's registry, a tap anywhere outside the alley (More, the corner chip)
// through a capture listener, and the alley's own unmount directly. Whichever
// comes first calls it off and the door goes back to rest.
interface InFlight {
  readonly cancel: () => boolean
  /** Unregister and stop listening; the open is over either way. */
  readonly done: () => void
}
let inFlight: InFlight | null = null

export function finishOpen(): void {
  const open = inFlight
  inFlight = null
  open?.done()
}

export function cancelOpen(): boolean {
  const open = inFlight
  if (open === null) return false
  finishOpen()
  const cancelled = open.cancel()
  if (cancelled) dispatch({ type: 'cancel' })
  return cancelled
}

function onPressOutside(event: Event): void {
  const target = event.target
  if (target instanceof Element && target.closest('.mp-alley') !== null) return
  cancelOpen()
}

/**
 * The open that just started is the one in flight: from now on a press
 * outside the alley calls it off, and when it is over, either way,
 * `unregister` lets the shell's registry go.
 */
export function trackOpen(cancel: () => boolean, unregister: () => void): void {
  document.addEventListener('pointerdown', onPressOutside, true)
  inFlight = {
    cancel,
    done: () => {
      unregister()
      document.removeEventListener('pointerdown', onPressOutside, true)
    },
  }
}
