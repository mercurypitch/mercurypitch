// ============================================================
// A result's moment: the next beat comes by itself, and what Skip makes of it
// ============================================================
//
// The first run asks for a tap only where there is something to choose. A
// named note and a measured range have nothing to choose: each stays up long
// enough to be read, and the next beat follows (NativeOnboarding.tsx). The
// buttons that stood there, Find my range and See my voice, made a singer
// ask for what they had come for.
//
// A beat that comes by itself can come up under a finger already on its way
// to Skip, which then skips the beat it lands on; a double tap skips two. So
// Skip is let settle for a moment after each change.

import { createEffect, createMemo, onCleanup } from 'solid-js'

/** How long a named note stays up before the next beat, ms: two short lines read. */
export const MOMENT_MS = 3000
/**
 * And a measured range, ms: the card that follows it says the range and how
 * wide it is again, so this one is for seeing the pins lock.
 */
export const RANGE_MOMENT_MS = 2000
/** A tap on Skip this soon after a change was meant for what it changed, ms. */
export const SKIP_SETTLE_MS = 600

/**
 * `then`, once `due` has held for a moment of `ms`. What takes `due` away
 * (Skip, a question over the beat, the layer going) calls it off, and it
 * starts over when `due` comes back.
 */
export function createMoment(
  due: () => boolean,
  then: () => void,
  ms = MOMENT_MS,
): void {
  const waiting = createMemo(due)
  createEffect(() => {
    if (!waiting()) return
    const timer = setTimeout(then, ms)
    onCleanup(() => clearTimeout(timer))
  })
}

export interface SkipGuard {
  /** A beat came up, or a Skip was taken: the next is a moment off. */
  readonly changed: () => void
  /** A tap now was meant for what was there before. */
  readonly settling: () => boolean
}

/** Skip's guard, for as long as the layer is up. */
export function createSkipGuard(): SkipGuard {
  let timer: ReturnType<typeof setTimeout> | undefined
  onCleanup(() => clearTimeout(timer))
  return {
    changed: () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        timer = undefined
      }, SKIP_SETTLE_MS)
    },
    settling: () => timer !== undefined,
  }
}
