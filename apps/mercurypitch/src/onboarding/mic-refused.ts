// ============================================================
// Whether the mic's last answer was no, whichever step asked for it
// ============================================================
//
// Each step opens the mic for itself and keeps how that went: a range whose
// mic would not open on a second go stays `blocked` after the singer has gone
// back to the range they had. What the layer asks is about the mic, not the
// step: it refused, or would not open, and has not opened since. After that no
// offer comes (S7b E5), and the way out has no voiceprint to ask about. Once
// the mic opens, on whichever step, both are back.

import type { Accessor } from 'solid-js'
import { createMemo } from 'solid-js'

/** A step's machine, as far as its mic goes. */
export interface MicStep {
  /** `starting` while the mic opens, and `blocked` when it would not. */
  readonly phase: string
}

/** Where a start stopped before the mic had answered goes back to. */
const AT_REST: ReadonlySet<string> = new Set(['hello', 'ready'])

export function createMicRefused(
  steps: readonly Accessor<MicStep>[],
): Accessor<boolean> {
  let before: readonly string[] = []
  const refused = createMemo<boolean>((no) => {
    const now = steps.map((step) => step().phase)
    const was = before
    before = now
    return now.reduce((still, phase, i) => {
      if (phase === was[i]) return still
      if (phase === 'blocked') return true
      const opened = was[i] === 'starting' && !AT_REST.has(phase)
      return opened ? false : still
    }, no)
  }, false)
  return refused
}
