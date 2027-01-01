// ============================================================
// Joining a party, sending it songs, and getting out of it
// ============================================================
//
// The server and the party's own sending are stood in for; what is held here
// is what the app says to each, in which order.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SendingEvents } from '../../../../../workers/party-worker/client/phone-songs-api'
import type { IceServer } from '../../../../../workers/party-worker/src/protocol'
import { FakeSocket, item, ME, SERVER, settle, state, stubServer, } from './party.test-fixtures'
import { partyCode, tvAddress } from './party-address'
import { endParty, joinParty, lastCode, leaveParty, outReason, phase, } from './party-session'
import { addSong, isSendingNow, picked, refusal, songNews } from './party-songs'
import { amHost, party } from './party-state'

vi.mock('@/lib/native-build', () => ({ UVR_ORIGIN: 'https://party.example' }))

interface Sent {
  songId: string
  events: SendingEvents
  relay: IceServer[] | null
  answers: string[]
  stopped: boolean
}

const reader = vi.hoisted(() => ({
  held: [] as string[],
  sent: [] as unknown[],
  take: null as unknown as (
    id: string,
    onProgress: (ratio: number) => void,
  ) => Promise<unknown>,
}))
const sent = reader.sent as Sent[]

vi.mock('../../../../../workers/party-worker/stage/phone-songs', () => ({
  phoneSongs: {
    library: async () => [],
    take: (id: string, onProgress: (ratio: number) => void) =>
      reader.take(id, onProgress),
    songIds: () => reader.held,
    prune: () => undefined,
    forget: () => {
      reader.held = []
    },
    send: (
      songId: string,
      events: SendingEvents,
      relay: IceServer[] | null,
    ) => {
      const one: Sent = { songId, events, relay, answers: [], stopped: false }
      sent.push(one)
      return {
        onAnswer: (sdp: string) => one.answers.push(sdp),
        stop: () => {
          one.stopped = true
        },
      }
    },
  },
}))

const SONG = {
  id: 'song-a',
  title: 'Song a',
  duration: 200,
  hasLyrics: true,
  inDrive: false,
}

/** In the party, with the server's first word said. */
async function inside(first = state()): Promise<FakeSocket> {
  await joinParty('abcd-2345', 'Ana')
  const socket = FakeSocket.last
  socket.open()
  socket.says({ t: 'welcome', role: 'guest', guestId: ME, api: '' })
  socket.says({ t: 'state', s: first })
  return socket
}

beforeEach(() => {
  localStorage.clear()
  reader.held = []
  sent.length = 0
  reader.take = async (id) => {
    reader.held = [...reader.held, id]
    return { ok: true, song: { id, title: 'Song a', bytes: 5_000_000 } }
  }
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  stubServer()
})

afterEach(() => {
  leaveParty()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('the code and the address', () => {
  it('takes a code however it is typed, and no other text', () => {
    expect(partyCode(' abcd-2345 ')).toBe('ABCD2345')
    expect(partyCode('ABCD 2345')).toBe('ABCD2345')
    expect(partyCode('ABCD-234')).toBeNull()
    // The TV shows no I, O, 0 or 1.
    expect(partyCode('ABCD-2340')).toBeNull()
  })

  it('shows the address one types on a TV', () => {
    expect(tvAddress('https://dev.party.example')).toBe('dev.party.example/tv')
  })
})

describe('joining', () => {
  it('asks the party’s own server, then says who this is', async () => {
    const socket = await inside()

    expect(vi.mocked(fetch).mock.calls.map(([url]) => url)).toEqual([
      `${SERVER}/api/party/ABCD2345`,
    ])
    expect(socket.url).toBe('wss://party.example/api/party/ABCD2345/ws')
    expect(socket.sent[0]).toMatchObject({
      t: 'hello',
      role: 'guest',
      name: 'Ana',
      songIds: [],
      canMic: true,
    })
    expect(phase()).toBe('in')
    expect(amHost()).toBe(true)
  })

  it('comes back as the same guest', async () => {
    const first = await inside()
    leaveParty()
    const second = await inside()

    expect(second.heard('hello')[0]).toEqual(first.heard('hello')[0])
    expect(lastCode()).toBe('ABCD2345')
  })

  it('tells the next party nothing of the songs the last one had', async () => {
    const first = await inside()
    await addSong(SONG)
    expect(first.heard('addPhone')).toHaveLength(1)
    leaveParty()

    const second = await inside(state({ code: 'WXYZ6789' }))
    expect(second.heard('hello')[0]?.songIds).toEqual([])
  })

  it('reads no song for a party left while the reader was loading', async () => {
    let loaded = (): void => undefined
    const loading = new Promise<void>((resolve) => {
      loaded = resolve
    })
    const take = vi.fn(reader.take)
    vi.resetModules()
    vi.doMock(
      '../../../../../workers/party-worker/stage/phone-songs',
      async () => {
        await loading
        return { phoneSongs: { take, songIds: () => [], forget: vi.fn() } }
      },
    )
    const session = await import('./party-session')
    const songs = await import('./party-songs')
    await session.joinParty('abcd-2345', 'Ana')
    const socket = FakeSocket.last
    socket.open()
    socket.says({ t: 'welcome', role: 'guest', guestId: ME, api: '' })
    socket.says({ t: 'state', s: state() })
    const adding = songs.addSong(SONG)
    await settle()
    session.leaveParty()
    loaded()
    await adding
    await settle()
    expect(take).not.toHaveBeenCalled()
  })

  it.each([
    [404, 'no_party'],
    [429, 'unreachable'],
  ])('stays out on an answer of %i', async (status, reason) => {
    stubServer(status)
    await joinParty('ABCD-2345', 'Ana')

    expect([phase(), outReason()]).toEqual(['out', reason])
    expect(FakeSocket.all).toEqual([])
  })

  it('stays out of a code that is none, and asks nobody', async () => {
    await joinParty('hello', 'Ana')

    expect([phase(), outReason()]).toEqual(['out', 'bad_code'])
    expect(fetch).not.toHaveBeenCalled()
  })

  it('gives up at the door when the line never opens', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      await joinParty('ABCD-2345', 'Ana')
      expect(phase()).toBe('joining')
      vi.advanceTimersByTime(15_000)
      expect([phase(), outReason()]).toEqual(['out', 'unreachable'])

      const inParty = inside()
      await inParty
      vi.advanceTimersByTime(60_000)
      expect(phase()).toBe('in')
    } finally {
      vi.useRealTimers()
    }
  })

  it('gives up at the door when the server never answers', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      vi.stubGlobal(
        'fetch',
        vi.fn(() => new Promise(() => undefined)),
      )
      void joinParty('ABCD-2345', 'Ana')
      expect(phase()).toBe('joining')
      const asked = vi.mocked(fetch).mock.calls[0][1]?.signal
      expect(asked?.aborted).toBe(false)
      vi.advanceTimersByTime(15_000)
      expect([phase(), outReason()]).toEqual(['out', 'unreachable'])
      // The request ends with the wait for it.
      expect(asked?.aborted).toBe(true)
    } finally {
      vi.useRealTimers()
    }
  })

  it('drops the answer to a join that was called off', async () => {
    const join = joinParty('ABCD-2345', 'Ana')
    leaveParty()
    await join

    expect(phase()).toBe('out')
    expect(FakeSocket.all).toEqual([])
  })
})

describe('getting out', () => {
  it('goes when the party ends, and says so', async () => {
    const socket = await inside()
    endParty()
    expect(socket.heard('end')).toHaveLength(1)
    socket.says({ t: 'state', s: state({ status: 'ended' }) })

    expect([phase(), outReason(), party()]).toEqual(['out', 'over', null])
    expect(socket.readyState).toBe(3)
  })

  it('goes when the room is full', async () => {
    await joinParty('ABCD-2345', 'Ana')
    FakeSocket.last.open()
    FakeSocket.last.drop(4403)

    expect([phase(), outReason()]).toEqual(['out', 'party_full'])
  })

  it('leaves without ending it for the others', async () => {
    const socket = await inside()
    leaveParty()

    expect(socket.heard('end')).toEqual([])
    expect([phase(), outReason()]).toEqual(['out', null])
  })
})

describe('a song of this phone', () => {
  it('is packed, added, and sent when the TV asks', async () => {
    const socket = await inside()
    const adding = addSong(SONG)
    expect(picked()?.title).toBe('Song a')
    await adding
    expect(picked()).toBeNull()
    expect(socket.heard('addPhone')[0].song).toEqual({
      id: 'song-a',
      title: 'Song a',
      bytes: 5_000_000,
    })

    const waiting = item('a', { arrival: 'coming' })
    socket.says({ t: 'state', s: state({ current: waiting }) })
    socket.says({ t: 'want', itemId: 'a', songId: 'song-a', n: 3 })
    sent[0].events.onSignal('offer')
    expect(socket.heard('signal')).toEqual([
      { t: 'signal', itemId: 'a', n: 3, sdp: 'offer' },
    ])

    // An answer to an older try isn't this one's.
    socket.says({ t: 'signal', itemId: 'a', n: 2, sdp: 'old' })
    socket.says({ t: 'signal', itemId: 'a', n: 3, sdp: 'answer' })
    expect(sent[0].answers).toEqual(['answer'])

    sent[0].events.onProgress(0.42)
    expect(songNews(waiting)).toEqual({ kind: 'sending', percent: 42 })
    sent[0].events.onDone()
    expect(songNews(item('a'))).toBeNull()
  })

  it('goes over the relay when the TV asks for that, and the console says which way', async () => {
    const socket = await inside()
    await addSong(SONG)
    const servers = [{ urls: 'turn:relay.example' }]
    socket.says({
      t: 'state',
      s: state({ current: item('a', { arrival: 'coming' }) }),
    })
    socket.says({ t: 'want', itemId: 'a', songId: 'song-a', servers })
    expect(sent[0].relay).toEqual(servers)
    sent[0].events.onWay?.(true)
    sent[0].events.onDone()

    const lines = vi.mocked(console.info).mock.calls.map(([line]) => line)
    expect(lines).toContainEqual(
      expect.stringMatching(/^\[party\] song sent: over the relay, /u),
    )
  })

  it('says what kept it from the TV, and tries again', async () => {
    const socket = await inside()
    await addSong(SONG)
    const waiting = item('a', { arrival: 'coming' })
    socket.says({ t: 'state', s: state({ queue: [waiting] }) })
    socket.says({ t: 'want', itemId: 'a', songId: 'song-a' })
    sent[0].events.onFailed('apart')
    expect(songNews(waiting)).toEqual({ kind: 'trouble', trouble: 'apart' })

    // The TV's next try leaves that up until something moves.
    socket.says({ t: 'want', itemId: 'a', songId: 'song-a', n: 2 })
    expect(songNews(waiting)).toEqual({ kind: 'trouble', trouble: 'apart' })
    sent[1].events.onProgress(0.1)
    expect(songNews(waiting)).toEqual({ kind: 'sending', percent: 10 })
  })

  it('is not added when it can’t be packed, or the party refuses it', async () => {
    const socket = await inside()
    const { take } = reader
    reader.take = async () => ({ ok: false, problem: 'not_packed' })
    await addSong(SONG)
    expect(refusal()).toBe('not_packed')
    expect(socket.heard('addPhone')).toEqual([])

    reader.take = take
    await addSong(SONG)
    expect(refusal()).toBeNull()
    const { req } = socket.heard('addPhone')[0]
    socket.says({ t: 'result', req, ok: false, error: 'guest_limit' })
    expect(refusal()).toBe('guest_limit')
  })

  it('is not packed for a party that would refuse it', async () => {
    const take = vi.spyOn(reader, 'take')
    const socket = await inside(state({ queue: [item('a')] }))
    await addSong(SONG)
    expect(refusal()).toBe('duplicate')

    socket.says({ t: 'state', s: state({ tvReceives: false }) })
    await addSong(SONG)
    expect(refusal()).toBe('no_receiver')
    expect(take).not.toHaveBeenCalled()
  })

  it.each([
    ['says it wasn’t added once the queue is back without it', false],
    ['says nothing when it had arrived after all', true],
  ])('that the line broke under %s', async (_says, arrived) => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      const socket = await inside()
      await addSong(SONG)
      expect(socket.heard('addPhone')).toHaveLength(1)
      socket.drop(1006)
      // Nobody knows yet.
      expect(refusal()).toBeNull()

      await vi.advanceTimersByTimeAsync(2000)
      const again = FakeSocket.last
      expect(again).not.toBe(socket)
      again.open()
      again.says({ t: 'welcome', role: 'guest', guestId: ME, api: '' })
      const queue = arrived ? [item('a', { arrival: 'coming' })] : []
      again.says({ t: 'state', s: state({ queue }) })
      expect(refusal()).toBe(arrived ? null : 'failed')
    } finally {
      vi.useRealTimers()
    }
  })

  it('hears a refusal that names no request', async () => {
    const socket = await inside()
    socket.says({ t: 'error', error: 'rate_limited' })

    expect([phase(), refusal()]).toEqual(['in', 'rate_limited'])
  })

  it('waits while another is read, so only one is in memory', async () => {
    let running = 0
    let most = 0
    reader.take = async (id) => {
      running += 1
      most = Math.max(most, running)
      await new Promise((go) => {
        setTimeout(go, 2)
      })
      running -= 1
      reader.held = [...reader.held, id]
      return { ok: true, song: { id, title: id, bytes: 1 } }
    }
    const queue = [
      item('b', { arrival: 'missing' }),
      item('c', { arrival: 'missing' }),
    ]
    const socket = await inside(state({ queue }))
    await addSong(SONG)
    await vi.waitFor(() => {
      expect(reader.held).toHaveLength(3)
    })

    expect(most).toBe(1)
    expect(socket.heard('addPhone')).toHaveLength(1)
  })

  it('is read again after the app was closed', async () => {
    const waiting = item('a', { arrival: 'missing' })
    const socket = await inside(state({ queue: [waiting] }))
    await settle()

    expect(socket.heard('have')).toEqual([{ t: 'have', songIds: ['song-a'] }])
  })

  it('is read ahead of the TV, five at a time', async () => {
    const many = Array.from({ length: 14 }, (_, at) =>
      item(`${at}`, { arrival: 'missing' }),
    )
    const socket = await inside(state({ queue: many }))
    await settle()

    expect(reader.held).toEqual(many.slice(0, 5).map(({ media }) => media.id))
    socket.says({ t: 'state', s: state({ queue: many.slice(1) }) })
    await settle()
    expect(reader.held).toContain('song-5')
    expect(reader.held).toHaveLength(6)
  })

  it('that can’t be read again is said to be gone, and not tried for ever', async () => {
    const take = vi.fn(async () => ({ ok: false, problem: 'not_here' }))
    reader.take = take
    const waiting = item('a', { arrival: 'missing' })
    await inside(state({ queue: [waiting] }))
    await settle()

    expect(songNews(waiting)).toEqual({ kind: 'gone' })
    expect(take).toHaveBeenCalledTimes(1)
  })

  it('that wouldn’t pack again goes to the TV once it is picked again', async () => {
    const { take } = reader
    reader.take = async () => ({ ok: false, problem: 'not_packed' })
    const waiting = item('a', { arrival: 'missing' })
    const socket = await inside(state({ queue: [waiting] }))
    await settle()
    expect(songNews(waiting)).toEqual({ kind: 'unpacked' })

    reader.take = take
    await addSong(SONG)
    expect(socket.heard('have')).toEqual([{ t: 'have', songIds: ['song-a'] }])
    expect(socket.heard('addPhone')).toEqual([])
    expect([songNews(waiting), refusal()]).toEqual([{ kind: 'waiting' }, null])
  })

  it('picked while it is read again is neither read twice nor added twice', async () => {
    let read = (): void => undefined
    const take = vi.fn(
      (id: string) =>
        new Promise((done) => {
          read = () => {
            reader.held = [id]
            done({ ok: true, song: { id, title: id, bytes: 1 } })
          }
        }),
    )
    reader.take = take
    const waiting = item('a', { arrival: 'missing' })
    const socket = await inside(state({ queue: [waiting] }))
    await settle()
    await addSong(SONG)
    read()
    await settle()

    expect(take).toHaveBeenCalledTimes(1)
    expect(socket.heard('have')).toHaveLength(1)
    expect(socket.heard('addPhone')).toEqual([])
  })

  it('doesn’t wait for ever for one whose reading never ends', async () => {
    const { take } = reader
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      reader.take = () => new Promise(() => undefined)
      await inside()
      void addSong({ ...SONG, id: 'song-stuck' })
      await vi.advanceTimersByTimeAsync(10)
      leaveParty()

      reader.take = take
      const socket = await inside()
      void addSong(SONG)
      await vi.advanceTimersByTimeAsync(59_000)
      expect(socket.heard('addPhone')).toEqual([])
      await vi.advanceTimersByTimeAsync(2000)
      expect(socket.heard('addPhone')).toHaveLength(1)
    } finally {
      vi.useRealTimers()
    }
  })

  it('of somebody else is left alone', async () => {
    const theirs = item('b', { arrival: 'missing', guestId: 'guest-2' })
    const socket = await inside(state({ queue: [theirs] }))
    await settle()

    expect(songNews(theirs)).toBeNull()
    expect(socket.heard('have')).toEqual([])
  })

  it('stops on its way when the phone leaves', async () => {
    const socket = await inside()
    await addSong(SONG)
    socket.says({
      t: 'state',
      s: state({ current: item('a', { arrival: 'coming' }) }),
    })
    socket.says({ t: 'want', itemId: 'a', songId: 'song-a' })
    leaveParty()

    expect(sent[0].stopped).toBe(true)
  })

  it('keeps the phone awake until its original singer is there too', async () => {
    const socket = await inside()
    await addSong(SONG)
    socket.says({
      t: 'state',
      s: state({ current: item('a', { arrival: 'coming' }) }),
    })
    socket.says({ t: 'want', itemId: 'a', songId: 'song-a' })
    sent[0].events.onVoice?.(true)
    sent[0].events.onDone()
    expect(isSendingNow()).toBe(true)
    sent[0].events.onVoice?.(false)
    expect(isSendingNow()).toBe(false)

    sent[0].events.onVoice?.(true)
    leaveParty()
    expect(sent[0].stopped).toBe(true)
  })
})
