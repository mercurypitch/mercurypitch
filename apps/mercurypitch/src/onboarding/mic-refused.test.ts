// ============================================================
// The mic's last answer: a no stands until it opens, on whichever step
// ============================================================

import { createRoot, createSignal } from 'solid-js'
import { describe, expect, it } from 'vitest'
import { createMicRefused } from './mic-refused'

/** Two steps, each at rest, and what the layer makes of their mics. */
function bench() {
  return createRoot((dispose) => {
    const [note, setNote] = createSignal({ phase: 'hello' })
    const [range, setRange] = createSignal({ phase: 'ready' })
    const go = (set: typeof setNote, ...phases: string[]): void => {
      for (const phase of phases) set({ phase })
    }
    return {
      refused: createMicRefused([note, range]),
      note: (...phases: string[]) => go(setNote, ...phases),
      range: (...phases: string[]) => go(setRange, ...phases),
      dispose,
    }
  })
}

describe('createMicRefused', () => {
  it('is no mic asked for, and none that opened', () => {
    const b = bench()

    expect(b.refused()).toBe(false)
    b.note('starting', 'listen', 'heard')
    expect(b.refused()).toBe(false)
    b.dispose()
  })

  it('is a mic that would not open, through the retry, until it does', () => {
    const b = bench()

    b.note('starting', 'blocked')
    expect(b.refused()).toBe(true)
    b.note('starting')
    expect(b.refused()).toBe(true)
    b.note('blocked')
    expect(b.refused()).toBe(true)
    b.note('starting', 'listen')
    expect(b.refused()).toBe(false)
    b.dispose()
  })

  it('is over once another step opens it, and stands when one only tried', () => {
    const b = bench()
    b.range('starting', 'blocked')

    // Stopped before the mic had answered: no answer.
    b.note('starting', 'hello')
    expect(b.refused()).toBe(true)
    b.note('starting', 'listen')
    expect(b.refused()).toBe(false)
    // The step that was refused is still as it was left.
    b.note('heard')
    expect(b.refused()).toBe(false)
    b.dispose()
  })
})
