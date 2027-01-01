import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { connectRoom } from '../../party-shared/client/socket'
import { connectParty, store } from './common'

/** A socket the test opens, answers and closes by hand. */
class FakeSocket {
  static all: FakeSocket[] = []
  static get last(): FakeSocket {
    const socket = FakeSocket.all[FakeSocket.all.length - 1]
    if (socket === undefined) throw new Error('no connection was tried')
    return socket
  }
  readyState = 0
  readonly sent: string[] = []
  closed = false
  onopen = (): void => undefined
  onmessage = (_event: { data: string }): void => undefined
  onclose = (_event: { code: number }): void => undefined
  constructor(readonly url: string) {
    FakeSocket.all.push(this)
  }
  send(data: string): void {
    this.sent.push(data)
  }
  close(): void {
    this.closed = true
  }
  open(): void {
    this.readyState = 1
    this.onopen()
  }
  answer(data = 'pong'): void {
    this.onmessage({ data })
  }
  drop(code = 1006): void {
    this.readyState = 3
    this.onclose({ code })
  }
}

let page: EventTarget & { visibilityState: string }
let exists: number

function join() {
  const seen = {
    online: [] as boolean[],
    doubts: [] as boolean[],
    gone: [] as number[],
    opened: 0,
  }
  const connection = connectParty('ABCD2345', {
    onOpen: () => {
      seen.opened += 1
    },
    onMessage: () => undefined,
    onStatus: (isOnline) => seen.online.push(isOnline),
    onDoubt: (isInDoubt) => seen.doubts.push(isInDoubt),
    onGone: (code) => seen.gone.push(code),
  })
  return { connection, seen }
}

/** What a browser may say when the page is in front again. */
const RETURNS: Record<string, () => void> = {
  visibilitychange: () => page.dispatchEvent(new Event('visibilitychange')),
  pageshow: () =>
    window.dispatchEvent(
      Object.assign(new Event('pageshow'), { persisted: true }),
    ),
  focus: () => window.dispatchEvent(new Event('focus')),
  online: () => window.dispatchEvent(new Event('online')),
}

beforeEach(() => {
  vi.useFakeTimers()
  FakeSocket.all = []
  exists = 200
  page = Object.assign(new EventTarget(), { visibilityState: 'visible' })
  const view = Object.assign(new EventTarget(), {
    location: { protocol: 'https:', host: 'party.test' },
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
    setInterval: globalThis.setInterval,
    clearInterval: globalThis.clearInterval,
  })
  vi.stubGlobal('window', view)
  vi.stubGlobal('document', page)
  vi.stubGlobal('WebSocket', FakeSocket)
  vi.stubGlobal('fetch', async () => ({ status: exists }))
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('the connection to the party', () => {
  it('stays while the room answers', async () => {
    const { seen } = join()
    FakeSocket.last.open()
    for (let n = 0; n < 10; n += 1) {
      await vi.advanceTimersByTimeAsync(25_000)
      expect(FakeSocket.last.sent).toHaveLength(n + 1)
      FakeSocket.last.answer()
    }
    expect(FakeSocket.all).toHaveLength(1)
    expect(seen.online).toEqual([true])
  })

  it('is made anew when what was sent gets no answer', async () => {
    const { connection, seen } = join()
    const dead = FakeSocket.last
    dead.open()
    expect(connection.send({ t: 'pause' })).toBe(true)
    // More messages don't put the end off.
    await vi.advanceTimersByTimeAsync(3_000)
    connection.send({ t: 'resume' })
    await vi.advanceTimersByTimeAsync(2_100)
    expect(seen.online).toEqual([true, false])
    expect(dead.closed).toBe(true)
    await vi.advanceTimersByTimeAsync(1_000)
    expect(FakeSocket.all).toHaveLength(2)
    FakeSocket.last.open()
    expect(seen.online).toEqual([true, false, true])

    // The dead one's late goodbye means nothing any more.
    dead.drop()
    dead.answer('{"t":"state"}')
    await vi.advanceTimersByTimeAsync(20_000)
    expect(FakeSocket.all).toHaveLength(2)
    expect(seen.online).toEqual([true, false, true])
  })

  it('is looked at when the phone comes back to the page', async () => {
    const { seen } = join()
    FakeSocket.last.open()
    page.dispatchEvent(new Event('visibilitychange'))
    expect(FakeSocket.last.sent).toEqual(['ping'])
    await vi.advanceTimersByTimeAsync(5_100)
    expect(seen.online).toEqual([true, false])
  })

  it('doesn’t wait for the next try when the network is back', async () => {
    join()
    for (let n = 0; n < 5; n += 1) {
      FakeSocket.last.drop()
      await vi.advanceTimersByTimeAsync(10_000)
    }
    const tries = FakeSocket.all.length
    FakeSocket.last.drop()
    window.dispatchEvent(new Event('online'))
    expect(FakeSocket.all).toHaveLength(tries + 1)
  })

  it('gives up on one that never opens', async () => {
    join()
    await vi.advanceTimersByTimeAsync(10_100)
    expect(FakeSocket.last.closed).toBe(true)
    await vi.advanceTimersByTimeAsync(1_000)
    expect(FakeSocket.all).toHaveLength(2)
  })

  it('learns of the end of a party it slept through', async () => {
    const { seen } = join()
    // Offline itself when it asks for the first time.
    vi.stubGlobal('fetch', async () => {
      throw new Error('offline')
    })
    for (let n = 0; n < 3; n += 1) {
      FakeSocket.last.drop()
      await vi.advanceTimersByTimeAsync(10_000)
    }
    expect(seen.gone).toEqual([])
    exists = 404
    vi.stubGlobal('fetch', async () => ({ status: exists }))
    for (let n = 0; n < 3; n += 1) {
      FakeSocket.last.drop()
      await vi.advanceTimersByTimeAsync(10_000)
    }
    expect(seen.gone).toEqual([4404])
  })
})

const tellEverything = (): void =>
  Object.keys(RETURNS).forEach((event) => RETURNS[event]!())

describe('coming back to the page', () => {
  it.each(Object.keys(RETURNS))(
    'replaces a dead connection that says it is open (%s)',
    async (event) => {
      const { seen } = join()
      const dead = FakeSocket.last
      dead.open()
      RETURNS[event]!()
      expect(dead.sent).toEqual(['ping'])
      await vi.advanceTimersByTimeAsync(1_400)
      expect(FakeSocket.all).toHaveLength(1)
      await vi.advanceTimersByTimeAsync(200)
      // The next one is under way already: nobody waits for a retry timer.
      expect(FakeSocket.all).toHaveLength(2)
      FakeSocket.last.open()
      expect(dead.closed).toBe(true)
      expect(seen.opened).toBe(2)
      expect(seen.online).toEqual([true, false, true])
    },
  )

  it.each(Object.keys(RETURNS))(
    'ends the wait for the next try (%s)',
    async (event) => {
      join()
      for (let n = 0; n < 4; n += 1) {
        FakeSocket.last.drop()
        await vi.advanceTimersByTimeAsync(10_000)
      }
      const tries = FakeSocket.all.length
      FakeSocket.last.drop()
      RETURNS[event]!()
      expect(FakeSocket.all).toHaveLength(tries + 1)
    },
  )

  it('leaves no trace when the room answers at once', async () => {
    const { seen } = join()
    FakeSocket.last.open()
    RETURNS.visibilitychange!()
    await vi.advanceTimersByTimeAsync(100)
    FakeSocket.last.answer()
    await vi.advanceTimersByTimeAsync(20_000)
    expect(FakeSocket.all).toHaveLength(1)
    expect(seen).toMatchObject({ online: [true], doubts: [], opened: 1 })
  })

  it('says that the screen may be old while the answer takes a moment', async () => {
    const { seen } = join()
    FakeSocket.last.open()
    RETURNS.visibilitychange!()
    await vi.advanceTimersByTimeAsync(300)
    expect(seen.doubts).toEqual([true])
    // Any word will do.
    FakeSocket.last.answer('{"t":"state"}')
    expect(seen.doubts).toEqual([true, false])
    await vi.advanceTimersByTimeAsync(5_000)
    expect(FakeSocket.all).toHaveLength(1)
    expect(seen.online).toEqual([true])
  })

  it('asks once, however many events tell of one return', async () => {
    const { seen } = join()
    FakeSocket.last.open()
    tellEverything()
    expect(FakeSocket.last.sent).toEqual(['ping'])
    await vi.advanceTimersByTimeAsync(1_600)
    tellEverything()
    expect(FakeSocket.all).toHaveLength(2)
    expect(seen.online).toEqual([true])
  })

  it('keeps a slow connection that answers while the second try is under way', async () => {
    const { connection, seen } = join()
    const slow = FakeSocket.last
    slow.open()
    RETURNS.visibilitychange!()
    await vi.advanceTimersByTimeAsync(1_600)
    const spare = FakeSocket.last
    expect(spare).not.toBe(slow)
    // Slow or dead: it goes out, as it would without a second try.
    expect(connection.send({ t: 'pause' })).toBe(true)
    expect(spare.sent).toEqual([])

    await vi.advanceTimersByTimeAsync(1_400)
    slow.answer()
    expect(spare.closed).toBe(true)
    expect(slow.closed).toBe(false)
    expect(connection.send({ t: 'pause' })).toBe(true)
    slow.answer()
    spare.open()
    await vi.advanceTimersByTimeAsync(20_000)
    expect(FakeSocket.all).toHaveLength(2)
    expect(seen).toMatchObject({ online: [true], opened: 1, gone: [] })
  })

  it('goes on with the second try when the first one is given up', async () => {
    const { seen } = join()
    const dead = FakeSocket.last
    dead.open()
    RETURNS.visibilitychange!()
    await vi.advanceTimersByTimeAsync(5_100)
    expect(dead.closed).toBe(true)
    expect(seen.online).toEqual([true, false])
    await vi.advanceTimersByTimeAsync(4_000)
    expect(FakeSocket.all).toHaveLength(2)
    FakeSocket.last.open()
    expect(seen).toMatchObject({ online: [true, false, true], opened: 2 })
  })

  it('tries again beside a dead connection when a second try is refused', async () => {
    join()
    FakeSocket.last.open()
    RETURNS.visibilitychange!()
    await vi.advanceTimersByTimeAsync(1_600)
    FakeSocket.last.drop()
    expect(FakeSocket.all).toHaveLength(2)
    await vi.advanceTimersByTimeAsync(1_600)
    expect(FakeSocket.all).toHaveLength(3)
  })

  it('opens at last on a slow network, however often the page is looked at', async () => {
    const { seen } = join()
    // Every connection takes six seconds to open, and the page is touched
    // every four.
    const born = new Map<FakeSocket, number>()
    for (let second = 0; second < 60; second += 1) {
      for (const socket of FakeSocket.all) {
        if (!born.has(socket)) born.set(socket, second)
        const isDue = second - (born.get(socket) ?? second) >= 6
        if (isDue && socket.readyState === 0 && !socket.closed) socket.open()
        if (socket.readyState === 1 && socket.sent.length > 0) {
          socket.sent.length = 0
          socket.answer()
        }
      }
      if (second % 4 === 3) RETURNS.focus!()
      await vi.advanceTimersByTimeAsync(1_000)
    }
    expect(seen.online).toEqual([false, true])
    expect(FakeSocket.all.length).toBeLessThanOrEqual(2)
  })

  it('closes the second try too when the party turns out to be over', async () => {
    const { seen } = join()
    const old = FakeSocket.last
    old.open()
    RETURNS.visibilitychange!()
    await vi.advanceTimersByTimeAsync(1_600)
    old.readyState = 3
    old.onclose({ code: 4410 })
    expect(FakeSocket.last.closed).toBe(true)
    expect(seen.gone).toEqual([4410])
    await vi.advanceTimersByTimeAsync(30_000)
    expect(FakeSocket.all).toHaveLength(2)
  })

  it('doesn’t go by the patience of a ping from before the phone slept', async () => {
    const { connection, seen } = join()
    FakeSocket.last.open()
    connection.send({ t: 'pause' })
    await vi.advanceTimersByTimeAsync(1_000)
    RETURNS.visibilitychange!()
    await vi.advanceTimersByTimeAsync(4_900)
    expect(seen.online).toEqual([true])
    await vi.advanceTimersByTimeAsync(200)
    expect(seen.online).toEqual([true, false])
  })

  it('makes a connection that closes on the way back anew at once, and only once', async () => {
    const { seen } = join()
    FakeSocket.last.open()
    RETURNS.visibilitychange!()
    FakeSocket.last.drop()
    expect(FakeSocket.all).toHaveLength(2)
    // The network isn’t back yet: from here the tries keep their distance.
    FakeSocket.last.drop()
    expect(FakeSocket.all).toHaveLength(2)
    await vi.advanceTimersByTimeAsync(1_100)
    expect(FakeSocket.all).toHaveLength(3)
    expect(seen.gone).toEqual([])
  })

  it('notices a connection that closed without a word', () => {
    const { seen } = join()
    FakeSocket.last.open()
    FakeSocket.last.readyState = 3
    RETURNS.visibilitychange!()
    expect(FakeSocket.all).toHaveLength(2)
    expect(seen.online).toEqual([true, false])
  })

  it('starts over a try that hung while the phone slept, and leaves a new one alone', async () => {
    const { seen } = join()
    const hung = FakeSocket.last
    await vi.advanceTimersByTimeAsync(1_000)
    RETURNS.online!()
    expect(FakeSocket.all).toHaveLength(1)
    await vi.advanceTimersByTimeAsync(3_000)
    RETURNS.visibilitychange!()
    RETURNS.online!()
    expect(hung.closed).toBe(true)
    expect(FakeSocket.all).toHaveLength(2)
    // The next return, even a late one, gives that try its time.
    await vi.advanceTimersByTimeAsync(4_000)
    RETURNS.focus!()
    expect(FakeSocket.all).toHaveLength(2)
    FakeSocket.last.open()
    expect(seen).toMatchObject({ online: [false, true], opened: 1 })
  })

  it('starts over the second try too once the phone has slept through its time', async () => {
    const { seen } = join()
    await vi.advanceTimersByTimeAsync(4_000)
    RETURNS.visibilitychange!()
    const second = FakeSocket.last
    await vi.advanceTimersByTimeAsync(2_000)
    // Asleep: a minute goes by on the clock, and no timer runs.
    vi.setSystemTime(Date.now() + 60_000)
    RETURNS.visibilitychange!()
    expect(second.closed).toBe(true)
    expect(FakeSocket.all).toHaveLength(3)
    FakeSocket.last.open()
    expect(seen).toMatchObject({ online: [false, false, true], opened: 1 })
  })

  it('isn’t what the page’s own start is taken for', async () => {
    join()
    await vi.advanceTimersByTimeAsync(4_000)
    window.dispatchEvent(
      Object.assign(new Event('pageshow'), { persisted: false }),
    )
    expect(FakeSocket.all).toHaveLength(1)
  })

  it('does nothing while the page is still behind another one', async () => {
    join()
    FakeSocket.last.open()
    page.visibilityState = 'hidden'
    tellEverything()
    expect(FakeSocket.last.sent).toEqual([])
  })

  it('brings nothing back that the page has closed', async () => {
    const online: boolean[] = []
    const connection = connectRoom('/ws', '/info', {
      onOpen: () => undefined,
      onMessage: () => undefined,
      onStatus: (isOnline) => online.push(isOnline),
      onDoubt: () => online.push(false),
      onGone: () => undefined,
    })
    FakeSocket.last.open()
    RETURNS.visibilitychange!()
    await vi.advanceTimersByTimeAsync(1_600)
    connection.close()
    expect(FakeSocket.all.every((socket) => socket.closed)).toBe(true)
    tellEverything()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(FakeSocket.all).toHaveLength(2)
    // Up, and in doubt when the page was closed.
    expect(online).toEqual([true, false])
    expect(vi.getTimerCount()).toBe(0)
  })
})

describe('what a page stores', () => {
  it('stays for the visit in a browser that stores nothing', () => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new Error('blocked')
      },
    })
    expect(store.get('name')).toBeNull()
    store.set('name', 'Ana')
    expect(store.get('name')).toBe('Ana')
    store.remove('name')
    expect(store.get('name')).toBeNull()
  })
})
