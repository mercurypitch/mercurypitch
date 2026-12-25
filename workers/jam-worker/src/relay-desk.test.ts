// ============================================================
// Relay desk — lends the relay, and ends it before it costs anything
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { countedBy, FakeCloudflare, FakeStorage, METER_KEYS, openDesk, RELAY_KEYS, } from '../test-support/relay'
import type { Env } from './env'
import type { RelayDesk } from './relay-desk'
import { borrowRelay } from './relay-desk'
import type { Book } from './relay-rules'
import { DAY_BYTES, HOME_LOGINS, LOGIN_BYTES, MOST_LOGINS, ROOM_LOGINS, SHARES, } from './relay-rules'

const GB = 1e9
const MINUTE = 60_000
const HOUR = 60 * MINUTE
const JAM = 4 * 3600
const START = Date.UTC(2027, 0, 10, 20)

let cloudflare: FakeCloudflare
let storage: FakeStorage
let desk: RelayDesk
/** Rooms with somebody in them. Those that aren't named here have. */
let empty: Set<string>
let env: Env

const rooms = {
  idFromName: (name: string) => name,
  get: (name: string) => ({
    fetch: async () => Response.json({ active: !empty.has(name) }),
  }),
} as unknown as Env['JAM_ROOM']

beforeEach(async () => {
  vi.useFakeTimers({ now: START, toFake: ['Date'] })
  for (const level of ['info', 'warn', 'error'] as const)
    vi.spyOn(console, level).mockImplementation(() => undefined)
  cloudflare = new FakeCloudflare()
  vi.stubGlobal('fetch', cloudflare.fetch)
  storage = new FakeStorage()
  empty = new Set()
  env = { JAM_ROOM: rooms, ...RELAY_KEYS, ...METER_KEYS } as Env
  desk = await openDesk(env, storage)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** Time goes by, and the desk looks up whenever it wanted to. */
async function pass(ms: number): Promise<void> {
  const end = Date.now() + ms
  while (storage.alarm !== null && storage.alarm <= end) {
    vi.setSystemTime(Math.max(Date.now(), storage.alarm))
    storage.alarm = null
    await desk.alarm()
  }
  vi.setSystemTime(end)
}

/** A room of its own for each number. */
const room = (n: number): string =>
  [4, 3, 2, 1, 0]
    .map((place) => 'ABCDEFGHJK'[Math.floor(n / 10 ** place) % 10])
    .join('')
    .padStart(8, 'M')
const lend = (n = 0, seconds = JAM, home?: string) =>
  desk.lend('jam', { seconds, room: room(n), home })
const nameOf = (servers: Awaited<ReturnType<typeof lend>>) =>
  servers?.find((each) => each.username !== undefined)?.username

describe('lending', () => {
  it('gives what Cloudflare gives, for as long as asked', async () => {
    const servers = await lend(0, 600)
    expect(servers).toHaveLength(2)
    expect(cloudflare.lent).toEqual([
      { username: 'user-1', ttl: 600, customIdentifier: 'jam' },
    ])
  })

  it('looks at the count first, and then not for every single one', async () => {
    for (let n = 0; n < 5; n++) await lend(n)
    expect(cloudflare.asked).toBe(1)
  })

  it('gives none once enough was sent, and asks Cloudflare for none', async () => {
    cloudflare.sent = { month: 0, today: DAY_BYTES, busiest: [] }
    expect(await lend()).toBe(null)
    expect(cloudflare.lent).toEqual([])
  })

  it('and again on the next day, as soon as there is some', async () => {
    cloudflare.sent = { month: 0, today: DAY_BYTES, busiest: [] }
    await lend()
    // A count that has lost something makes no room.
    cloudflare.sent = { month: 0, today: 0, busiest: [] }
    await pass(4 * HOUR - MINUTE)
    expect(await lend()).toBe(null)
    // Four minutes later it is another day, and that count isn't old yet.
    await pass(4 * MINUTE)
    expect(await lend()).toBe(null)
    await pass(MINUTE)
    expect(await lend()).not.toBe(null)
  })

  it('never more at a time than there are, however many ask at once', async () => {
    const answers = await Promise.all(
      Array.from({ length: MOST_LOGINS + 200 }, (_, n) => lend(n)),
    )
    expect(answers.filter((each) => each !== null)).toHaveLength(MOST_LOGINS)
  })

  it('keeps some for Jam, however many parties ask at once', async () => {
    const parties = await Promise.all(
      Array.from({ length: MOST_LOGINS }, () =>
        desk.lend('party', { seconds: 600 }),
      ),
    )
    expect(parties.filter((each) => each !== null)).toHaveLength(SHARES.party)
    expect(await lend()).not.toBe(null)
    // A desk that starts anew still knows whose they are.
    desk = await openDesk(env, storage)
    expect(await desk.lend('party', { seconds: 600 })).toBe(null)
    // The songs are over: their accesses are free again.
    await pass(11 * MINUTE)
    expect(await desk.lend('party', { seconds: 600 })).not.toBe(null)
  })

  it('leaves some for others, whoever asks for how much', async () => {
    const one = '192.0.2.7'
    for (let n = 0; n < HOME_LOGINS; n++)
      expect(await lend(n, JAM, one)).not.toBe(null)
    expect(await lend(500, JAM, one)).toBe(null)
    expect(await lend(500, JAM, '192.0.2.8')).not.toBe(null)
    expect(await lend(501)).not.toBe(null)
  })

  it('and keeps no address', async () => {
    const put = vi.spyOn(storage, 'put')
    await lend(0, JAM, '192.0.2.7')
    const kept = JSON.stringify(put.mock.calls)
    expect(kept).toContain('"home"')
    expect(kept).not.toContain('192.0.2')
    env.TURN_KEY_API_TOKEN = 'another'
    await lend(1, JAM, '192.0.2.7')
    const { logins } = put.mock.calls.at(-1)?.[1] as Book
    const homes = Object.values(logins).map(({ home }) => home)
    expect(new Set(homes).size).toBe(2)
  })

  it('counts nothing that Cloudflare didn’t give', async () => {
    cloudflare.canLend = false
    for (let n = 0; n < ROOM_LOGINS + 5; n++) expect(await lend()).toBe(null)
    cloudflare.canLend = true
    expect(await lend()).not.toBe(null)
  })

  it('gives out none that it couldn’t take back', async () => {
    const nameless = [{ urls: ['turn:y'], credential: 'c' }]
    const mint = vi.fn(async () => Response.json({ iceServers: nameless }))
    vi.stubGlobal('fetch', countedBy(mint))
    expect(await lend()).toBe(null)
    expect(mint).toHaveBeenCalled()
    expect(storage.alarm).toBe(null)
  })
})

describe('an evening', () => {
  it('of twelve with cameras goes on to its end', async () => {
    const people = await Promise.all(Array.from({ length: 12 }, () => lend()))
    expect(people).not.toContain(null)
    const busiest = cloudflare.lent.map(({ username }): [string, number] => [
      username,
      8 * GB,
    ])
    cloudflare.sent = { month: 500 * GB, today: 96 * GB, busiest }
    await pass(4 * HOUR - MINUTE)
    expect(cloudflare.revoked).toEqual([])
    await pass(3 * MINUTE)
    expect(storage.alarm).toBe(null)
  })

  it('has its access taken back when everybody has left', async () => {
    await lend(0)
    await lend(1)
    empty.add(room(0))
    await pass(61 * MINUTE)
    expect(cloudflare.revoked).toEqual([])
    await pass(MINUTE)
    expect(cloudflare.revoked).toEqual(['user-1'])
  })

  it('but not in a break, however many there are', async () => {
    await lend(0)
    for (let n = 0; n < 4; n++) {
      empty.add(room(0))
      await pass(50 * MINUTE)
      empty.clear()
      await pass(5 * MINUTE)
    }
    expect(cloudflare.revoked).toEqual([])
  })

  it('leaves a party’s access alone, which has no room here', async () => {
    empty.add('undefined')
    await desk.lend('party', { seconds: JAM })
    await pass(3 * HOUR)
    expect(cloudflare.revoked).toEqual([])
  })
})

describe('when it is enough', () => {
  it('takes all of them back, the busiest first', async () => {
    for (let n = 0; n < 100; n++) await lend(n)
    cloudflare.sent = {
      month: 0,
      today: DAY_BYTES,
      busiest: [
        ['user-70', 60 * GB],
        ['user-3', 40 * GB],
      ],
    }
    await pass(2 * MINUTE)
    expect(cloudflare.revoked).toHaveLength(40)
    expect(cloudflare.revoked.slice(0, 2)).toEqual(['user-70', 'user-3'])
    await pass(3000)
    expect(new Set(cloudflare.revoked).size).toBe(100)
    expect(await lend(500)).toBe(null)
  })

  it('ends only the one that sends too much', async () => {
    await lend(0)
    await lend(1)
    const sent = LOGIN_BYTES
    cloudflare.sent = { month: sent, today: sent, busiest: [['user-2', sent]] }
    await pass(10 * MINUTE)
    expect(cloudflare.revoked).toEqual(['user-2'])
  })

  it('tries again when Cloudflare doesn’t take one back', async () => {
    await lend()
    cloudflare.sent = { month: 0, today: DAY_BYTES, busiest: [] }
    cloudflare.canRevoke = false
    await pass(5 * MINUTE)
    cloudflare.canRevoke = true
    expect(cloudflare.revoked).toEqual([])
    await pass(2 * MINUTE)
    expect(cloudflare.revoked).toEqual(['user-1'])
  })

  it('takes back what is lent when the relay is switched off', async () => {
    await lend()
    env.TURN_ENABLED = '0'
    await pass(2 * MINUTE)
    expect(cloudflare.revoked).toEqual(['user-1'])
  })
})

describe('without a count', () => {
  it('goes by the last one for a quarter of an hour, then lends none', async () => {
    await lend(0)
    cloudflare.sent = null
    for (let n = 1; n <= 14; n++) {
      await pass(MINUTE)
      expect(await lend(n)).not.toBe(null)
    }
    await pass(MINUTE)
    expect(await lend(99)).toBe(null)
  })

  it('and ends what is lent after half an hour', async () => {
    await lend(0)
    await lend(1)
    cloudflare.sent = null
    await pass(29 * MINUTE)
    expect(cloudflare.revoked).toEqual([])
    await pass(MINUTE)
    expect(cloudflare.revoked).toEqual(['user-1', 'user-2'])
  })

  it('takes one that has lost half of a large sum for none', async () => {
    cloudflare.sent = { month: 5 * DAY_BYTES, today: 0, busiest: [] }
    await lend(0)
    cloudflare.sent = { month: 0, today: 0, busiest: [] }
    await pass(14 * MINUTE)
    expect(await lend(1)).not.toBe(null)
    await pass(MINUTE)
    expect(await lend(2)).toBe(null)
  })

  it('lends none before it has seen one', async () => {
    cloudflare.sent = null
    expect(await lend()).toBe(null)
    expect(cloudflare.lent).toEqual([])
    cloudflare.sent = { month: 0, today: 0, busiest: [] }
    await pass(20_000)
    expect(await lend()).not.toBe(null)
  })

  it('lends none when nothing tells it the count', async () => {
    env.RELAY_USAGE_TOKEN = ''
    expect(await lend()).toBe(null)
    expect(cloudflare.asked).toBe(0)
    expect(cloudflare.lent).toEqual([])
  })

  it('and ends what is lent once nothing tells it any more', async () => {
    await lend()
    env.RELAY_USAGE_TOKEN = ''
    await pass(30 * MINUTE)
    expect(cloudflare.revoked).toEqual(['user-1'])
  })

  it('asks again every 20 seconds, not for everybody who comes', async () => {
    cloudflare.sent = null
    for (let n = 0; n < 5; n++) await lend(n)
    await pass(19_999)
    await lend(98)
    expect(cloudflare.asked).toBe(1)
    await pass(1)
    await lend(99)
    expect(cloudflare.asked).toBe(2)
  })

  it('knows what was used up until it hears otherwise', async () => {
    cloudflare.sent = { month: 0, today: DAY_BYTES, busiest: [] }
    expect(await lend()).toBe(null)
    cloudflare.sent = null
    await pass(3 * 24 * HOUR)
    expect(await lend()).toBe(null)
    cloudflare.sent = { month: DAY_BYTES, today: 0, busiest: [] }
    await pass(MINUTE)
    expect(await lend()).not.toBe(null)
  })
})

describe('a count that takes its time', () => {
  /** Cloudflare's analytics answer after so long. */
  const slow = (ms: number): void => {
    const now = Date.now()
    vi.useFakeTimers({ now, toFake: ['Date', 'setTimeout'] })
    vi.stubGlobal('fetch', async (...asked: Parameters<typeof fetch>) => {
      if (String(asked[0]).endsWith('/graphql'))
        await new Promise((resolve) => setTimeout(resolve, ms))
      return cloudflare.fetch(...asked)
    })
  }

  it('keeps nobody waiting for more than two seconds', async () => {
    slow(2500)
    const first = lend(0)
    await vi.advanceTimersByTimeAsync(1999)
    const answered = vi.fn()
    void first.then(answered)
    await vi.advanceTimersByTimeAsync(0)
    expect(answered).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(await first).toBe(null)
    // The answer comes all the same, and the next one has it.
    await vi.advanceTimersByTimeAsync(500)
    expect(await lend(1)).not.toBe(null)
    expect(cloudflare.asked).toBe(1)
  })

  it('counts for what is lent, as nobody waits there', async () => {
    await lend(0)
    vi.setSystemTime(START + 2 * MINUTE)
    slow(15_000)
    cloudflare.sent = { month: 0, today: DAY_BYTES, busiest: [] }
    const look = desk.alarm()
    await vi.advanceTimersByTimeAsync(15_000)
    await look
    expect(cloudflare.revoked).toEqual(['user-1'])
  })
})

describe('the log', () => {
  const lines = (): string[] =>
    vi.mocked(console.info).mock.calls.map(([line]) => String(line))

  it('says what was sent, and what by one of ours', async () => {
    await lend(0)
    const busiest: [string, number][] = [
      ['somebody', 9 * GB],
      ['user-1', 0.0123 * GB],
    ]
    cloudflare.sent = { month: 512.4 * GB, today: 9.04 * GB, busiest }
    await pass(2 * MINUTE)
    cloudflare.sent = null
    await pass(4 * MINUTE)
    expect(lines()).toEqual([
      '[relay] 1 lent, 9.04 GB today, 512 GB in 31 days, 0.0123 GB by one of them, counted 0 min ago',
      '[relay] 1 lent, 9.04 GB today, 512 GB in 31 days, 0.0123 GB by one of them, counted 2 min ago',
      '[relay] 1 lent, 9.04 GB today, 512 GB in 31 days, 0.0123 GB by one of them, counted 4 min ago',
    ])
  })
})

describe('the book', () => {
  it('is still there when the desk starts anew', async () => {
    const one = '192.0.2.7'
    for (let n = 0; n < HOME_LOGINS; n++) await lend(n, JAM, one)
    desk = await openDesk(env, storage)
    expect(await lend(99, JAM, one)).toBe(null)
    empty.add(room(4))
    await pass(62 * MINUTE)
    expect(cloudflare.revoked).toEqual(['user-5'])
  })

  it('and so is the last count', async () => {
    await lend(0)
    cloudflare.sent = null
    vi.setSystemTime(START + 14 * MINUTE)
    desk = await openDesk(env, storage)
    expect(await lend(1)).not.toBe(null)
  })
})

// All the accesses there are, in use around the clock,
// and new ones as soon as they are to be had, while the count lags behind.
describe('a month of heavy use', () => {
  const FREE = 1000 * GB
  const LAG = 3
  const DAY = 24 * HOUR

  /** Bytes in the busiest 31 days of 40, at so much a minute in all. */
  async function month(perMinute: number): Promise<number> {
    const days: number[] = []
    const sent = new Map<string, number>()
    const alive = new Map<string, number>()
    const total = (some: number[]): number =>
      some.reduce((sum, each) => sum + each, 0)
    const counts: { days: number[]; busiest: [string, number][] }[] = []
    const midnight = Math.floor(START / DAY) * DAY
    while (Date.now() < START + 40 * DAY) {
      const day = Math.floor((Date.now() - midnight) / DAY)
      if (days[day] === undefined) sent.clear()
      while (days.length <= day) days.push(0)
      for (let isMore = true; isMore && alive.size < MOST_LOGINS; ) {
        const full = Math.floor(cloudflare.lent.length / ROOM_LOGINS)
        const name = nameOf(await lend(full))
        isMore = name !== undefined
        if (name !== undefined) alive.set(name, Date.now() + JAM * 1000)
      }
      for (const name of alive.keys())
        sent.set(name, (sent.get(name) ?? 0) + perMinute / alive.size)
      if (alive.size > 0) days[day] += perMinute
      counts.push({
        days: [...days],
        busiest: [...sent].sort((a, b) => b[1] - a[1]).slice(0, 50),
      })
      if (counts.length > LAG + 1) counts.shift()
      // Asked for today and the 30 days before it, it knows those from then.
      const [known] = counts
      cloudflare.sent = {
        month: total(known.days.slice(Math.max(0, day - 30), day + 1)),
        today: known.days[day] ?? 0,
        busiest: known.days.length > day ? known.busiest : [],
      }
      const before = cloudflare.revoked.length
      await pass(alive.size > 0 ? MINUTE : 10 * MINUTE)
      for (const name of cloudflare.revoked.slice(before)) alive.delete(name)
      for (const [name, until] of alive)
        if (until <= Date.now()) alive.delete(name)
    }
    return Math.max(
      ...days.map((_, first) => total(days.slice(first, first + 31))),
    )
  }

  it.each([
    ['1 Gbit/s', 1],
    ['5 Gbit/s', 5],
  ])(
    'stays inside what is free at %s',
    async (_, gigabits) => {
      const bytes = await month((gigabits * 60 * GB) / 8)
      expect(bytes).toBeGreaterThan(FREE / 2)
      expect(bytes).toBeLessThan(FREE)
    },
    30_000,
  )
})

describe('borrowRelay', () => {
  const wish = { seconds: JAM, room: room(0) }
  const at = (get: () => unknown): Env => {
    const RELAY_DESK = { idFromName: (name: string) => name, get }
    return { ...env, RELAY_DESK } as unknown as Env
  }

  it('asks one desk, whoever asks', async () => {
    const get = vi.fn(() => desk)
    await borrowRelay(at(get), 'jam', wish)
    await borrowRelay(at(get), 'party', { seconds: 600 })
    expect(get.mock.calls).toEqual([['relay'], ['relay']])
    expect(cloudflare.lent.map((each) => each.customIdentifier)).toEqual([
      'jam',
      'party',
    ])
  })

  it('goes without when there is no key or it is switched off', async () => {
    const get = vi.fn(() => desk)
    const without = { TURN_KEY_ID: '', TURN_ENABLED: '0' }
    for (const [key, value] of Object.entries(without)) {
      const none = { ...at(get), [key]: value }
      expect(await borrowRelay(none, 'jam', wish)).toBe(null)
    }
    expect(get).not.toHaveBeenCalled()
  })

  it('and when the desk is out of reach', async () => {
    const lost = { lend: () => Promise.reject(new Error('lost')) }
    expect(
      await borrowRelay(
        at(() => lost),
        'jam',
        wish,
      ),
    ).toBe(null)
  })
})
