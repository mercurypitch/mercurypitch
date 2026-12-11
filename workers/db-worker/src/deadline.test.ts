import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { withinDeadline } from './deadline'

/** Work that settles only when its signal aborts, as a dead service's call. */
function hangs(signal: AbortSignal): Promise<string> {
  return new Promise((_resolve, reject) => {
    signal.addEventListener('abort', () => {
      reject(new DOMException('The operation was aborted.', 'AbortError'))
    })
  })
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
})

afterEach(() => {
  vi.useRealTimers()
})

describe('withinDeadline', () => {
  it('gives the late answer once the deadline passes, and aborts the work', async () => {
    let handed: AbortSignal | undefined
    const answer = withinDeadline(5_000, 'late', (signal) => {
      handed = signal
      return hangs(signal)
    })

    await vi.advanceTimersByTimeAsync(4_999)
    expect(handed?.aborted).toBe(false)
    await vi.advanceTimersByTimeAsync(1)

    await expect(answer).resolves.toBe('late')
    expect(handed?.aborted).toBe(true)
  })

  it("gives the work's own answer when it comes in time, and leaves no timer behind", async () => {
    const answer = withinDeadline(5_000, 'late', async () => 'answered')

    await expect(answer).resolves.toBe('answered')
    expect(vi.getTimerCount()).toBe(0)
  })
})
