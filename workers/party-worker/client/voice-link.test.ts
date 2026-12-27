import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { VoiceLink } from './voice-link'
import { createVoiceLink } from './voice-link'

const RELAY = [{ urls: ['turn:relay.test'], username: 'u', credential: 'c' }]

/** The phone's side of a connection. The TV has answered once `isAnswered`. */
class FakeLink {
  static all: FakeLink[] = []
  /** Whether the two find a direct way, and one over the relay. */
  static finds = { direct: true, relay: true }
  /** How long a device looks for its addresses. */
  static looksFor = 0
  readonly hasRelay: boolean
  iceGatheringState = 'complete'
  connectionState = 'new'
  readonly localDescription: { sdp: string }
  onconnectionstatechange: (() => void) | null = null
  isClosed = false
  /** Whether the way that is open goes over the relay. */
  isOver = false
  answers: string[] = []
  opened: unknown[] = []
  readonly channel = {
    readyState: 'connecting',
    bufferedAmount: 0,
    sent: [] as string[],
    onopen: null as (() => void) | null,
    onclose: null as (() => void) | null,
    send(word: string): void {
      this.sent.push(word)
    },
  }
  constructor({ iceServers }: RTCConfiguration) {
    this.hasRelay = iceServers === RELAY
    FakeLink.all.push(this)
    this.localDescription = { sdp: `offer ${FakeLink.all.length}` }
  }
  createDataChannel(...options: unknown[]): unknown {
    this.opened = options
    return this.channel
  }
  createOffer = (): Promise<object> =>
    new Promise((resolve) => {
      window.setTimeout(() => resolve({}), FakeLink.looksFor)
    })
  setLocalDescription = async (): Promise<void> => undefined
  setRemoteDescription = async ({ sdp }: { sdp: string }): Promise<void> => {
    this.answers.push(sdp)
    if (FakeLink.finds.direct || (this.hasRelay && FakeLink.finds.relay))
      this.open()
  }
  open(): void {
    this.isOver = this.hasRelay && !FakeLink.finds.direct
    this.channel.readyState = 'open'
    this.channel.onopen?.()
  }
  getStats = async (): Promise<Map<string, object>> =>
    new Map<string, object>([
      ['t', { type: 'transport', selectedCandidatePairId: 'pair' }],
      ['pair', { localCandidateId: 'mine', remoteCandidateId: 'theirs' }],
      ['mine', { candidateType: this.isOver ? 'relay' : 'host' }],
      ['theirs', { candidateType: 'prflx' }],
    ])
  addEventListener(): void {}
  removeEventListener(): void {}
  close(): void {
    this.isClosed = true
    this.channel.readyState = 'closed'
    // Browsers say so a moment later.
    window.setTimeout(() => this.channel.onclose?.(), 0)
  }
}

/** What happened, in order. */
let log: string[]
let link: VoiceLink
/** Whether the TV answers offers, and what the room lends when it is asked. */
let answers: boolean
let lends: typeof RELAY | null

const last = (): FakeLink => FakeLink.all[FakeLink.all.length - 1]
const pass = (seconds: number): Promise<unknown> =>
  vi.advanceTimersByTimeAsync(seconds * 1000)

function start(needsRelay = false): void {
  link = createVoiceLink('voice', needsRelay, {
    onSignal(sdp, n) {
      log.push(sdp)
      if (answers) window.setTimeout(() => link.onAnswer(`to ${sdp}`, n), 300)
    },
    onNoWay() {
      log.push('asks')
      window.setTimeout(() => link.onRelay(lends), 500)
    },
    onLink: (isOn) => log.push(isOn ? 'on' : 'off'),
    onWay: (isRelayed) => log.push(isRelayed ? 'relayed' : 'direct'),
    onGivenUp: () => log.push('given up'),
  })
  link.begin()
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('window', globalThis)
  vi.stubGlobal('RTCPeerConnection', FakeLink)
  FakeLink.all = []
  FakeLink.finds = { direct: true, relay: true }
  FakeLink.looksFor = 0
  log = []
  answers = true
  lends = RELAY
})
afterEach(() => {
  link.close()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('a voice on its way to the TV', () => {
  it('goes straight where it can, and asks for no relay', async () => {
    start()
    await pass(30)
    expect(log).toEqual(['off', 'offer 1', 'on', 'direct'])
    // A pitch that got lost is old by the time it would come again.
    expect(last().opened).toEqual(['voice', { maxRetransmits: 0 }])
    link.say('[1,60]')
    expect(last().channel.sent).toEqual(['[1,60]'])
  })

  it('asks for the relay four seconds after the TV’s answer, and begins anew with it', async () => {
    FakeLink.finds.direct = false
    start()
    await pass(4.2)
    expect(log).toEqual(['off', 'offer 1'])
    await pass(1.5)
    expect(log).toEqual(['off', 'offer 1', 'asks', 'offer 2', 'on', 'relayed'])
    expect(FakeLink.all.map(({ hasRelay }) => hasRelay)).toEqual([false, true])
    expect(FakeLink.all[0].isClosed).toBe(true)
    await pass(60)
    expect(FakeLink.all).toHaveLength(2)
  })

  it('gives the direct way to a slow TV the same time', async () => {
    FakeLink.finds.direct = false
    answers = false
    start()
    await pass(6)
    link.onAnswer('slow')
    await pass(3.9)
    last().open()
    await pass(30)
    expect(log).toEqual(['off', 'offer 1', 'on', 'direct'])
    expect(FakeLink.all).toHaveLength(1)
  })

  it('asks for no relay while the TV is away', async () => {
    answers = false
    start()
    await pass(11)
    // It is back.
    answers = true
    link.begin()
    await pass(20)
    expect(log).toEqual(['off', 'offer 1', 'off', 'offer 2', 'on', 'direct'])
  })

  it('asks at once after a go that ended before it could', async () => {
    FakeLink.finds.direct = false
    answers = false
    start()
    await pass(9)
    link.onAnswer('very slow')
    await pass(4.4)
    expect(log).toEqual(['off', 'offer 1', 'off'])
    await pass(0.2)
    expect(log.slice(3)).toEqual(['asks', 'offer 2'])
  })

  it('takes the relay at once when its last voice needed it', async () => {
    FakeLink.finds.direct = false
    start(true)
    await pass(1.5)
    expect(log).toEqual(['off', 'asks', 'offer 1', 'offer 2', 'on', 'relayed'])
  })

  it('goes on trying straight where there is no relay to be had', async () => {
    FakeLink.finds.direct = false
    lends = null
    start()
    await pass(9)
    expect(FakeLink.all).toHaveLength(1)
    last().open()
    await pass(0)
    expect(log).toEqual(['off', 'offer 1', 'asks', 'on', 'direct'])
  })

  it('leaves a way it found meanwhile alone', async () => {
    FakeLink.finds.direct = false
    start()
    await pass(4.5)
    expect(log).toEqual(['off', 'offer 1', 'asks'])
    last().open()
    await pass(20)
    expect(FakeLink.all).toHaveLength(1)
    expect(last().isClosed).toBe(false)
  })

  it('makes no offer any more for a way it has left', async () => {
    FakeLink.finds.direct = false
    FakeLink.looksFor = 1000
    start(true)
    await pass(3)
    expect(log).toEqual(['off', 'asks', 'offer 2', 'on', 'relayed'])
  })

  it('takes no answer to an offer that is over', async () => {
    FakeLink.finds.direct = false
    const offers: number[] = []
    link = createVoiceLink('voice', false, {
      onSignal: (_, n) => offers.push(n),
      onNoWay: () => link.onRelay(RELAY),
      onLink: () => undefined,
      onWay: () => undefined,
      onGivenUp: () => undefined,
    })
    link.begin()
    await pass(1)
    link.onAnswer('to the first', offers[0])
    await pass(5)
    expect(offers).toHaveLength(2)
    link.onAnswer('to the first', offers[0])
    expect(last().answers).toEqual([])
    // An older TV page says no number.
    link.onAnswer('to the second')
    expect(last().answers).toEqual(['to the second'])
  })

  it('gives up after three goes, the later ones over the relay at once', async () => {
    FakeLink.finds = { direct: false, relay: false }
    start()
    await pass(47)
    expect(log.filter((word) => word === 'asks')).toHaveLength(3)
    expect(FakeLink.all.map(({ hasRelay }) => hasRelay)).toEqual([
      ...[false, true, false, true, false, true],
    ])
    expect(log[log.length - 1]).toBe('given up')
    await pass(60)
    expect(FakeLink.all).toHaveLength(6)
  })

  it('comes back when the way breaks, and with three new goes', async () => {
    FakeLink.finds.direct = false
    start()
    await pass(8)
    for (let breaks = 0; breaks < 5; breaks += 1) {
      last().connectionState = 'failed'
      last().onconnectionstatechange?.()
      expect(log[log.length - 1]).toBe('off')
      await pass(3)
      expect(log.slice(-2)).toEqual(['on', 'relayed'])
    }
    // It has joined the TV's Wi-Fi.
    FakeLink.finds.direct = true
    last().channel.onclose?.()
    await pass(3)
    expect(log.slice(-2)).toEqual(['on', 'direct'])
    log = []
    last().channel.onclose?.()
    await pass(3)
    expect(log).not.toContain('asks')
  })

  it('starts afresh for a TV that is back', async () => {
    start()
    await pass(1)
    const before = last()
    link.begin()
    await pass(1)
    expect(before.isClosed).toBe(true)
    expect(log.slice(4)).toEqual(['off', 'offer 2', 'on', 'direct'])
  })

  it('gets three new goes with it', async () => {
    FakeLink.finds.direct = false
    lends = null
    start()
    await pass(30)
    expect(FakeLink.all).toHaveLength(3)
    // Once in each go.
    expect(log.filter((word) => word === 'asks')).toHaveLength(3)
    link.begin()
    await pass(38)
    expect(log).not.toContain('given up')
    await pass(2)
    expect(log).toContain('given up')
    expect(FakeLink.all).toHaveLength(6)
  })

  it('says nothing into a way that is stuck or shut', async () => {
    start()
    link.say('too early')
    await pass(1)
    const { channel } = last()
    channel.bufferedAmount = 2_001
    link.say('stuck')
    expect(channel.sent).toEqual([])
    link.close()
    link.say('shut')
    link.onAnswer('late')
    link.onRelay(RELAY)
    await pass(60)
    expect(channel.sent).toEqual([])
    expect(FakeLink.all).toHaveLength(1)
    expect(log).toEqual(['off', 'offer 1', 'on', 'direct'])
  })

  it('sends bye three times at 0, 50 and 100 ms while open, then closes at 150 ms', async () => {
    start()
    await pass(1)
    const conn = last()
    link.close('bye')
    expect(conn.channel.sent).toEqual(['bye'])
    expect(conn.isClosed).toBe(false)

    await vi.advanceTimersByTimeAsync(50)
    expect(conn.channel.sent).toEqual(['bye', 'bye'])
    expect(conn.isClosed).toBe(false)

    await vi.advanceTimersByTimeAsync(50)
    expect(conn.channel.sent).toEqual(['bye', 'bye', 'bye'])
    expect(conn.isClosed).toBe(false)

    await vi.advanceTimersByTimeAsync(50)
    expect(conn.isClosed).toBe(true)
  })

  it('stops sending bye once the channel is no longer open', async () => {
    start()
    await pass(1)
    const conn = last()
    link.close('bye')
    expect(conn.channel.sent).toEqual(['bye'])

    conn.channel.readyState = 'closed'
    await vi.advanceTimersByTimeAsync(150)
    expect(conn.channel.sent).toEqual(['bye'])
    expect(conn.isClosed).toBe(true)
  })
})
