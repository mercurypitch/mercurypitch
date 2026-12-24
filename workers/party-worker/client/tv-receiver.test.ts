import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ClientMessage, PublicItem, PublicState } from '../src/protocol'
import { FULL, GOT_IT } from './song-link'
import { createReceiver } from './tv-receiver'

/** One try nobody answers with the wait after it, six of them without the last
 * wait, and how long the TV rests once every phone had three. */
const TRY = 18_000
const SIX_TRIES = 6 * TRY - 3_000
const REST = 20_000

/** What a device says of itself: how the internet sees it. The addresses are
 * from the ranges kept for documentation. */
function offerFrom(address: string): string {
  return `v=0\r\na=candidate:1 1 udp 1686052607 ${address} 60001 typ srflx raddr 0.0.0.0 rport 0\r\n`
}

/** The TV's side of a connection, and the channel the phone opened on it. */
class FakeLink {
  static last: FakeLink | null = null
  iceGatheringState = 'complete'
  localDescription = { sdp: offerFrom('192.0.2.7') }
  closed = false
  ondatachannel: ((event: { channel: unknown }) => void) | null = null
  readonly channel = {
    binaryType: '',
    readyState: 'open',
    sent: [] as unknown[],
    onmessage: (_event: { data: unknown }): void => undefined,
    onclose: (() => undefined) as (() => void) | null,
    send(data: unknown): void {
      if (this.readyState !== 'open') throw new Error('InvalidStateError')
      this.sent.push(data)
    },
  }
  constructor() {
    FakeLink.last = this
  }
  addEventListener(): void {}
  removeEventListener(): void {}
  setRemoteDescription = async (): Promise<void> => undefined
  createAnswer = async (): Promise<object> => ({})
  setLocalDescription = async (): Promise<void> => {
    this.ondatachannel?.({ channel: this.channel })
  }
  close(): void {
    this.closed = true
  }
}

function item(id: string, more: Partial<PublicItem> = {}): PublicItem {
  return {
    id,
    media: { kind: 'phone', id: `song-${id}` },
    title: id,
    by: '',
    guestId: 'g1',
    guestName: 'Ana',
    arrival: 'coming',
    ...more,
  }
}

const ben = { guestId: 'g2', guestName: 'Ben' }

const party = (...queue: PublicItem[]): PublicState =>
  ({ current: null, queue }) as unknown as PublicState

function setUp() {
  const sent: ClientMessage[] = []
  const receiver = createReceiver({
    send: (message) => sent.push(message),
    onChange: () => undefined,
    onNote: () => undefined,
  })
  /** The songs it asked phones for, in order. */
  const wanted = (): string[] => {
    const ids: string[] = []
    for (const message of sent)
      if (message.t === 'want') ids.push(message.itemId)
    return ids
  }
  return { receiver, sent, wanted }
}

/** The phone connects and sends a song of `audio` bytes. */
async function sendSong(
  receiver: ReturnType<typeof setUp>['receiver'],
  id: string,
  audio = 10,
) {
  receiver.onSignal(id, 'offer')
  await vi.advanceTimersByTimeAsync(0)
  const link = FakeLink.last
  if (link === null) throw new Error('no connection')
  const stage = new TextEncoder().encode('{"kind":"song"}')
  const header = {
    songId: `song-${id}`,
    stageBytes: stage.byteLength,
    audioBytes: audio,
    mime: 'audio/mp4',
  }
  const whole = new Uint8Array(stage.byteLength + audio)
  whole.set(stage)
  link.channel.onmessage({ data: JSON.stringify(header) })
  link.channel.onmessage({ data: whole.slice(0, 7).buffer })
  const last = (): void =>
    link.channel.onmessage({ data: whole.slice(7).buffer })
  return {
    link,
    last,
    rest: async () => {
      last()
      await vi.waitFor(() => expect(link.channel.sent).toEqual([GOT_IT]))
    },
  }
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('window', globalThis)
  vi.stubGlobal('RTCPeerConnection', FakeLink)
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('the TV’s receiver', () => {
  it('takes one song at a time, in the order of the queue', async () => {
    const { receiver, sent, wanted } = setUp()
    receiver.follow(party(item('a'), item('b')))
    expect(wanted()).toEqual(['a'])
    const { rest } = await sendSong(receiver, 'a')
    expect(receiver.progress(item('a'))).toBeCloseTo(7 / 25)
    expect(receiver.progress(item('b'))).toBeNull()
    await rest()
    // All of it is here, though the room has yet to hear.
    expect(receiver.progress(item('a'))).toBe(1)
    expect(receiver.song('song-a')?.stage).toEqual({ kind: 'song' })
    expect(receiver.song('song-a')?.audio.size).toBe(10)
    expect(receiver.song('song-a')?.audio.type).toBe('audio/mp4')
    expect(sent).toContainEqual({ t: 'have', songIds: ['song-a'] })
    expect(wanted()).toEqual(['a', 'b'])
  })

  it('asks for nothing it has, that plays from elsewhere, or that no phone has', () => {
    const { receiver, wanted } = setUp()
    receiver.follow(
      party(
        item('a', { media: { kind: 'youtube', id: 'x' }, arrival: 'here' }),
        item('b', { arrival: 'missing' }),
      ),
    )
    expect(wanted()).toEqual([])
  })

  it('lets others go first after a failure, and takes its time after three', async () => {
    const { receiver, wanted } = setUp()
    receiver.follow(party(item('a'), item('b', ben)))
    // Neither phone ever answers.
    await vi.advanceTimersByTimeAsync(SIX_TRIES)
    expect(wanted()).toEqual(['a', 'b', 'a', 'b', 'a', 'b'])
    // Ben's song is taken out. A word from the room doesn't hurry Ana's.
    await vi.advanceTimersByTimeAsync(REST)
    expect(wanted().slice(6)).toEqual(['a'])
    receiver.follow(party(item('a')))
    await vi.advanceTimersByTimeAsync(TRY - 3000)
    receiver.follow(party(item('a')))
    expect(wanted()).toHaveLength(7)
    // It never gives up: the phone may have joined the Wi-Fi by now.
    await vi.advanceTimersByTimeAsync(10 * (TRY + REST))
    expect(wanted().length).toBeGreaterThan(14)
  })

  it('asks at once when the phone or someone at the TV wants another go', async () => {
    const { receiver, wanted } = setUp()
    receiver.follow(party(item('a'), item('b', ben)))
    await vi.advanceTimersByTimeAsync(SIX_TRIES)
    receiver.onRetry('b')
    expect(wanted().slice(6)).toEqual(['b'])

    const other = setUp()
    other.receiver.follow(party(item('a')))
    await vi.advanceTimersByTimeAsync(3 * TRY)
    expect(other.wanted()).toHaveLength(3)
    other.receiver.askAgain('a')
    expect(other.wanted()).toHaveLength(4)
  })

  it('starts anew for someone who asks while a try hangs', async () => {
    const { receiver, wanted } = setUp()
    receiver.follow(party(item('a'), item('b', ben)))
    receiver.onSignal('a', offerFrom('192.0.2.7'))
    await vi.advanceTimersByTimeAsync(5000)
    // Ben's phone has nothing to do with it.
    receiver.onRetry('b')
    expect(wanted()).toEqual(['a'])
    receiver.askAgain('a')
    // Ana's phone had its turn, so Ben's goes first now.
    expect(wanted()).toEqual(['a', 'b'])
    await vi.advanceTimersByTimeAsync(5000)
    receiver.onRetry('b')
    expect(wanted()).toEqual(['a', 'b', 'a'])
    // Nothing failed, so nothing is wrong yet.
    expect(receiver.trouble(item('a'))).toBeNull()
  })

  it('asks for the song someone at the TV wants, before those that rest', async () => {
    const { receiver, wanted } = setUp()
    receiver.follow(party(item('a'), item('b', ben)))
    await vi.advanceTimersByTimeAsync(SIX_TRIES)
    receiver.askAgain('b')
    expect(wanted().slice(6)).toEqual(['b'])
    // Then the other one has rested enough as well.
    await vi.advanceTimersByTimeAsync(TRY)
    expect(wanted().slice(6)).toEqual(['b', 'a'])
  })

  it('gives every phone its turn while one keeps coming back', async () => {
    const { receiver, wanted } = setUp()
    receiver.follow(party(item('a'), item('b', ben)))
    // No phone can be reached, and Ana's loses the room every eight seconds.
    for (let n = 0; n < 15; n += 1) {
      await vi.advanceTimersByTimeAsync(8000)
      receiver.onRetry('a')
    }
    // Ben's can be from now on, and nobody tells the TV. A try that is running
    // has to fail first, and his phone rests after that.
    const before = wanted().length
    for (let n = 0; n < 7 && wanted().indexOf('b', before) === -1; n += 1) {
      await vi.advanceTimersByTimeAsync(8000)
      receiver.onRetry('a')
    }
    expect(wanted().slice(before)).toContain('b')
    await (await sendSong(receiver, 'b')).rest()
    expect(receiver.progress(item('b'))).toBe(1)
  })

  it('lets a try go on that has just got further, however often someone asks', async () => {
    const { receiver, wanted } = setUp()
    receiver.follow(party(item('a')))
    const askEverySecond = async (): Promise<void> => {
      for (let n = 0; n < 3; n += 1) {
        await vi.advanceTimersByTimeAsync(1000)
        receiver.askAgain('a')
      }
    }
    // Both sides look for their addresses, one after the other.
    await askEverySecond()
    receiver.onSignal('a', offerFrom('192.0.2.7'))
    await askEverySecond()
    expect(wanted()).toHaveLength(1)
    // It came to nothing, and nobody has to ask once more.
    await vi.advanceTimersByTimeAsync(1000)
    expect(wanted()).toHaveLength(2)

    // A song that is coming in is left alone.
    const { rest } = await sendSong(receiver, 'a')
    await vi.advanceTimersByTimeAsync(5000)
    receiver.askAgain('a')
    receiver.onRetry('a')
    await rest()
    expect(receiver.progress(item('a'))).toBe(1)
    expect(wanted()).toHaveLength(2)
  })

  it('gives a slow phone all its time the second time, however often someone asks', async () => {
    const { receiver, wanted } = setUp()
    receiver.follow(party(item('a')))
    const pressFor = async (seconds: number): Promise<void> => {
      for (let n = 0; n < seconds; n += 1) {
        await vi.advanceTimersByTimeAsync(1000)
        receiver.askAgain('a')
      }
    }
    // It hasn't answered: asking it again wouldn't make it any faster.
    await pressFor(6)
    expect(wanted()).toHaveLength(1)
    receiver.onSignal('a', offerFrom('192.0.2.7'))
    await pressFor(5)
    expect(wanted()).toHaveLength(2)
    receiver.onSignal('a', offerFrom('192.0.2.7'))
    await pressFor(10)
    expect(wanted()).toHaveLength(2)
    // Its singer knows more than whoever presses OK: there is a way now.
    receiver.onRetry('a')
    expect(wanted()).toHaveLength(3)
  })

  it('knows that a phone it can’t reach has no way for its other songs either', async () => {
    const { receiver, wanted } = setUp()
    const [a, b, c] = [item('a'), item('b'), item('c', ben)]
    receiver.follow(party(a, b, c))
    await vi.advanceTimersByTimeAsync(TRY)
    expect(receiver.trouble(b)).toBe('quiet')
    expect(receiver.trouble(c)).toBeNull()
    // Ben is next, and of Ana's songs always the one she sings first.
    await vi.advanceTimersByTimeAsync(2 * TRY)
    expect(wanted()).toEqual(['a', 'c', 'a', 'c'])
    const second = await sendSong(receiver, 'c')
    await second.rest()
    expect(wanted().slice(4)).toEqual(['a'])
    // Her phone is there after all.
    const first = await sendSong(receiver, 'a')
    expect(receiver.trouble(b)).toBeNull()
    await first.rest()
    expect(wanted().slice(5)).toEqual(['b'])
  })

  it('lets a phone’s other song go first when one breaks off', async () => {
    const { receiver, wanted } = setUp()
    receiver.follow(party(item('a'), item('b')))
    await sendSong(receiver, 'a')
    await vi.advanceTimersByTimeAsync(TRY)
    expect(receiver.trouble(item('a'))).toBe('broken')
    expect(receiver.trouble(item('b'))).toBeNull()
    expect(wanted()).toEqual(['a', 'b'])
  })

  it('gives everyone new tries when the next singer comes on', async () => {
    const { receiver, wanted } = setUp()
    receiver.follow(party(item('a')))
    await vi.advanceTimersByTimeAsync(3 * TRY)
    expect(wanted()).toHaveLength(3)
    receiver.follow(party(item('a')))
    expect(wanted()).toHaveLength(3)
    const video = item('v', { media: { kind: 'youtube', id: 'x' } })
    receiver.follow({ ...party(item('a')), current: video })
    expect(wanted()).toHaveLength(4)
  })

  it('asks a phone at once that was away and is back', async () => {
    const { receiver, wanted } = setUp()
    receiver.follow(party(item('a')))
    await vi.advanceTimersByTimeAsync(3 * TRY)
    receiver.follow(party(item('a', { arrival: 'missing' })))
    expect(wanted()).toHaveLength(3)
    receiver.follow(party(item('a')))
    expect(wanted()).toHaveLength(4)
  })

  it('knows why a song isn’t here, until it is', async () => {
    const { receiver } = setUp()
    const a = item('a')
    receiver.follow(party(a))
    expect(receiver.trouble(a)).toBeNull()
    // A phone in a pocket: it doesn't say a word.
    await vi.advanceTimersByTimeAsync(TRY)
    expect(receiver.trouble(a)).toBe('quiet')
    for (const [address, trouble] of [
      ['198.51.100.9', 'apart'],
      ['192.0.2.7', 'fenced'],
    ]) {
      receiver.onSignal('a', offerFrom(address))
      await vi.advanceTimersByTimeAsync(TRY)
      expect(receiver.trouble(a)).toBe(trouble)
    }
    // It stays so while the next try runs, and is over when the song comes.
    await vi.advanceTimersByTimeAsync(REST)
    expect(receiver.trouble(a)).toBe('fenced')
    await (await sendSong(receiver, 'a')).rest()
    expect(receiver.trouble(a)).toBeNull()
  })

  it('tells a song that broke off from a phone it can’t reach', async () => {
    const { receiver } = setUp()
    receiver.follow(party(item('a')))
    await sendSong(receiver, 'a')
    await vi.advanceTimersByTimeAsync(TRY)
    expect(receiver.trouble(item('a'))).toBe('broken')
  })

  it('hangs up on a song that is taken out, too long or not the one asked for', async () => {
    const { receiver } = setUp()
    receiver.follow(party(item('a')))
    const first = await sendSong(receiver, 'a')
    receiver.follow(party())
    expect(first.link.closed).toBe(true)

    receiver.follow(party(item('b')))
    const second = await sendSong(receiver, 'b')
    second.link.channel.onmessage({ data: new ArrayBuffer(99) })
    expect(second.link.closed).toBe(true)
    expect(receiver.songIds()).toEqual([])
  })

  it('makes room by dropping what was sung, never what still waits', async () => {
    const { receiver, wanted } = setUp()
    const big = 40 * 1024 * 1024
    for (const id of ['a', 'b']) {
      receiver.follow(party(item(id)))
      await (await sendSong(receiver, id, big)).rest()
    }
    receiver.follow(party(item('b', { arrival: 'here' }), item('c')))
    await (await sendSong(receiver, 'c', big)).rest()
    expect(receiver.songIds()).toEqual(['song-b', 'song-c'])
    expect(wanted()).toEqual(['a', 'b', 'c'])
  })

  it('tells a phone that it is full, and asks again once there is room', async () => {
    const { receiver, wanted } = setUp()
    const big = 40 * 1024 * 1024
    const queue = [item('a'), item('b'), item('c')]
    receiver.follow(party(...queue))
    for (const id of ['a', 'b'])
      await (await sendSong(receiver, id, big)).rest()
    const { link } = await sendSong(receiver, 'c', big)
    expect(link.channel.sent).toEqual([FULL])
    expect(receiver.trouble(item('c'))).toBeNull()
    receiver.follow(party(...queue))
    expect(wanted()).toEqual(['a', 'b', 'c'])
    // The first one was sung.
    receiver.follow(party(...queue.slice(1)))
    expect(wanted()).toEqual(['a', 'b', 'c', 'c'])
  })

  it('has a song whose phone is gone with its last byte', async () => {
    const { receiver, sent } = setUp()
    receiver.follow(party(item('a')))
    const { link, last } = await sendSong(receiver, 'a')
    last()
    link.channel.readyState = 'closed'
    link.channel.onclose?.()
    await vi.waitFor(() =>
      expect(sent).toContainEqual({ t: 'have', songIds: ['song-a'] }),
    )
    expect(receiver.trouble(item('a'))).toBeNull()
  })

  it('asks again after the TV itself was away', async () => {
    const { receiver, wanted } = setUp()
    receiver.follow(party(item('a')))
    // Nobody answers, three times.
    await vi.advanceTimersByTimeAsync(3 * TRY)
    expect(wanted()).toEqual(['a', 'a', 'a'])
    receiver.follow(party(item('a')))
    expect(wanted()).toHaveLength(3)

    receiver.onWelcome()
    // What went wrong meanwhile was no phone's doing.
    expect(receiver.trouble(item('a'))).toBeNull()
    receiver.follow(party(item('a')))
    expect(wanted()).toHaveLength(4)
    // It asked, and lost the room before the phone could answer.
    receiver.onWelcome()
    receiver.follow(party(item('a')))
    expect(wanted()).toHaveLength(5)
  })

  it('keeps the order of the queue when it was the TV that was away', async () => {
    const { receiver, wanted } = setUp()
    receiver.follow(party(item('a'), item('b', ben)))
    // What it asks goes nowhere, until it has the room again.
    await vi.advanceTimersByTimeAsync(TRY)
    expect(wanted()).toEqual(['a', 'b'])
    receiver.onWelcome()
    receiver.follow(party(item('a'), item('b', ben)))
    expect(wanted().slice(2)).toEqual(['a'])
  })

  it('asks nobody once the party is another page’s', async () => {
    const { receiver, wanted } = setUp()
    receiver.follow(party(item('a')))
    const { link } = await sendSong(receiver, 'a')
    receiver.follow(null)
    expect(link.closed).toBe(true)
    await vi.advanceTimersByTimeAsync(3 * TRY)
    expect(wanted()).toEqual(['a'])
  })
})
