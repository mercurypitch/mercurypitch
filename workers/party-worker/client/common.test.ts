import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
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
  const seen = { online: [] as boolean[], gone: [] as number[], opened: 0 }
  const connection = connectParty('ABCD2345', {
    onOpen: () => {
      seen.opened += 1
    },
    onMessage: () => undefined,
    onStatus: (isOnline) => seen.online.push(isOnline),
    onGone: (code) => seen.gone.push(code),
  })
  return { connection, seen }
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
