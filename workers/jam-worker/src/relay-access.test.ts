// ============================================================
// Relay access — what another Worker of ours gets from Jam's key
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { RelayAccess } from './relay-access'
import type { TurnEnv } from './turn'
import { TURN_TTL_SECONDS } from './turn'

const MINTED = [
  { urls: ['stun:x'] },
  { urls: ['turn:y'], username: 'u', credential: 'c' },
]
const KEYS: TurnEnv = { TURN_KEY_ID: 'k', TURN_KEY_API_TOKEN: 't' }

let mint: ReturnType<typeof vi.fn>

const access = (env: TurnEnv): RelayAccess =>
  new RelayAccess({} as ExecutionContext, env)

/** What Cloudflare was asked for. */
const asked = (): unknown =>
  JSON.parse(String((mint.mock.calls[0]?.[1] as RequestInit).body))

beforeEach(() => {
  mint = vi.fn(
    async () =>
      new Response(JSON.stringify({ iceServers: MINTED }), { status: 201 }),
  )
  vi.stubGlobal('fetch', mint)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('RelayAccess', () => {
  it('lends the relay for as long as asked, in the name of who uses it', async () => {
    expect(await access(KEYS).lend('party', 600)).toEqual(MINTED)
    expect(asked()).toEqual({ ttl: 600, customIdentifier: 'party' })
  })

  it('never for longer than a jam', async () => {
    await access(KEYS).lend('party', TURN_TTL_SECONDS * 2)
    expect(asked()).toMatchObject({ ttl: TURN_TTL_SECONDS })
  })

  it('nor for good, should the time be missing', async () => {
    await access(KEYS).lend('party', undefined as unknown as number)
    expect(asked()).toMatchObject({ ttl: TURN_TTL_SECONDS })
  })

  it('waits for Cloudflare for a few seconds, no longer', async () => {
    const patience = new AbortController()
    const timeout = vi
      .spyOn(AbortSignal, 'timeout')
      .mockReturnValue(patience.signal)
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    mint.mockImplementation(
      (_url: string, { signal }: RequestInit) =>
        new Promise((_, reject) => {
          signal?.addEventListener('abort', () => reject(new Error('aborted')))
        }),
    )
    const lent = access(KEYS).lend('party', 600)
    patience.abort()
    expect(await lent).toBe(null)
    expect(timeout).toHaveBeenCalledWith(5000)
    vi.restoreAllMocks()
  })

  it('says so when there is none to lend', async () => {
    expect(await access({}).lend('party', 600)).toBe(null)
    const off = access({ ...KEYS, TURN_ENABLED: '0' })
    expect(await off.lend('party', 600)).toBe(null)
    expect(mint).not.toHaveBeenCalled()

    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    mint.mockResolvedValue(new Response('no', { status: 500 }))
    expect(await access(KEYS).lend('party', 600)).toBe(null)
    vi.mocked(console.warn).mockRestore()
  })
})
