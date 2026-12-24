import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { forgetSession, resumeOrCreate } from './tv-session'

const partyOf = (code: string) => ({
  code,
  tvToken: `tv-${code}`,
  hostToken: `host-${code}`,
})
const [first, second] = [partyOf('ABCD2345'), partyOf('EFGH6789')]
const atOnce = async () => {}

/** What the browser keeps, for all its tabs. */
let kept: Map<string, string>

describe('the party a TV runs', () => {
  beforeEach(() => {
    kept = new Map()
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (key: string) => kept.get(key) ?? null,
        setItem: (key: string, value: string) => kept.set(key, value),
        removeItem: (key: string) => kept.delete(key),
      },
    })
    const created = [first, second]
    vi.stubGlobal('fetch', async (_url: string, init?: RequestInit) =>
      init?.method === 'POST'
        ? { ok: true, json: async () => created.shift() }
        : { ok: true, status: 200 },
    )
  })
  afterEach(() => vi.unstubAllGlobals())

  it('is the same after a reload, and a new one once it is over', async () => {
    expect(await resumeOrCreate(atOnce)).toEqual(first)
    expect(await resumeOrCreate(atOnce)).toEqual(first)
    forgetSession(first)
    expect(await resumeOrCreate(atOnce)).toEqual(second)
  })

  it('starts only once it is wanted, and is there again without asking', async () => {
    let want = () => {}
    const asked = vi.fn(() => new Promise<void>((resolve) => (want = resolve)))
    const starting = resumeOrCreate(asked)
    await Promise.resolve()
    expect(asked).toHaveBeenCalledOnce()
    expect(kept.size).toBe(0)
    want()
    expect(await starting).toEqual(first)
    expect(await resumeOrCreate(asked)).toEqual(first)
    expect(asked).toHaveBeenCalledOnce()
  })

  it('stays when an older tab hears that its own is over', async () => {
    await resumeOrCreate(atOnce)
    forgetSession(first)
    await resumeOrCreate(atOnce)
    // The older tab still ran the first one.
    forgetSession(first)
    expect(await resumeOrCreate(atOnce)).toEqual(second)
  })
})
