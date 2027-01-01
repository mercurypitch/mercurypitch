// ============================================================
// The file's end is its timers' end (end-timers.ts)
// ============================================================

import { afterEach, describe, expect, it, vi } from 'vitest'
import { watchTimers } from './end-timers'

const passed = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

let end: () => number = () => 0

afterEach(() => {
  end()
  vi.useRealTimers()
})

describe('watchTimers', () => {
  it('ends a timeout and an interval nobody stopped', async () => {
    // Arrange
    end = watchTimers()
    const late = vi.fn()
    setTimeout(late, 10)
    setInterval(late, 10)

    // Act
    end()
    await passed(40)

    // Assert
    expect(late).not.toHaveBeenCalled()
  })

  it('lets a timer fire for as long as the file runs', async () => {
    // Arrange
    end = watchTimers()
    const due = vi.fn()

    // Act
    setTimeout(due, 1, 'a note')
    await passed(20)

    // Assert
    expect(due).toHaveBeenCalledExactlyOnceWith('a note')
  })

  it('puts the real functions back', () => {
    // Arrange
    const before = [setTimeout, setInterval]

    // Act
    end = watchTimers()
    const watched = [setTimeout, setInterval]
    end()

    // Assert
    expect(watched[0]).not.toBe(before[0])
    expect([setTimeout, setInterval]).toEqual(before)
    expect(setTimeout).toBe(before[0])
  })

  it('ends a real timer when the file leaves its fake ones on', async () => {
    // Arrange
    end = watchTimers()
    const late = vi.fn()
    setTimeout(late, 10)

    // Act
    vi.useFakeTimers()
    end()
    vi.useRealTimers()
    await passed(40)

    // Assert
    expect(late).not.toHaveBeenCalled()
  })

  it('stands aside for fake timers, and is there again after them', () => {
    // Arrange
    end = watchTimers()
    const due = vi.fn()

    // Act: the fake clock has the timer, so the watch never saw it
    vi.useFakeTimers()
    setTimeout(due, 1000)
    vi.advanceTimersByTime(1000)
    vi.useRealTimers()

    // Assert
    expect(due).toHaveBeenCalledOnce()
    expect(end()).toBe(0)
  })
})
