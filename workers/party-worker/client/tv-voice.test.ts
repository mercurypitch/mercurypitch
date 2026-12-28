import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ClientMessage, PublicItem } from '../src/protocol'
import { createTvVoice } from './tv-voice'

const RELAY = [{ urls: ['turn:relay.test'], username: 'u', credential: 'c' }]

/** The TV's side of a connection. */
class FakeLink {
  static all: FakeLink[] = []
  readonly hasRelay: boolean
  iceGatheringState = 'complete'
  localDescription = { sdp: 'answer' }
  isClosed = false
  ondatachannel: ((event: { channel: unknown }) => void) | null = null
  readonly channel = {
    label: 'adele',
    onclose: null as (() => void) | null,
    onmessage: null as ((event: { data: unknown }) => void) | null,
  }
  constructor({ iceServers }: RTCConfiguration) {
    this.hasRelay = iceServers === RELAY
    FakeLink.all.push(this)
  }
  addEventListener(): void {}
  removeEventListener(): void {}
  setRemoteDescription = async (): Promise<void> => undefined
  createAnswer = async (): Promise<object> => ({})
  setLocalDescription = async (): Promise<void> => undefined
  getStats = async (): Promise<Map<string, object>> =>
    new Map<string, object>([
      ['t', { type: 'transport', selectedCandidatePairId: 'pair' }],
      ['pair', { localCandidateId: 'mine', remoteCandidateId: 'theirs' }],
      ['mine', { candidateType: 'host' }],
      ['theirs', { candidateType: this.hasRelay ? 'relay' : 'host' }],
    ])
  close(): void {
    this.isClosed = true
  }
}

const song = (id: string): PublicItem => ({ id }) as unknown as PublicItem

function setUp() {
  const sent: ClientMessage[] = []
  const heard: number[] = []
  const levels: number[] = []
  const links: boolean[] = []
  const states: string[] = []
  const notes: string[] = []
  const voice = createTvVoice({
    send: (message) => sent.push(message),
    onPitch: (_, midi, level) => {
      heard.push(midi)
      levels.push(level)
    },
    onLink: (isOn) => links.push(isOn),
    onState: (state) => states.push(state),
    onNote: (line) => notes.push(line),
  })
  const offer = (itemId: string, n?: number, wait?: number): void =>
    voice.onMessage({ t: 'voice', itemId, n, sdp: 'offer', wait })
  const lend = (itemId: string): void =>
    voice.onMessage({ t: 'voiceRelay', itemId, servers: RELAY })
  return { voice, sent, heard, levels, links, states, notes, offer, lend }
}
const settle = (): Promise<unknown> => vi.advanceTimersByTimeAsync(0)

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('window', {
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
    addEventListener: () => undefined,
  })
  vi.stubGlobal('RTCPeerConnection', FakeLink)
  FakeLink.all = []
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('the singer’s phone at the TV', () => {
  it('is answered with the number of its offer, and heard', async () => {
    const { voice, sent, heard, links, notes, offer } = setUp()
    voice.follow(song('i1'))
    offer('i1', 7)
    await settle()
    expect(sent).toEqual([{ t: 'voice', itemId: 'i1', n: 7, sdp: 'answer' }])
    const [link] = FakeLink.all
    link.ondatachannel?.({ channel: link.channel })
    link.channel.onmessage?.({ data: '[1,60.5]' })
    link.channel.onmessage?.({ data: '[2,900]' })
    link.channel.onmessage?.({ data: 'nonsense' })
    await settle()
    expect(heard).toEqual([60.5])
    expect(links).toEqual([true])
    expect(voice.face()).toBe('adele')
    expect(notes).toEqual([
      'the singer’s phone is the microphone (offer ? ms, answer 0 ms, open 0 ms)',
    ])
    link.channel.onclose?.()
    expect(links).toEqual([true, false])
  })

  it('meets the TV over the relay it asked for, in this song only', async () => {
    const { voice, notes, offer, lend } = setUp()
    voice.follow(song('i1'))
    lend('i0')
    offer('i1')
    lend('i1')
    // It hangs on to the way that is open, until the phone offers anew.
    expect(FakeLink.all.map(({ isClosed }) => isClosed)).toEqual([false])
    offer('i1')
    voice.follow(song('i2'))
    offer('i1')
    offer('i2')
    await settle()
    expect(FakeLink.all.map(({ hasRelay }) => hasRelay)).toEqual([
      ...[false, true, false],
    ])
    const [, relayed] = FakeLink.all
    relayed.ondatachannel?.({ channel: relayed.channel })
    await settle()
    expect(notes).toEqual([
      'the singer’s phone is the microphone, over the relay (offer ? ms, answer 0 ms, open 0 ms)',
    ])
  })

  it('answers only the last offer', async () => {
    const { voice, sent, offer } = setUp()
    voice.follow(song('i1'))
    offer('i1', 1)
    offer('i1', 2)
    await settle()
    expect(sent.map((message) => 'n' in message && message.n)).toEqual([2])
    expect(FakeLink.all[0].isClosed).toBe(true)
  })

  it('logs where the time went until the phone was heard', async () => {
    const { voice, notes, offer } = setUp()
    voice.follow(song('i1'))
    offer('i1', 1, 210)
    await settle()
    await vi.advanceTimersByTimeAsync(45)
    const [link] = FakeLink.all
    link.ondatachannel?.({ channel: link.channel })
    await settle()
    expect(notes).toEqual([
      'the singer’s phone is the microphone (offer 210 ms, answer 0 ms, open 45 ms)',
    ])
  })

  it('tracks connecting, listening with voice level, clean off on bye, and lost on drop', async () => {
    const { voice, levels, states, offer } = setUp()
    voice.follow(song('i1'))
    offer('i1', 1)
    await settle()
    const [first] = FakeLink.all
    first.ondatachannel?.({ channel: first.channel })
    first.channel.onmessage?.({ data: '[1,60.5,0.72]' })
    first.channel.onmessage?.({ data: '[2,62]' })
    expect(levels).toEqual([0.72, 0.65])
    // Singer tapped Stop: repeated 'bye' packets return cleanly to 'off' once.
    first.channel.onmessage?.({ data: 'bye' })
    first.channel.onmessage?.({ data: 'bye' })
    first.channel.onmessage?.({ data: 'bye' })
    first.channel.onclose?.()
    expect(states).toEqual(['connecting', 'listening', 'off'])

    // Connection drops mid-song without 'bye': becomes 'lost', then recovers.
    offer('i1', 2)
    await settle()
    const [, second] = FakeLink.all
    second.ondatachannel?.({ channel: second.channel })
    second.channel.onmessage?.({ data: '[1,64,0.6]' })
    second.channel.onclose?.()
    expect(states).toEqual([
      'connecting',
      'listening',
      'off',
      'connecting',
      'listening',
      'lost',
    ])

    // Stale silence without frames for > 3.5 s while listening marks 'lost'.
    offer('i1', 3)
    await settle()
    const [, , third] = FakeLink.all
    third.ondatachannel?.({ channel: third.channel })
    await vi.advanceTimersByTimeAsync(4000)
    expect(states[states.length - 1]).toBe('lost')
  })

  it('keeps an open channel alive across silence and recovers on the next pitch', async () => {
    const { voice, heard, links, states, offer } = setUp()
    voice.follow(song('i1'))
    offer('i1', 1)
    await settle()
    const [link] = FakeLink.all
    link.ondatachannel?.({ channel: link.channel })
    link.channel.onmessage?.({ data: '[100,60,0.5]' })

    // 3.5 s of silence reports lost + onLink(false) without closing the peer connection.
    await vi.advanceTimersByTimeAsync(3600)
    expect(link.isClosed).toBe(false)
    expect(states).toEqual(['connecting', 'listening', 'lost'])
    expect(links).toEqual([true, false])

    // Next pitch on the same connection restores listening + onLink(true).
    link.channel.onmessage?.({ data: '[4000,64,0.7]' })
    expect(link.isClosed).toBe(false)
    expect(states).toEqual(['connecting', 'listening', 'lost', 'listening'])
    expect(links).toEqual([true, false, true])
    expect(heard).toEqual([60, 64])

    // Next song still closes the connection cleanly.
    voice.follow(song('i2'))
    expect(link.isClosed).toBe(true)
    expect(states).toEqual([
      'connecting',
      'listening',
      'lost',
      'listening',
      'off',
    ])
    expect(links).toEqual([true, false, true, false])
  })

  it('treats a closed channel on legacy 2-field frames as off rather than lost', async () => {
    const { voice, states, links, offer } = setUp()
    voice.follow(song('i1'))
    offer('i1', 1)
    await settle()
    const [legacy] = FakeLink.all
    legacy.ondatachannel?.({ channel: legacy.channel })
    legacy.channel.onmessage?.({ data: '[1,60.5]' })
    legacy.channel.onmessage?.({ data: '[2,62]' })
    legacy.channel.onclose?.()

    expect(legacy.isClosed).toBe(true)
    expect(states).toEqual(['connecting', 'listening', 'off'])
    expect(links).toEqual([true, false])
  })

  it('hangs up the previous singer when the active song is reassigned to another guest', async () => {
    const { voice, states, links, offer } = setUp()
    const base = song('i1')
    voice.follow(base)
    offer('i1', 1)
    await settle()
    const [first] = FakeLink.all
    first.ondatachannel?.({ channel: first.channel })
    first.channel.onmessage?.({ data: '[1,60,0.7]' })
    expect(states).toEqual(['connecting', 'listening'])

    // Same song id, new guestId -> previous singer's mic closes cleanly.
    voice.follow({ ...base, guestId: 'g2', guestName: 'Ben' })
    expect(first.isClosed).toBe(true)
    expect(states).toEqual(['connecting', 'listening', 'off'])
    expect(links).toEqual([true, false])

    // New singer's mic offer for the same song id connects cleanly.
    offer('i1', 2)
    await settle()
    const [, second] = FakeLink.all
    second.ondatachannel?.({ channel: second.channel })
    expect(states).toEqual([
      'connecting',
      'listening',
      'off',
      'connecting',
      'listening',
    ])
  })
})
