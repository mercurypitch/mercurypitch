// ============================================================
// Party phone songs — which of the TV's tries a phone answers, and what it
// says of a song on its way
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PublicItem, PublicState } from '../src/protocol'
import { accountLabel, askDrive, driveState, isCutOff, isSignedIn, mySongs, onAnswer, onWant, openSong, refreshAccount, tripNews, } from './guest-songs'
import { phone } from './guest-state'
import type { PhoneSongsModule, SendingEvents } from './phone-songs-api'

vi.mock('./common', async (original) => ({
  ...(await original<object>()),
  loadScript: () => Promise.resolve(),
}))

/** The song reader, which would connect to the TV. */
const link = { onAnswer: vi.fn(), stop: vi.fn() }
const send = vi.fn(
  (_songId: string, _events: SendingEvents, _relay: unknown) => link,
)
const drive = vi.fn(async () => [] as unknown[])
const module = {
  open: async () => ({ ok: false, problem: 'not_a_song' }),
  songIds: () => ['song-a', 'song-t'],
  send,
  drive,
} as unknown as PhoneSongsModule
const toRoom = vi.fn(() => true)

beforeEach(async () => {
  vi.clearAllMocks()
  vi.stubGlobal('window', { PartyPhoneSongs: module })
  phone.send = toRoom
  await openSong({} as File)
})
afterEach(() => {
  vi.unstubAllGlobals()
})

describe('a phone the TV asks for a song', () => {
  it('says which try its offer is for, and takes only the answer to that', () => {
    onWant('a', 'song-a', null, 4)
    const [, events] = send.mock.calls[0]
    events.onSignal('offer')
    expect(toRoom).toHaveBeenCalledWith({
      t: 'signal',
      itemId: 'a',
      n: 4,
      sdp: 'offer',
    })
    onAnswer('b', 'about another song', 4)
    onAnswer('a', 'to the try before', 3)
    expect(link.onAnswer).not.toHaveBeenCalled()
    onAnswer('a', 'answer', 4)
    expect(link.onAnswer.mock.calls).toEqual([['answer']])
  })

  it('hangs up when it is asked again, and passes the relay on', () => {
    const relay = [{ urls: ['turn:relay.test'] }]
    onWant('a', 'song-a', null, 1)
    link.stop.mockClear()
    onWant('a', 'song-a', relay, 2)
    expect(link.stop).toHaveBeenCalledTimes(1)
    expect(send.mock.lastCall?.[2]).toBe(relay)
  })
})

describe('what a phone says of its song', () => {
  const mine = {
    id: 't',
    guestId: 'mia',
    arrival: 'coming',
    media: { kind: 'phone', id: 'song-t' },
  } as PublicItem
  const party = (more: Partial<PublicState> = {}): void => {
    const state = { tvOnline: true, tvBehind: false, guests: [], queue: [mine] }
    phone.party = { ...state, ...more } as unknown as PublicState
  }
  const asked = (): SendingEvents => {
    onWant('t', 'song-t')
    return send.mock.lastCall?.[1] as SendingEvents
  }

  beforeEach(() => {
    vi.stubGlobal('window', {
      PartyPhoneSongs: module,
      screen: { width: 1920, height: 1080 },
    })
    phone.guestId = 'mia'
    party()
  })

  it('says how far it is, and no more', () => {
    asked().onProgress(0.49)
    const line = 'Sending to the TV, 49%'
    expect(tripNews(mine)).toEqual({ line, help: '', isTrouble: false })
    expect(isCutOff()).toBe(false)
  })

  it('says what is wrong first, and then what helps', () => {
    asked().onFailed('unreached')
    expect(tripNews(mine)).toEqual({
      line: 'The TV can’t reach this phone',
      help: 'Put both on the same network, without a VPN.',
      isTrouble: true,
    })
  })

  it('isn’t connected in any way that helps then', () => {
    asked().onFailed('unreached')
    expect(isCutOff()).toBe(true)
    // Somebody else's trouble.
    phone.guestId = 'ben'
    expect(isCutOff()).toBe(false)
    // The TV shows something else: that is everybody's.
    party({ tvBehind: true })
    expect(isCutOff()).toBe(true)
  })

  it('has nothing to say of one that is there, or that YouTube refuses', () => {
    expect(tripNews({ ...mine, arrival: 'here' })).toBeNull()
    expect(tripNews({ ...mine, arrival: 'refused' })).toBeNull()
  })

  it('blames nobody while the TV is away', () => {
    asked().onFailed('unreached')
    party({ tvOnline: false })
    expect(tripNews(mine)?.line).toBe('Waiting for the TV')
    expect(isCutOff()).toBe(false)
  })

  it('keeps transfer trouble on the uploader after assigning the song', () => {
    const assigned = { ...mine, guestId: 'ben', addedBy: 'mia' }
    party({ current: assigned })
    asked().onFailed('unreached')
    expect(isCutOff()).toBe(true)
    phone.guestId = 'ben'
    expect(isCutOff()).toBe(false)
  })

  it('treats only non-anonymous unexpired JWT tokens as signed in', () => {
    const bag = new Map<string, string>()
    const ls = {
      getItem: (k: string) => bag.get(k) ?? null,
      setItem: (k: string, v: string) => bag.set(k, v),
      removeItem: (k: string) => bag.delete(k),
    }
    vi.stubGlobal('localStorage', ls)
    ;(window as unknown as { localStorage: typeof ls }).localStorage = ls
    const makeJwt = (payload: Record<string, unknown>) =>
      `hdr.${btoa(JSON.stringify(payload)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}.sig`
    const future = Math.floor(Date.now() / 1000) + 3600

    expect(isSignedIn()).toBe(false)
    bag.set('mp:authToken', makeJwt({ provider: 'anonymous', exp: future }))
    expect(isSignedIn()).toBe(false)
    bag.set('mp:authToken', makeJwt({ provider: 'google', exp: 100 }))
    expect(isSignedIn()).toBe(false)
    bag.set('mp:authToken', makeJwt({ provider: 'google', exp: future }))
    expect(isSignedIn()).toBe(true)
  })

  it('loads account label from /api/auth/me, clears on 401, and drops stale Drive responses on switch', async () => {
    const bag = new Map<string, string>()
    const ls = {
      getItem: (k: string) => bag.get(k) ?? null,
      setItem: (k: string, v: string) => bag.set(k, v),
      removeItem: (k: string) => bag.delete(k),
    }
    let resolveDriveA: (songs: unknown[]) => void = () => undefined
    drive.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveDriveA = resolve
        }),
    )
    vi.stubGlobal('localStorage', ls)
    ;(window as unknown as { localStorage: typeof ls }).localStorage = ls
    const makeJwt = (payload: Record<string, unknown>) =>
      `hdr.${btoa(JSON.stringify(payload)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}.sig`
    const future = Math.floor(Date.now() / 1000) + 3600
    const tokenA = makeJwt({ sub: 'a', provider: 'google', exp: future })
    const tokenB = makeJwt({ sub: 'b', provider: 'google', exp: future })
    phone.api = 'https://api.example.test'

    const fetchMock = vi.fn(
      async (_url: string, init?: { headers?: { Authorization?: string } }) => {
        const auth = init?.headers?.Authorization
        if (auth === `Bearer ${tokenA}`) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              user: { email: 'a@example.test', authProvider: 'google' },
              profile: { displayName: 'Maff' },
            }),
          }
        }
        return { ok: false, status: 401, json: async () => ({}) }
      },
    )
    vi.stubGlobal('fetch', fetchMock)

    const flush = () => new Promise((r) => setTimeout(r, 0))
    bag.set('mp:authToken', tokenA)
    askDrive()
    await flush()
    expect(accountLabel()).toBe('Maff')
    expect(driveState()).toBe('asking')

    // Switch account to tokenB before Account A's Drive list arrives.
    bag.set('mp:authToken', tokenB)
    expect(isSignedIn()).toBe(true)
    resolveDriveA([{ id: 'stale-a', title: 'Old Account Song', duration: 120 }])
    await flush()
    expect(mySongs().some((s) => s.id === 'stale-a')).toBe(false)

    // A 401 from /api/auth/me marks tokenB invalid and clears signed-in state.
    refreshAccount()
    await flush()
    expect(isSignedIn()).toBe(false)
    expect(accountLabel()).toBeNull()
    phone.api = ''
  })
})
