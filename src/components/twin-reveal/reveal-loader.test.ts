// ============================================================
// The reveal, made ahead: once for a match, and never left behind
// ============================================================

import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { RangeResult } from '@/lib/mirror/metrics'
import { pretendCanvas, resetReveals, reveals, } from '@/lib/twin-reveal/fake-reveal.test-fixtures'
import type { RevealAhead } from './reveal-loader'
import { createRevealAhead, twinMatch } from './reveal-loader'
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
  resetReveals()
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

  it.each<[string, (ahead: RevealAhead) => unknown]>([
    ['fetched early', (loader) => loader.fetch()],
    ['needed now', async (loader) => loader.take(TENOR)],
  ])(
    'has none when its file is gone as it is %s, and can do without it',
    async (_, ask) => {
      const spared: boolean[] = []
      const broken = await withFile(async () => {
        const { optionalUnderway } = await import('@/lib/optional-load')
        spared.push(optionalUnderway())
        throw new Error('Failed to fetch dynamically imported module')
      })
      const got = await ask(broken)
      await vi.waitFor(() => expect(spared).toHaveLength(1))
      // Not a page that has to be loaded again (chunk-load-recovery.ts).
      expect(spared).toEqual([true])
      expect(got ?? null).toBeNull()
    },
  )

  // Vite asks for a stylesheet once in a page's life, also when it failed: a
  // second try brings the script alone, and a card nobody can see.
  it('stays away once a load has failed, though a second one would come', async () => {
    let asked = 0
    const shaky = await withFile(async () => {
      asked += 1
      if (asked === 1) throw new Error('Unable to preload CSS')
      const prepared = { match: TENOR, reveal: { dispose: vi.fn() } }
      return { TwinReveal: () => null, prepareReveal: () => prepared }
    })
    shaky.fetch()
    await vi.waitFor(() => expect(asked).toBe(1))
    expect(await shaky.take(TENOR)).toBeNull()
  })
})
