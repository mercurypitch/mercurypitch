import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { openRoom } from './testing/fake-room'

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
