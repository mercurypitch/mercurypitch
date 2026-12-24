import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { openRoom, TV_TOKEN } from './testing/fake-room'

/** YouTube's title lookup answers for every video. */
function answerLookups(): ReturnType<typeof vi.fn> {
  const lookup = vi.fn(async () =>
    Response.json({ title: 'A song', author_name: 'A channel' }),
  )
  vi.stubGlobal('fetch', lookup)
  return lookup
}

/** A YouTube link nobody has added yet. */
let videos = 0

function freshLink(): string {
  videos += 1
  return `https://youtu.be/${String(videos).padStart(11, 'v')}`
}

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('party room', () => {
  it('shows every screen who is in, and makes the first phone the host', async () => {
    const party = await openRoom()
    const tv = await party.tv()
    const ana = await party.guest('Ana')
    await party.guest('Ben')
    expect(tv.state().guests).toEqual([
      { id: 'g1', name: 'Ana', isHost: true, online: true },
      { id: 'g2', name: 'Ben', isHost: false, online: true },
    ])
    await party.say(ana, { t: 'makeHost', guestId: 'g2' })
    expect(tv.state().guests[1]?.isHost).toBe(true)
  })

  it('answers a frame that is no message at all, whoever sends it', async () => {
    const party = await openRoom()
    const ana = await party.guest('Ana')
    for (const frame of ['null', '7', '"add"', '[]', '{', '{"t":"add"}']) {
      await party.room.webSocketMessage(ana as unknown as WebSocket, frame)
    }
    const answers = [...ana.got('error'), ...ana.got('result')]
    expect(answers).toHaveLength(6)
    expect(ana.state().queue).toEqual([])
  })

  it('sends cheers to the TV at once, and the count to everybody a little later', async () => {
    answerLookups()
    const party = await openRoom()
    const tv = await party.tv()
    const ana = await party.guest('Ana')
    const ben = await party.guest('Ben')
    await party.say(ana, { t: 'add', text: freshLink(), req: 1 })
    const { id: itemId } = tv.state().current!
    const states = ben.got('state').length
    await party.say(ben, { t: 'cheer', itemId, n: 2 })
    await party.say(ben, { t: 'cheer', itemId, n: 1 })
    expect(tv.got('cheer')).toEqual([
      { t: 'cheer', itemId, guestId: 'g2', n: 2, total: 2 },
      { t: 'cheer', itemId, guestId: 'g2', n: 1, total: 3 },
    ])
    expect(ben.got('cheer')).toEqual([])
    // A crowd sends several a second.
    expect(ben.got('state')).toHaveLength(states)
    await vi.advanceTimersByTimeAsync(2000)
    expect(ben.got('state')).toHaveLength(states + 1)
    expect(ben.state().current?.cheers).toBe(3)
    await vi.advanceTimersByTimeAsync(10_000)
    expect(ben.got('state')).toHaveLength(states + 1)
    // And so do the next ones.
    await party.say(ben, { t: 'cheer', itemId, n: 1 })
    await vi.advanceTimersByTimeAsync(2000)
    expect(ben.state().current?.cheers).toBe(4)
  })

  it('has the count in its storage before it may go to sleep', async () => {
    answerLookups()
    const party = await openRoom()
    const tv = await party.tv()
    const ana = await party.guest('Ana')
    const ben = await party.guest('Ben')
    await party.say(ana, { t: 'add', text: freshLink(), req: 1 })
    const { id: itemId } = tv.state().current!
    await party.say(ben, { t: 'cheer', itemId, n: 4 })
    await vi.advanceTimersByTimeAsync(2000)
    expect(party.saved()).toMatchObject({ current: { cheers: 4 } })
  })

  it('takes no cheers from a singer, a TV or for a song that is not on', async () => {
    answerLookups()
    const party = await openRoom()
    const tv = await party.tv()
    const ana = await party.guest('Ana')
    const ben = await party.guest('Ben')
    await party.say(ana, { t: 'add', text: freshLink(), req: 1 })
    const { id: itemId } = tv.state().current!
    await party.say(ana, { t: 'cheer', itemId, n: 1 })
    await party.say(tv, { t: 'cheer', itemId, n: 1 })
    await party.say(ben, { t: 'cheer', itemId: 'i9', n: 1 })
    expect(tv.got('cheer')).toEqual([])
    expect(tv.state().current?.cheers).toBeUndefined()
  })

  it('passes the TV’s log to host phones only', async () => {
    const party = await openRoom()
    const tv = await party.tv()
    const host = await party.guest('Ana')
    const guest = await party.guest('Ben')
    vi.spyOn(console, 'log').mockImplementation(() => undefined)
    await party.say(tv, { t: 'log', text: 'playing' })
    await party.say(guest, { t: 'log', text: 'not a TV' })
    expect(host.got('log').flatMap((m) => m.lines.map((l) => l.text))).toEqual([
      'playing',
    ])
    expect(guest.got('log')).toEqual([])
  })
})

describe('a TV page in the background', () => {
  it('is told to every phone, also by a page that reconnects there', async () => {
    const party = await openRoom()
    const tv = await party.tv()
    const ana = await party.guest('Ana')
    expect(ana.state().tvBehind).toBe(false)
    await party.say(tv, { t: 'behind', is: true })
    expect(ana.state().tvBehind).toBe(true)
    await party.say(ana, { t: 'behind', is: false })
    expect(ana.state().tvBehind).toBe(true)
    await party.say(tv, {
      t: 'hello',
      role: 'tv',
      tvToken: TV_TOKEN,
      behind: true,
    })
    expect(ana.state().tvBehind).toBe(true)
    await party.say(tv, { t: 'behind', is: false })
    expect(ana.state().tvBehind).toBe(false)
  })
})

describe('a TV where YouTube plays nothing', () => {
  it('keeps the videos waiting until somebody has it try again', async () => {
    const party = await openRoom()
    const tv = await party.tv()
    const ana = await party.guest('Ana')
    const ben = await party.guest('Ben')
    answerLookups()
    await party.say(ana, { t: 'add', text: freshLink(), req: 1 })
    const first = tv.state().current
    await party.say(tv, { t: 'videos', play: false, itemId: first?.id })
    expect(ana.state().current).toBeNull()
    expect(ana.state().queue).toEqual([{ ...first, arrival: 'refused' }])

    // Its connection came back, and nothing else has changed.
    const hello = { t: 'hello', role: 'tv', tvToken: TV_TOKEN } as const
    await party.say(tv, { ...hello, videos: false })
    expect(tv.state().current).toBeNull()
    await party.say(ben, { t: 'videos', play: true })
    expect(tv.state().current).toBeNull()
    await party.say(ana, { t: 'videos', play: true })
    expect(tv.state().current).toEqual(first)

    // A page that was loaded anew tries again, and hears that they were refused.
    expect(tv.got('welcome').map((each) => each.noVideos)).toEqual([
      false,
      true,
    ])
    await party.say(tv, { t: 'videos', play: false })
    await party.say(tv, hello)
    expect(tv.state().current?.id).toBe(first?.id)
    expect(tv.got('welcome')[2]?.noVideos).toBe(true)
    // So does the next page, in the middle of that try, and also when the video
    // that was refused is gone.
    await party.say(tv, hello)
    await party.say(ana, { t: 'add', text: freshLink(), req: 2 })
    await party.say(ana, { t: 'remove', itemId: first?.id ?? '' })
    await party.say(tv, hello)
    const second = tv.state().current
    expect(second?.id).not.toBe(first?.id)
    await party.say(tv, { t: 'ended', itemId: second?.id ?? '' })
    await party.say(tv, hello)
    expect(tv.got('welcome').map((each) => each.noVideos)).toEqual([
      false,
      true,
      true,
      true,
      true,
      false,
    ])
  })
})

describe('a song from a phone', () => {
  const song = { id: 'sha256-of-a-song', title: 'Ana’s song', bytes: 6e6 }

  it('is announced, asked for and played, and never passes the room', async () => {
    const party = await openRoom()
    const tv = await party.tv()
    const ana = await party.guest('Ana')
    const ben = await party.guest('Ben')
    await party.say(ana, { t: 'addPhone', song, req: 1 })
    const waiting = tv.state().queue[0]
    expect(waiting).toMatchObject({ title: song.title, arrival: 'coming' })
    const itemId = waiting?.id ?? ''

    await party.say(tv, { t: 'want', itemId, n: 1 })
    expect(ana.got('want')).toEqual([
      { t: 'want', itemId, n: 1, songId: song.id },
    ])
    await party.say(ana, { t: 'signal', itemId, n: 1, sdp: 'offer' })
    await party.say(tv, { t: 'signal', itemId, n: 1, sdp: 'answer' })
    // Ben's phone has no such song: he hears nothing and can't cut in.
    await party.say(ben, { t: 'signal', itemId, sdp: 'mine instead' })
    expect(tv.got('signal')).toEqual([
      { t: 'signal', itemId, n: 1, sdp: 'offer' },
    ])
    expect(ana.got('signal')).toEqual([
      { t: 'signal', itemId, n: 1, sdp: 'answer' },
    ])
    expect(ben.got('want').length + ben.got('signal').length).toBe(0)

    await party.say(tv, { t: 'have', songIds: [song.id] })
    expect(tv.state().current).toMatchObject({ id: itemId, arrival: 'here' })
  })

  it('is missing while no phone has it, and comes back with the file', async () => {
    const party = await openRoom()
    const tv = await party.tv()
    const ana = await party.guest('Ana')
    await party.say(ana, { t: 'addPhone', song, req: 1 })
    const arrival = () => tv.state().queue[0]?.arrival
    // The page was reloaded: Ana is here, her song is not.
    await party.say(ana, { t: 'have', songIds: [] })
    expect(arrival()).toBe('missing')
    await party.say(ana, { t: 'have', songIds: [song.id] })
    expect(arrival()).toBe('coming')
    const itemId = tv.state().queue[0]?.id ?? ''
    await party.say(ana, { t: 'retry', itemId })
    expect(tv.got('retry')).toEqual([{ t: 'retry', itemId }])
  })

  it('is refused when it is too long, has no name, or the TV can’t take it', async () => {
    const party = await openRoom()
    const ana = await party.guest('Ana')
    await party.say(ana, {
      t: 'addPhone',
      song: { ...song, bytes: 9e8 },
      req: 1,
    })
    await party.say(ana, {
      t: 'addPhone',
      song: { ...song, title: ' ' },
      req: 2,
    })
    await party.say(party.open(), { t: 'addPhone', song, req: 3 })
    const old = party.open()
    await party.say(old, { t: 'hello', role: 'tv', tvToken: TV_TOKEN })
    await party.say(ana, { t: 'addPhone', song, req: 4 })
    expect(ana.got('result').map((m) => (m.ok ? 'ok' : m.error))).toEqual([
      'song_too_big',
      'bad_message',
      'no_receiver',
    ])
  })

  it('lets only a connection offer be longer than a message', async () => {
    const party = await openRoom()
    const tv = await party.tv()
    const ana = await party.guest('Ana')
    await party.say(ana, { t: 'addPhone', song, req: 1 })
    const itemId = tv.state().queue[0]?.id ?? ''
    await party.say(ana, { t: 'signal', itemId, sdp: 'x'.repeat(9000) })
    expect(tv.got('signal')[0]?.sdp.length).toBe(9000)
    await party.say(ana, { t: 'rename', name: 'x'.repeat(9000) })
    expect(ana.got('error')).toEqual([{ t: 'error', error: 'bad_message' }])
  })
})

describe('a song in another key', () => {
  it('comes from the singer’s phone while the old one plays on', async () => {
    const party = await openRoom()
    const tv = await party.tv()
    const ana = await party.guest('Ana')
    const ben = await party.guest('Ben')
    await party.say(ana, { t: 'addExample', songId: 'josephine', req: 1 })
    const itemId = tv.state().current?.id ?? ''
    const lower = 'josephine.key-2'

    await party.say(ben, { t: 'key', itemId, key: -2 })
    expect(ben.got('error')).toEqual([{ t: 'error', error: 'not_allowed' }])
    await party.say(tv, { t: 'key', itemId, key: -2 })
    expect(tv.got('error')).toEqual([{ t: 'error', error: 'not_allowed' }])

    await party.say(ana, { t: 'have', songIds: [lower] })
    await party.say(ana, { t: 'key', itemId, key: -2 })
    expect(tv.state().current).toMatchObject({
      media: { kind: 'example', id: 'josephine' },
      next: { id: lower, arrival: 'coming' },
    })
    await party.say(tv, { t: 'want', itemId, n: 1 })
    expect(ana.got('want')).toEqual([
      { t: 'want', itemId, n: 1, songId: lower },
    ])
    await party.say(ana, { t: 'signal', itemId, n: 1, sdp: 'offer' })
    expect(tv.got('signal')).toHaveLength(1)

    await party.say(tv, { t: 'have', songIds: [lower] })
    const { current } = ben.state()
    expect(current).toMatchObject({ id: itemId, media: { id: lower } })
    expect(current?.next).toBeUndefined()
  })
})

describe('a song whose phone and TV find no direct way', () => {
  const song = { id: 'sha256-of-a-song', title: 'Ana’s song', bytes: 6e6 }
  const servers = [
    { urls: ['turn:relay.test'], username: 'u', credential: 'c' },
  ]
  const open = (over = false): RateLimit => ({
    limit: async () => ({ success: !over }),
  })

  async function stuck(env: Parameters<typeof openRoom>[0]) {
    const party = await openRoom(env)
    const tv = await party.tv()
    const ana = await party.guest('Ana')
    const ben = await party.guest('Ben')
    await party.say(ana, { t: 'addPhone', song, req: 1 })
    const itemId = tv.state().queue[0]?.id ?? ''
    const ask = (from = tv) =>
      party.say(from, { t: 'want', itemId, n: 7, relay: true })
    return { party, tv, ana, ben, itemId, ask }
  }

  it('goes over the relay, which both ends get for a few minutes', async () => {
    const lend = vi.fn(async () => servers)
    const { tv, ana, ben, itemId, ask } = await stuck({
      RELAY: { lend },
      PARTY_RELAY_LIMIT: open(),
    })
    await ask()
    expect(tv.got('relay')).toEqual([{ t: 'relay', itemId, n: 7, servers }])
    expect(ana.got('want')).toEqual([
      { t: 'want', itemId, n: 7, songId: song.id, servers },
    ])
    expect(ben.got('want')).toEqual([])
    expect(lend).toHaveBeenCalledExactlyOnceWith('party', 600)
    // Nobody but the TV can ask for it.
    await ask(ana)
    await ask(ben)
    expect(lend).toHaveBeenCalledOnce()
  })

  it('goes over it in its new key too, while the old one is on stage', async () => {
    const { party, tv, ana, itemId, ask } = await stuck({
      RELAY: { lend: async () => servers },
      PARTY_RELAY_LIMIT: open(),
    })
    const lower = `${song.id}.key-2`
    await party.say(tv, { t: 'have', songIds: [song.id] })
    expect(tv.state().current?.id).toBe(itemId)
    await party.say(ana, { t: 'have', songIds: [song.id, lower] })
    await party.say(ana, { t: 'key', itemId, key: -2 })
    await ask()
    expect(ana.got('want')).toEqual([
      { t: 'want', itemId, n: 7, songId: lower, servers },
    ])
  })

  it('stays with the direct way where there is no relay to be had', async () => {
    const lend = vi.fn(async () => servers)
    const nothing = { RELAY: { lend: async () => null } }
    const broken = { RELAY: { lend: () => Promise.reject(new Error('gone')) } }
    for (const env of [
      {},
      { ...nothing, PARTY_RELAY_LIMIT: open() },
      { ...broken, PARTY_RELAY_LIMIT: open() },
      { RELAY: { lend }, PARTY_RELAY_LIMIT: open(true) },
    ]) {
      const { tv, ana, itemId, ask } = await stuck(env)
      await ask()
      const none = { t: 'relay', itemId, n: 7, servers: null }
      expect(tv.got('relay')).toEqual([none])
      expect(ana.got('want')).toEqual([])
    }
    expect(lend).not.toHaveBeenCalled()
  })

  it('counts only what was lent', async () => {
    const lend = vi.fn(async (): Promise<typeof servers | null> => null)
    const { tv, itemId, ask } = await stuck({
      RELAY: { lend },
      PARTY_RELAY_LIMIT: open(),
    })
    for (let song = 0; song < 210; song += 1) {
      vi.advanceTimersByTime(60_000)
      await ask()
    }
    lend.mockResolvedValue(servers)
    await ask()
    expect(tv.got('relay').pop()).toMatchObject({ itemId, servers })
  })

  it('may take it ten times, and all songs of a party 200 times, also after the room slept', async () => {
    const lend = vi.fn(async () => servers)
    const { party, tv, ana } = await stuck({
      RELAY: { lend },
      PARTY_RELAY_LIMIT: open(),
    })
    for (let songs = 1; songs <= 21; songs += 1) {
      const itemId = tv.state().queue[0]?.id ?? ''
      for (let n = 0; n < 11; n += 1) {
        vi.advanceTimersByTime(60_000)
        await party.say(tv, { t: 'want', itemId, n, relay: true })
      }
      expect(lend).toHaveBeenCalledTimes(Math.min(songs * 10, 200))
      expect(tv.got('relay').pop()).toMatchObject({ itemId, servers: null })
      await party.say(ana, { t: 'remove', itemId })
      await party.say(ana, { t: 'addPhone', song, req: 1 })
    }
    expect(party.saved()).toMatchObject({ relayed: 200 })
  })

  it('is lent it no more often when the TV asks many times at once', async () => {
    const lend = vi.fn(async () => servers)
    const { ask } = await stuck({ RELAY: { lend }, PARTY_RELAY_LIMIT: open() })
    await Promise.all(Array.from({ length: 15 }, () => ask()))
    expect(lend).toHaveBeenCalledTimes(10)
  })

  it('gets none when it arrives or goes while the room asks for the relay', async () => {
    type Party = Awaited<ReturnType<typeof stuck>>
    const events: ((all: Party) => unknown)[] = [
      ({ party, tv }) => party.say(tv, { t: 'have', songIds: [song.id] }),
      ({ party, ana, itemId }) => party.say(ana, { t: 'remove', itemId }),
      ({ party, ana }) => party.say(ana, { t: 'end' }),
      // Its singer has it ready in another key.
      async ({ party, ana, itemId }) => {
        const songIds = [song.id, `${song.id}.key-2`]
        await party.say(ana, { t: 'have', songIds })
        await party.say(ana, { t: 'key', itemId, key: -2 })
      },
      // The TV's page is loaded anew, or another one has the party.
      ({ tv }) => tv.close(1001),
      ({ party }) => party.tv(),
    ]
    for (const happen of events) {
      let answer = (_lent: typeof servers): void => undefined
      const lent = new Promise<typeof servers>((resolve) => {
        answer = resolve
      })
      const lend = vi.fn(() => lent)
      const all = await stuck({ RELAY: { lend }, PARTY_RELAY_LIMIT: open() })
      // One is on stage meanwhile, so this one stays in the queue.
      const other = { t: 'addExample', songId: 'josephine', req: 2 } as const
      await all.party.say(all.ben, other)
      const asked = all.ask()
      await happen(all)
      expect(lend).toHaveBeenCalledOnce()
      answer(servers)
      await asked
      expect(all.tv.got('relay').some((word) => word.servers !== null)).toBe(
        false,
      )
      expect(all.ana.got('want')).toEqual([])
    }
  })

  it('needs its phone there, and no relay for one the TV has', async () => {
    const lend = vi.fn(async () => servers)
    const env = { RELAY: { lend }, PARTY_RELAY_LIMIT: open() }
    const alone = await stuck(env)
    alone.ana.close(1001)
    await alone.ask()
    const here = await stuck(env)
    await here.party.say(here.tv, { t: 'have', songIds: [song.id] })
    await here.ask()
    expect(lend).not.toHaveBeenCalled()
    expect(alone.tv.got('relay')).toMatchObject([{ servers: null }])
  })

  it('comes from its singer’s phone, whoever else says they have it', async () => {
    const { party, ana, ben, ask } = await stuck({
      RELAY: { lend: async () => servers },
      PARTY_RELAY_LIMIT: open(),
    })
    await party.say(ben, { t: 'have', songIds: [song.id] })
    // Ana's page is loaded anew, so Ben's was there first.
    ana.close(1001)
    const again = await party.guest('Ana')
    await party.say(again, { t: 'have', songIds: [song.id] })
    await ask()
    expect(ben.got('want')).toEqual([])
    expect(again.got('want')).toHaveLength(1)
    again.close(1001)
    await ask()
    expect(ben.got('want')).toHaveLength(1)
  })
})

describe('the TV’s page, open twice', () => {
  const song = { id: 'sha256-of-a-song', title: 'Ana’s song', bytes: 6e6 }

  it('has the party in the newer one, and the other can take it back', async () => {
    const party = await openRoom()
    const first = await party.tv()
    const ana = await party.guest('Ana')
    await party.say(ana, { t: 'addPhone', song, req: 1 })
    const second = await party.tv()
    expect(first.got('moved')).toHaveLength(1)

    // The older one hears nothing more, and has no say in what is here.
    const itemId = second.state().queue[0]?.id ?? ''
    await party.say(ana, { t: 'signal', itemId, sdp: 'offer' })
    expect(second.got('signal')).toHaveLength(1)
    expect(first.got('signal')).toEqual([])
    await party.say(first, { t: 'have', songIds: [song.id] })
    expect(second.state().current).toBeNull()

    await party.say(first, {
      t: 'hello',
      role: 'tv',
      tvToken: TV_TOKEN,
      receives: true,
      songIds: [song.id],
    })
    expect(second.got('moved')).toHaveLength(1)
    expect(first.state().current?.id).toBe(itemId)
    expect(ana.state().tvOnline).toBe(true)
  })

  it('names the page that took it, so a page knows its own late hello', async () => {
    const party = await openRoom()
    const slow = await party.tv()
    const living = await party.tv()
    await party.say(slow, {
      t: 'hello',
      role: 'tv',
      tvToken: TV_TOKEN,
      page: 'ab12',
    })
    expect(living.got('moved')).toEqual([{ t: 'moved', page: 'ab12' }])
  })
})

describe('the singer’s phone as the microphone', () => {
  const offer = { t: 'voice', itemId: 'i1', sdp: 'offer' } as const

  it('connects the TV and the page that asked last, and nobody else', async () => {
    const party = await openRoom()
    const tv = await party.tv()
    const ana = await party.guest('Ana')
    const ben = await party.guest('Ben')
    await party.say(ana, { t: 'addExample', songId: 'josephine', req: 1 })
    expect(tv.state().current?.id).toBe('i1')

    await party.say(ben, offer)
    expect(tv.got('voice')).toEqual([])

    await party.say(ana, offer)
    expect(tv.got('voice')).toEqual([offer])
    // The same guest, in a second tab.
    const anaAgain = await party.guest('Ana')
    await party.say(anaAgain, offer)
    await party.say(tv, { ...offer, sdp: 'answer' })
    expect(anaAgain.got('voice')).toEqual([{ ...offer, sdp: 'answer' }])
    expect(ana.got('voice')).toEqual([])
    expect(ben.got('voice')).toEqual([])
  })

  it('leaves a score with the song, and only one that can be', async () => {
    const party = await openRoom()
    const tv = await party.tv()
    const ana = await party.guest('Ana')
    for (const songId of ['josephine', 'goodbye-to-spring'])
      await party.say(ana, { t: 'addExample', songId, req: 1 })
    await party.say(tv, { t: 'ended', itemId: 'i1', score: 87.4 })
    await party.say(tv, { t: 'ended', itemId: 'i2', score: 870 })
    expect(ana.state().history.map((song) => song.score)).toEqual([null, 87])
  })
})

describe('songs of our own', () => {
  it('queue beside YouTube’s, with no lookup and their credits', async () => {
    const lookup = answerLookups()
    const party = await openRoom()
    const ana = await party.guest('Ana')
    await party.say(ana, { t: 'add', text: freshLink(), req: 1 })
    await party.say(ana, { t: 'addExample', songId: 'josephine', req: 2 })
    expect(lookup).toHaveBeenCalledTimes(1)
    const { current, queue } = ana.state()
    expect(current?.media.kind).toBe('youtube')
    expect(queue).toMatchObject([
      {
        media: { kind: 'example', id: 'josephine' },
        title: 'I’ll Be Right Behind You, Josephine',
        by: 'Josh Woodward · CC BY 4.0',
      },
    ])
    await party.say(ana, { t: 'addExample', songId: 'josephine', req: 3 })
    await party.say(ana, { t: 'addExample', songId: 'no-such-song', req: 4 })
    expect(ana.got('result').slice(-2)).toEqual([
      { t: 'result', req: 3, ok: false, error: 'duplicate' },
      { t: 'result', req: 4, ok: false, error: 'no_song' },
    ])
  })

  it('are in the phone’s queue by the time it hears that they are', async () => {
    const party = await openRoom()
    const ana = await party.guest('Ana')
    await party.say(ana, { t: 'addExample', songId: 'josephine', req: 1 })
    const heard = ana.sent.findIndex(({ t }) => t === 'result')
    const before = ana.sent.slice(0, heard).findLast(({ t }) => t === 'state')
    expect(before).toMatchObject({
      s: { current: { media: { kind: 'example', id: 'josephine' } } },
    })
  })
})

describe('a party whose storage refuses a write', () => {
  it('goes on from memory, answers, and saves it all with the next one', async () => {
    const log = vi.spyOn(console, 'error').mockReturnValue(undefined)
    const party = await openRoom()
    const ana = await party.guest('Ana')
    const ben = await party.guest('Ben')
    await party.say(ana, { t: 'addExample', songId: 'josephine', req: 1 })
    party.refuseWrites(true)
    await party.say(ben, {
      t: 'addExample',
      songId: 'goodbye-to-spring',
      req: 1,
    })
    expect(ben.got('result')).toMatchObject([{ req: 1, ok: true }])
    expect(ana.state().queue).toHaveLength(1)
    expect(party.saved().queue).toHaveLength(0)
    expect(log).toHaveBeenCalledTimes(1)

    party.refuseWrites(false)
    await party.say(ana, { t: 'pause' })
    expect(party.saved().queue).toHaveLength(1)
    log.mockRestore()
  })
})

describe('limits on one phone', () => {
  it('stops looking titles up for a phone that keeps asking, for a minute', async () => {
    const lookup = answerLookups()
    const party = await openRoom()
    const ana = await party.guest('Ana')
    const addAndRemove = async (): Promise<void> => {
      await party.say(ana, { t: 'add', text: freshLink(), req: 1 })
      const { current, queue } = ana.state()
      for (const item of [...queue, ...(current === null ? [] : [current])])
        await party.say(ana, { t: 'remove', itemId: item.id })
      // Slow enough for the limit on messages.
      vi.advanceTimersByTime(1000)
    }
    for (let n = 0; n < 14; n += 1) await addAndRemove()
    expect(lookup).toHaveBeenCalledTimes(12)
    const last = ana.got('result').at(-1)
    expect(last).toMatchObject({ ok: false, error: 'rate_limited' })

    // Someone else's song still goes in, and so does Ana's a minute later.
    const ben = await party.guest('Ben')
    await party.say(ben, { t: 'add', text: freshLink(), req: 1 })
    expect(ben.got('result').at(-1)).toMatchObject({ ok: true })
    vi.advanceTimersByTime(60_000)
    await party.say(ana, { t: 'add', text: freshLink(), req: 2 })
    expect(ana.got('result').at(-1)).toMatchObject({ ok: true })
  })

  it('answers a flood of messages with one word', async () => {
    const party = await openRoom()
    const ana = await party.guest('Ana')
    for (let n = 0; n < 45; n += 1)
      await party.say(ana, { t: 'rename', name: `Ana ${n}` })
    expect(ana.got('error').at(-1)).toEqual({
      t: 'error',
      error: 'rate_limited',
    })
    expect(ana.state().guests[0]?.name).toBe('Ana 38')
  })
})

describe('limits on one party', () => {
  it('refuses a socket once more screens are open than a party can have', async () => {
    const party = await openRoom()
    const ask = (): Promise<Response> =>
      party.room.fetch(
        new Request('https://party/ws', { headers: { Upgrade: 'websocket' } }),
      )
    for (let n = 0; n < 100; n += 1) party.open()
    expect((await ask()).status).toBe(429)
  })
})
