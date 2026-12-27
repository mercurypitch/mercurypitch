// ============================================================
// Party video lyrics source tests — lazy load, retries, stale replies, errors
// ============================================================

import { afterEach, describe, expect, it, vi } from 'vitest'
import { createLyricsQuestion, TV_RETRY_DELAYS_MS } from './lyrics-source'
import type { PartyVideoLyricsModule } from './video-lyrics-api'

interface Reply {
  readonly answered: boolean
  readonly value?: string
}

function stubWindow(mod: Partial<PartyVideoLyricsModule> = {}) {
  vi.stubGlobal('window', {
    PartyVideoLyrics: mod as PartyVideoLyricsModule,
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
  })
}

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('createLyricsQuestion', () => {
  it('retries unanswered calls after 5 s and 20 s, then stops without caching failure', async () => {
    vi.useFakeTimers()
    stubWindow()
    const run = vi.fn(async (): Promise<Reply> => ({ answered: false }))
    const onAnswer = vi.fn()
    const onFail = vi.fn()
    const q = createLyricsQuestion<Reply>(TV_RETRY_DELAYS_MS)

    q.ask('k1', run, onAnswer, onFail)
    await vi.advanceTimersByTimeAsync(0)
    await vi.advanceTimersByTimeAsync(5000)
    await vi.advanceTimersByTimeAsync(20000)
    await vi.advanceTimersByTimeAsync(60_000)

    expect(run).toHaveBeenCalledTimes(3)
    expect(onAnswer).not.toHaveBeenCalled()
    expect(onFail).toHaveBeenCalledTimes(1)

    // Changing keys resets failure state so asking the new key runs cleanly.
    run.mockResolvedValueOnce({ answered: true, value: 'ok' })
    q.ask('k2', run, onAnswer, onFail)
    await vi.advanceTimersByTimeAsync(0)
    expect(onAnswer).toHaveBeenCalledWith({ answered: true, value: 'ok' })
  })

  it('drops stale answers after reset or key change and forwards thrown error text', async () => {
    vi.useFakeTimers()
    stubWindow()
    let resolveLate!: (r: Reply) => void
    const onAnswer = vi.fn()
    const onError = vi.fn()
    const q = createLyricsQuestion<Reply>([], onError)

    q.ask(
      'k1',
      () =>
        new Promise<Reply>((r) => {
          resolveLate = r
        }),
      onAnswer,
    )
    await vi.advanceTimersByTimeAsync(0)
    q.reset()
    resolveLate({ answered: true, value: 'stale' })
    await vi.advanceTimersByTimeAsync(0)
    expect(onAnswer).not.toHaveBeenCalled()

    q.ask(
      'k2',
      async () => {
        throw new TypeError('missing built-in')
      },
      onAnswer,
    )
    await vi.advanceTimersByTimeAsync(0)
    expect(onError).toHaveBeenCalledWith('missing built-in')
  })

  it('loads a script this browser can’t run only once, however often it is asked', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('window', {
      setTimeout: globalThis.setTimeout,
      clearTimeout: globalThis.clearTimeout,
    })
    const append = vi.fn((script: { onload?: () => void }) => script.onload?.())
    vi.stubGlobal('document', {
      head: { appendChild: append },
      createElement: () => ({}),
    })
    vi.resetModules()
    const fresh = await import('./lyrics-source')
    const q = fresh.createLyricsQuestion<Reply>(TV_RETRY_DELAYS_MS)
    const onFail = vi.fn()
    for (let n = 0; n < 5; n += 1) {
      q.ask('k', async () => ({ answered: true }), vi.fn(), onFail)
      await vi.advanceTimersByTimeAsync(30_000)
    }
    expect(onFail).toHaveBeenCalledTimes(1)
    q.stop()
    q.ask('k', async () => ({ answered: true }), vi.fn(), onFail)
    await vi.advanceTimersByTimeAsync(30_000)
    expect(onFail).toHaveBeenCalledTimes(2)
    expect(append).toHaveBeenCalledTimes(1)
  })

  it('tells a question when nobody waits for its answer any more', async () => {
    vi.useFakeTimers()
    stubWindow()
    const wanted: Array<() => boolean> = []
    const q = createLyricsQuestion<Reply>()
    const run = (_mod: unknown, isWanted: () => boolean) => {
      wanted.push(isWanted)
      return new Promise<Reply>(() => undefined)
    }
    const now = () => wanted.map((is) => is())
    q.ask('k1', run, vi.fn())
    await vi.advanceTimersByTimeAsync(0)
    expect(now()).toEqual([true])
    // Off and On again: the first one stays unwanted.
    q.stop()
    q.ask('k1', run, vi.fn())
    await vi.advanceTimersByTimeAsync(0)
    expect(now()).toEqual([false, true])
    q.ask('k2', run, vi.fn())
    await vi.advanceTimersByTimeAsync(0)
    expect(now()).toEqual([false, false, true])
  })
})
