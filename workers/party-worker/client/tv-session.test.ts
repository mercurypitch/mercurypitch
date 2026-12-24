import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { forgetSession, resumeOrCreate } from './tv-session'

const partyOf = (code: string) => ({
  code,
  tvToken: `tv-${code}`,
  hostToken: `host-${code}`,
})
const [first, second] = [partyOf('ABCD2345'), partyOf('EFGH6789')]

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
    expect(await resumeOrCreate()).toEqual(first)
    expect(await resumeOrCreate()).toEqual(first)
    forgetSession(first)
    expect(await resumeOrCreate()).toEqual(second)
  })

  it('stays when an older tab hears that its own is over', async () => {
    await resumeOrCreate()
    forgetSession(first)
    await resumeOrCreate()
    // The older tab still ran the first one.
    forgetSession(first)
    expect(await resumeOrCreate()).toEqual(second)
  })
})
