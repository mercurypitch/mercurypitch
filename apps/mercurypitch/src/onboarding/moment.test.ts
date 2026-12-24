// ============================================================
// A result's moment, and Skip's: what waits for each, and what calls it off
// ============================================================

import { createRoot, createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMoment, createSkipGuard, MOMENT_MS, RANGE_MOMENT_MS, SKIP_SETTLE_MS, } from './moment'

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
})

afterEach(() => {
  vi.useRealTimers()
})

/** A moment on a signal, and how often it has come. */
function moment(first: boolean, ms?: number) {
  const [due, setDue] = createSignal(first)
  const then = vi.fn()
  const dispose = createRoot((end) => {
    createMoment(due, then, ms)
    return end
  })
  return { setDue, then, dispose }
}

describe('createMoment', () => {
  it('comes once, a moment after it is due', () => {
    const { then, dispose } = moment(true)

    vi.advanceTimersByTime(MOMENT_MS - 1)
    expect(then).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(then).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(MOMENT_MS * 3)

    expect(then).toHaveBeenCalledTimes(1)
    dispose()
  })

  it('is shorter where there is less to read', () => {
    expect(RANGE_MOMENT_MS).toBeLessThan(MOMENT_MS)
    const { then, dispose } = moment(true, RANGE_MOMENT_MS)

    vi.advanceTimersByTime(RANGE_MOMENT_MS - 1)
    expect(then).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)

    expect(then).toHaveBeenCalledTimes(1)
    dispose()
  })

  it('is called off while something holds it, and starts over after', () => {
    const { setDue, then, dispose } = moment(true)
    vi.advanceTimersByTime(MOMENT_MS - 100)

    // The question comes up over the result, and stays up a while.
    setDue(false)
    vi.advanceTimersByTime(MOMENT_MS * 2)
    expect(then).not.toHaveBeenCalled()
    setDue(true)
    vi.advanceTimersByTime(MOMENT_MS - 1)
    expect(then).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)

    expect(then).toHaveBeenCalledTimes(1)
    dispose()
  })

  it('goes with the layer', () => {
    const { then, dispose } = moment(true)

    dispose()
    vi.advanceTimersByTime(MOMENT_MS)

    expect(then).not.toHaveBeenCalled()
  })
})

describe('createSkipGuard', () => {
  it('holds Skip for a moment after the last change, and from no change at all', () => {
    createRoot((dispose) => {
      const guard = createSkipGuard()
      expect(guard.settling()).toBe(false)

      guard.changed()
      vi.advanceTimersByTime(SKIP_SETTLE_MS - 100)
      guard.changed()
      vi.advanceTimersByTime(SKIP_SETTLE_MS - 1)
      expect(guard.settling()).toBe(true)
      vi.advanceTimersByTime(1)

      expect(guard.settling()).toBe(false)
      dispose()
    })
  })
})
