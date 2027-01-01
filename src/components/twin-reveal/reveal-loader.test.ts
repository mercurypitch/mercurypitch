// ============================================================
// The reveal, made ahead: once for a match, and never left behind
// ============================================================

import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { RangeResult } from '@/lib/mirror/metrics'
import { fakeWorld, pretendCanvas, reveals, } from '@/lib/twin-reveal/fake-reveal.test-fixtures'
import type { RevealAhead } from './reveal-loader'
import { createRevealAhead, LONGEST_WAIT_MS, twinMatch } from './reveal-loader'
import { nobody } from './singer-art.test-fixtures'

vi.mock(
  '@/lib/twin-reveal/twin-reveal',
  async () => import('@/lib/twin-reveal/fake-reveal.test-fixtures'),
)

const range = (lowMidi: number, highMidi: number): RangeResult => ({
  lowMidi,
  highMidi,
  lowNote: '',
  highNote: '',
  semitones: highMidi - lowMidi,
  qualifyingMidis: [lowMidi, highMidi],
  voiceHint: 'Tenor',
})

const matchOf = (sung: RangeResult) => {
  const match = twinMatch(sung)
  if (match === null) throw new Error('No twin')
  return match
}

const SUNG = range(48, 72)
const SUNG_AGAIN = range(50, 71)
const TENOR = matchOf(SUNG)

let ahead: RevealAhead
let leave: () => void

beforeEach(() => {
  pretendCanvas()
  reveals.length = 0
  fakeWorld.kind = 'live'
  createRoot((dispose) => {
    ahead = createRevealAhead(nobody)
    leave = dispose
  })
})

afterEach(() => {
  leave()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('the twin of a range', () => {
  it('is the one everybody else shows, and none for a range that names none', () => {
    expect(TENOR.twin).not.toBe('')
    expect(twinMatch(null)).toBeNull()
    expect(twinMatch({ ...range(20, 27), voiceHint: null })).toBeNull()
  })
})

describe('made ahead', () => {
  it('prints a match once, and hands that one over', async () => {
    ahead.prepare(SUNG)
    ahead.prepare({ ...SUNG })
    const ready = await ahead.take(TENOR)
    expect(reveals).toHaveLength(1)
    expect(ready?.prepared.reveal).toBe(reveals[0])
    leave()
    // Whoever took it lets go of it.
    expect(reveals[0].disposed).toBe(false)
  })

  it('makes it now for a surface that did not ask before', async () => {
    const ready = await ahead.take(TENOR)
    expect(ready?.prepared.match).toBe(TENOR)
  })

  it('lets go of a card for another range: the singer sang it again', async () => {
    ahead.prepare(SUNG)
    await vi.waitFor(() => expect(reveals).toHaveLength(1))
    ahead.prepare(SUNG_AGAIN)
    await vi.waitFor(() => expect(reveals).toHaveLength(2))
    expect(reveals[0].disposed).toBe(true)
    expect(reveals[1].disposed).toBe(false)
  })

  it('lets go of what nobody took when the surface goes', async () => {
    ahead.prepare(SUNG)
    await vi.waitFor(() => expect(reveals).toHaveLength(1))
    leave()
    await vi.waitFor(() => expect(reveals[0].disposed).toBe(true))
  })
})

describe('where it cannot be had', () => {
  it('has none for a browser without a canvas, and fetches nothing', async () => {
    vi.unstubAllGlobals()
    ahead.fetch()
    expect(await ahead.take(TENOR)).toBeNull()
    expect(reveals).toHaveLength(0)
  })

  /** The loader with a code file of the test's own. */
  const withFile = async (
    file: () => Promise<unknown>,
  ): Promise<RevealAhead> => {
    vi.resetModules()
    vi.doMock('./TwinReveal', file)
    const fresh = await import('./reveal-loader')
    return createRoot((dispose) => {
      leave = dispose
      return fresh.createRevealAhead(nobody)
    })
  }

  afterEach(() => {
    vi.doUnmock('./TwinReveal')
    vi.resetModules()
  })

  it('has none when its file is gone: offline, or taken away by a deploy', async () => {
    const broken = await withFile(async () =>
      Promise.reject(new Error('Failed to fetch dynamically imported module')),
    )
    expect(await broken.take(TENOR)).toBeNull()
  })

  it('stops waiting, and lets go of a card that comes too late', async () => {
    let arrive = (): void => undefined
    const here = new Promise<void>((resolve) => {
      arrive = resolve
    })
    const dispose = vi.fn()
    const slow = await withFile(async () => {
      await here
      return {
        TwinReveal: () => null,
        prepareReveal: () => ({ reveal: { dispose } }),
      }
    })
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const taken = slow.take(TENOR)
    await vi.advanceTimersByTimeAsync(LONGEST_WAIT_MS)
    expect(await taken).toBeNull()
    vi.useRealTimers()

    arrive()
    await vi.waitFor(() => expect(dispose).toHaveBeenCalledTimes(1))
  })
})
