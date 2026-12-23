import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ClientMessage, PublicItem, PublicState } from '../src/protocol'
import { GOT_IT } from './song-link'
import { createReceiver } from './tv-receiver'

/** The TV's side of a connection, and the channel the phone opened on it. */
class FakeLink {
  static last: FakeLink | null = null
  iceGatheringState = 'complete'
  localDescription = { sdp: 'answer' }
  closed = false
  ondatachannel: ((event: { channel: unknown }) => void) | null = null
  readonly channel = {
    binaryType: '',
    sent: [] as unknown[],
    onmessage: (_event: { data: unknown }): void => undefined,
    onclose: (): void => undefined,
    send(data: unknown): void {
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
  return {
    link,
    rest: async () => {
      link.channel.onmessage({ data: whole.slice(7).buffer })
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
    expect(receiver.progress('a')).toBeCloseTo(7 / 25)
    expect(receiver.progress('b')).toBeNull()
    await rest()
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

  it('lets others go first after a failure, and stops after three', async () => {
    const { receiver, wanted } = setUp()
    receiver.follow(party(item('a'), item('b')))
    // Neither phone ever answers.
    await vi.advanceTimersByTimeAsync(200_000)
    expect(wanted()).toEqual(['a', 'b', 'a', 'b', 'a', 'b'])
    receiver.onRetry('b')
    expect(wanted().slice(6)).toEqual(['b'])
  })

  it('gives everyone new tries when the next singer comes on', async () => {
    const { receiver, wanted } = setUp()
    receiver.follow(party(item('a')))
    await vi.advanceTimersByTimeAsync(200_000)
    expect(wanted()).toHaveLength(3)
    receiver.follow(party(item('a')))
    expect(wanted()).toHaveLength(3)
    const video = item('v', { media: { kind: 'youtube', id: 'x' } })
    receiver.follow({ ...party(item('a')), current: video })
    expect(wanted()).toHaveLength(4)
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

  it('asks again after the TV itself was away', async () => {
    const { receiver, wanted } = setUp()
    receiver.follow(party(item('a')))
    // Nobody answers, three times.
    await vi.advanceTimersByTimeAsync(120_000)
    expect(wanted()).toEqual(['a', 'a', 'a'])
    receiver.follow(party(item('a')))
    expect(wanted()).toHaveLength(3)

    receiver.onWelcome()
    receiver.follow(party(item('a')))
    expect(wanted()).toHaveLength(4)
  })
})
