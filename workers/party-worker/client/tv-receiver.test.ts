import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ClientMessage, PublicItem, PublicState } from '../src/protocol'
import { AND_VOICE, FULL, GO_ON, GOT_IT, HOLD } from './song-link'
import { createReceiver } from './tv-receiver'

/** One try nobody answers with the wait after it, six of them without the last
 * wait, and how long the TV rests once every phone had three. */
const TRY = 18_000
const SIX_TRIES = 6 * TRY - 3_000
const REST = 20_000

const RELAY = [{ urls: ['turn:relay.test'], username: 'u', credential: 'c' }]

/** What a device says of itself: how the internet sees it. The addresses are
 * from the ranges kept for documentation. */
function offerFrom(address: string): string {
  return `v=0\r\na=candidate:1 1 udp 1686052607 ${address} 60001 typ srflx raddr 0.0.0.0 rport 0\r\n`
}

/** The TV's side of a connection, and the channel the phone opened on it. */
class FakeLink {
  static last: FakeLink | null = null
  /** Whether the two find a direct way. */
  static isDirect = true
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
  readonly isOverRelay: boolean
  constructor({ iceServers }: RTCConfiguration) {
    FakeLink.last = this
    this.isOverRelay = !FakeLink.isDirect && iceServers === RELAY
  }
  addEventListener(): void {}
  removeEventListener(): void {}
  setRemoteDescription = async (): Promise<void> => undefined
  createAnswer = async (): Promise<object> => ({})
  setLocalDescription = async (): Promise<void> => {
    if (FakeLink.isDirect || this.isOverRelay)
      this.ondatachannel?.({ channel: this.channel })
  }
  /** The pair of addresses that carries the song. */
  getStats = async (): Promise<Map<string, object>> =>
    new Map<string, object>([
      ['t', { type: 'transport', selectedCandidatePairId: 'pair' }],
      ['pair', { localCandidateId: 'mine', remoteCandidateId: 'theirs' }],
      ['mine', { candidateType: this.isOverRelay ? 'relay' : 'host' }],
      ['theirs', { candidateType: 'prflx' }],
    ])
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
  /** What it told the room, and the number each try went by. */
  const sent: ClientMessage[] = []
  const tries: (number | undefined)[] = []
  const notes: string[] = []
  const receiver = createReceiver({
    send(message) {
      if (message.t === 'want' || message.t === 'signal') {
        const { n, ...rest } = message
        tries.push(n)
        sent.push(rest)
      } else sent.push(message)
    },
    onChange: () => undefined,
    onNote: (note) => notes.push(note),
  })
  /** The songs it asked phones for, in order, without the relay for them. */
  const wanted = (): string[] => {
    const ids: string[] = []
    for (const message of sent)
      if (message.t === 'want' && message.relay === undefined)
        ids.push(message.itemId)
    return ids
  }
  return { receiver, sent, tries, notes, wanted }
}

/** The phone connects and sends a song of `audio` bytes. */
async function sendSong(
  receiver: ReturnType<typeof setUp>['receiver'],
  id: string,
  audio = 10,
  more: object = {},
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
    ...more,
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
  FakeLink.isDirect = true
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

  it('has the song first, and its original singer after it', async () => {
    const { receiver, wanted, notes } = setUp()
    receiver.follow(party(item('a'), item('b', ben)))
    const { link, last } = await sendSong(receiver, 'a', 10, { voice: true })
    last()
    await vi.waitFor(() => expect(link.channel.sent).toEqual([AND_VOICE]))
    // The song can play, and the next one is asked for.
    expect(receiver.song('song-a')).toMatchObject({ voice: null })
    expect(wanted()).toEqual(['a', 'b'])
    const say = (data: unknown) => link.channel.onmessage({ data })
    say(JSON.stringify({ voiceBytes: 6, mime: 'audio/mp4' }))
    say(new Uint8Array(4).buffer)

    // Another song comes in: it has the way to itself.
    const next = await sendSong(receiver, 'b')
    expect(link.channel.sent).toEqual([AND_VOICE, HOLD])
    await next.rest()
    expect(link.channel.sent).toEqual([AND_VOICE, HOLD, GO_ON])

    say(new Uint8Array(2).buffer)
    expect(receiver.song('song-a')?.voice?.size).toBe(6)
    expect(receiver.song('song-a')?.voice?.type).toBe('audio/mp4')
    expect(link.channel.sent.slice(3)).toEqual([GOT_IT])
    expect(notes.join()).toContain('original singer here: 6 bytes')
    await vi.advanceTimersByTimeAsync(3000)
    expect(link.closed).toBe(true)
  })

  it('keeps a song whose phone leaves before the original singer is here', async () => {
    const { receiver, sent } = setUp()
    receiver.follow(party(item('a')))
    const { link, last } = await sendSong(receiver, 'a', 10, { voice: true })
    last()
    await vi.waitFor(() => expect(link.channel.sent).toEqual([AND_VOICE]))
    link.channel.readyState = 'closed'
    link.channel.onclose?.()
    expect(receiver.song('song-a')).toMatchObject({ voice: null })
    expect(receiver.trouble(item('a'))).toBeNull()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(sent.filter(({ t }) => t === 'want')).toHaveLength(1)
  })

  it('takes no original singer there is no room for, nor one that is no sound', async () => {
    for (const header of [
      { voiceBytes: 25 * 1024 * 1024, mime: 'audio/mp4' },
      { voiceBytes: 6, mime: 'text/html' },
    ]) {
      const { receiver } = setUp()
      receiver.follow(party(item('a')))
      const size = 7 * 1024 * 1024
      const { link, last } = await sendSong(receiver, 'a', size, {
        voice: true,
      })
      last()
      await vi.waitFor(() => expect(link.channel.sent).toEqual([AND_VOICE]))
      link.channel.onmessage({ data: JSON.stringify(header) })
      expect(link.channel.sent).toEqual([AND_VOICE, GOT_IT])
      expect(receiver.song('song-a')).toMatchObject({ voice: null })
    }
  })

  /** Song `id` is here, and so much of a singer has been announced. */
  async function withVoice(
    receiver: ReturnType<typeof setUp>['receiver'],
    id: string,
    audio: number,
    voiceBytes: number,
  ) {
    const { link, last } = await sendSong(receiver, id, audio, { voice: true })
    last()
    await vi.waitFor(() => expect(link.channel.sent).toEqual([AND_VOICE]))
    link.channel.onmessage({
      data: JSON.stringify({ voiceBytes, mime: 'audio/mp4' }),
    })
    return link
  }

  it('lets no original singer come for a song nobody waits for', async () => {
    const { receiver } = setUp()
    receiver.follow(party(item('a'), item('b', ben)))
    const link = await withVoice(receiver, 'a', 10, 6)
    expect(link.channel.sent).toEqual([AND_VOICE])
    receiver.follow(party(item('b', ben)))
    expect(link.channel.sent).toEqual([AND_VOICE, GOT_IT])
    await vi.advanceTimersByTimeAsync(3000)
    expect(link.closed).toBe(true)
    link.channel.onmessage({ data: new Uint8Array(6).buffer })
    expect(receiver.song('song-a')).toMatchObject({ voice: null })
  })

  it('counts an original singer on its way, and drops the last in the queue first', async () => {
    const MB = 1024 * 1024
    const { receiver } = setUp()
    const cy = { guestId: 'g3', guestName: 'Cy' }
    receiver.follow(party(item('a'), item('b', ben), item('c', cy)))
    const first = await withVoice(receiver, 'a', 10 * MB, 20 * MB)
    const second = await withVoice(receiver, 'b', 10 * MB, 20 * MB)
    // 60 of 96 MB are spoken for, so 40 more don't fit beside both.
    const { link } = await sendSong(receiver, 'c', 40 * MB)
    expect(link.channel.sent).toEqual([])
    expect(second.channel.sent[second.channel.sent.length - 1]).toBe(GOT_IT)
    expect(first.channel.sent[first.channel.sent.length - 1]).toBe(HOLD)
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
    const { receiver, sent, wanted } = setUp()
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
    const asked = sent.filter((message) => message.t === 'want')
    // The third one was for the relay, and so is this.
    expect(asked).toHaveLength(4)
    expect(asked[3]).toEqual({ t: 'want', itemId: 'a', relay: true })
  })

  it('takes no answer that was meant for an earlier try', async () => {
    const { receiver, sent, tries } = setUp()
    receiver.follow(party(item('a')))
    await vi.advanceTimersByTimeAsync(5_000)
    // The phone was in a pocket. Back in front, it asks for another try, and
    // its answer to the first one comes right after that.
    receiver.onRetry('a')
    const [first, second] = tries
    expect(second).not.toBe(first)
    FakeLink.last = null
    receiver.onSignal('a', 'offer', first)
    receiver.onRelay('a', RELAY, first)
    expect(FakeLink.last).toBeNull()
    receiver.onSignal('a', 'offer', second)
    await vi.advanceTimersByTimeAsync(0)
    expect(FakeLink.last).not.toBeNull()
    expect(sent[sent.length - 1]).toMatchObject({ t: 'signal', itemId: 'a' })
    expect(tries).toEqual([first, second, second])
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

  it('evicts the back of the queue when a prioritized song needs room, never evicting current', async () => {
    const { receiver, sent, wanted } = setUp()
    const big = 40 * 1024 * 1024
    const [a, b, c] = [item('a'), item('b', ben), item('c')]
    receiver.follow({ current: a, queue: [b, c] } as unknown as PublicState)
    await (await sendSong(receiver, 'a', big)).rest()
    await (await sendSong(receiver, 'b', big)).rest()
    // c is behind b so it gets FULL.
    const full = await sendSong(receiver, 'c', big)
    expect(full.link.channel.sent).toEqual([FULL])
    // Host moves c ahead of b: TV asks for c right away, evicts b (never current a), and tells the room.
    receiver.follow({
      current: { ...a, arrival: 'here' },
      queue: [c, { ...b, arrival: 'here' }],
    } as unknown as PublicState)
    expect(wanted()).toEqual(['a', 'b', 'c', 'c'])
    await (await sendSong(receiver, 'c', big)).rest()
    expect(receiver.songIds()).toEqual(['song-a', 'song-c'])
    expect(sent).toContainEqual({ t: 'have', songIds: ['song-a'] })
    expect(sent).toContainEqual({ t: 'have', songIds: ['song-a', 'song-c'] })
    // Evicted b is not re-asked while full, avoiding churn.
    expect(wanted()).toEqual(['a', 'b', 'c', 'c'])
  })

  it('evicts smaller songs behind a large song near the front so it never starves', async () => {
    const { receiver, wanted } = setUp()
    const MB = 1024 * 1024
    const bigItem = item('big', { arrival: 'missing' })
    const smalls = Array.from({ length: 10 }, (_, i) => item(`s${i}`))
    // While big is briefly away, ten 8 MB songs (80 MB) fill most of the 96 MB budget.
    receiver.follow(party(bigItem, ...smalls))
    for (const s of smalls) {
      await (await sendSong(receiver, s.id, 8 * MB)).rest()
    }
    expect(receiver.songIds()).toHaveLength(10)
    // big (40 MB) comes back at the front: TV evicts enough tail songs to fit it cleanly.
    receiver.follow(
      party(
        { ...bigItem, arrival: 'coming' },
        ...smalls.map((s) => ({ ...s, arrival: 'here' as const })),
      ),
    )
    const asked = wanted()
    expect(asked[asked.length - 1]).toBe('big')
    await (await sendSong(receiver, 'big', 40 * MB)).rest()
    expect(receiver.songIds()).toContain('song-big')
    expect(receiver.songIds()).not.toContain('song-s9')
    expect(receiver.songIds()).not.toContain('song-s8')
    expect(receiver.songIds()).not.toContain('song-s7')
    expect(receiver.songIds()).toContain('song-s0')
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

describe('a TV page that was loaded anew', () => {
  it('knows an answer to the page before it by its number', async () => {
    const before = setUp()
    before.receiver.follow(party(item('a')))
    await vi.advanceTimersByTimeAsync(100)
    const { receiver, tries } = setUp()
    receiver.follow(party(item('a')))
    const last = FakeLink.last
    receiver.onSignal('a', 'offer', before.tries[0])
    expect(FakeLink.last).toBe(last)
    receiver.onSignal('a', 'offer', tries[0])
    expect(FakeLink.last).not.toBe(last)
  })
})

describe('a phone the TV finds no direct way to', () => {
  /** The phone has answered, and nothing connects for a while. */
  async function stuck() {
    FakeLink.isDirect = false
    const all = setUp()
    const { receiver, sent } = all
    receiver.follow(party(item('a'), item('b')))
    receiver.onSignal('a', offerFrom('198.51.100.9'))
    await vi.advanceTimersByTimeAsync(5_000)
    expect(sent.filter((message) => message.t === 'want')).toHaveLength(1)
    await vi.advanceTimersByTimeAsync(1_000)
    expect(sent[sent.length - 1]).toEqual({
      t: 'want',
      itemId: 'a',
      relay: true,
    })
    return all
  }

  it('gets the relay soon, and for its next song at once', async () => {
    const { receiver, sent, notes } = await stuck()
    const direct = FakeLink.last
    // Of a song it no longer asks for.
    receiver.onRelay('b', RELAY)
    expect(direct?.closed).toBe(false)
    receiver.onRelay('a', RELAY)
    expect(direct?.closed).toBe(true)
    expect(receiver.trouble(item('a'))).toBeNull()
    const { link, rest } = await sendSong(receiver, 'a')
    expect(link.isOverRelay).toBe(true)
    await rest()
    expect(receiver.progress(item('a'))).toBe(1)
    await vi.advanceTimersByTimeAsync(0)
    expect(sent[sent.length - 1]).toEqual({
      t: 'want',
      itemId: 'b',
      relay: true,
    })
    receiver.onRelay('b', RELAY)
    await (await sendSong(receiver, 'b')).rest()
    expect(receiver.progress(item('b'))).toBe(1)
    await vi.advanceTimersByTimeAsync(0)
    expect(notes).toEqual(
      Array(2).fill('phone song here: 25 bytes over the relay'),
    )
  })

  it('goes back to the direct way when there is one again', async () => {
    const { receiver, sent, notes } = await stuck()
    receiver.follow(party(item('a'), item('b'), item('c')))
    receiver.onRelay('a', RELAY)
    FakeLink.isDirect = true
    await (await sendSong(receiver, 'a')).rest()
    await vi.advanceTimersByTimeAsync(0)
    expect(notes).toEqual(['phone song here: 25 bytes'])
    receiver.onRelay('b', RELAY)
    await (await sendSong(receiver, 'b')).rest()
    await vi.advanceTimersByTimeAsync(0)
    expect(sent[sent.length - 1]).toEqual({ t: 'want', itemId: 'c' })
  })

  it('starts from the direct way after a failure over the relay', async () => {
    const { receiver, sent } = await stuck()
    receiver.onRelay('a', RELAY)
    await (await sendSong(receiver, 'a')).rest()
    receiver.onRelay('b', RELAY)
    await vi.advanceTimersByTimeAsync(TRY)
    expect(sent[sent.length - 1]).toEqual({ t: 'want', itemId: 'b' })
  })

  it('gets the full time again once the relay is there', async () => {
    const { receiver } = await stuck()
    await vi.advanceTimersByTimeAsync(8_000)
    receiver.onRelay('a', RELAY)
    await vi.advanceTimersByTimeAsync(14_000)
    expect(receiver.trouble(item('a'))).toBeNull()
    await vi.advanceTimersByTimeAsync(1_000)
    expect(receiver.trouble(item('a'))).not.toBeNull()
  })

  it('is left alone while its song comes the direct way, or once it is gone', async () => {
    const { receiver, sent } = setUp()
    const relays = () => sent.filter((message) => 'relay' in message)
    receiver.follow(party(item('a'), item('b')))
    const { rest } = await sendSong(receiver, 'a')
    await vi.advanceTimersByTimeAsync(7_000)
    expect(relays()).toEqual([])
    await rest()
    FakeLink.isDirect = false
    receiver.onSignal('b', offerFrom('198.51.100.9'))
    await vi.advanceTimersByTimeAsync(3_000)
    receiver.follow(party(item('c', ben)))
    await vi.advanceTimersByTimeAsync(4_000)
    expect(relays()).toEqual([])
  })

  it('keeps to the direct way where there is no relay', async () => {
    const { receiver, wanted } = await stuck()
    const direct = FakeLink.last
    receiver.onRelay('a', null)
    expect(direct?.closed).toBe(false)
    expect(FakeLink.last).toBe(direct)
    await vi.advanceTimersByTimeAsync(9_000)
    expect(direct?.closed).toBe(true)
    expect(receiver.trouble(item('a'))).toBe('apart')
    expect(wanted()).toEqual(['a'])
  })

  it('is known by its number when it answers the direct try late', async () => {
    const { receiver, tries } = await stuck()
    const direct = FakeLink.last
    const [first] = tries
    const second = tries[tries.length - 1]
    receiver.onRelay('a', RELAY, second)
    expect(direct?.closed).toBe(true)
    receiver.onSignal('a', offerFrom('198.51.100.9'), first)
    expect(FakeLink.last).toBe(direct)
    receiver.onSignal('a', offerFrom('198.51.100.9'), second)
    expect(FakeLink.last).not.toBe(direct)
  })

  it('is asked the plain way once the relay is gone', async () => {
    const { receiver, sent, tries } = await stuck()
    receiver.onRelay('a', RELAY)
    await (await sendSong(receiver, 'a')).rest()
    await vi.advanceTimersByTimeAsync(0)
    const overRelay = tries[tries.length - 1] ?? 0
    await vi.advanceTimersByTimeAsync(5_000)
    receiver.onRelay('b', null)
    expect(sent[sent.length - 1]).toEqual({ t: 'want', itemId: 'b' })
    expect(tries[tries.length - 1]).toBeGreaterThan(overRelay)
    await vi.advanceTimersByTimeAsync(14_000)
    expect(receiver.trouble(item('b'))).toBeNull()
    FakeLink.isDirect = true
    await (await sendSong(receiver, 'b')).rest()
    expect(receiver.progress(item('b'))).toBe(1)
  })

  it('is told what is wrong when the relay doesn’t help either', async () => {
    const { receiver, sent } = await stuck()
    receiver.onRelay('a', RELAY)
    // Not even its new offer comes through.
    await vi.advanceTimersByTimeAsync(15_000)
    expect(receiver.trouble(item('a'))).toBe('apart')
    await vi.advanceTimersByTimeAsync(3_000)
    // From the start again: the phone may have found the Wi-Fi.
    expect(sent[sent.length - 1]).toEqual({ t: 'want', itemId: 'a' })
  })

  it('goes over to the relay though the direct way opens just then', async () => {
    const { receiver } = await stuck()
    const direct = FakeLink.last
    direct?.ondatachannel?.({ channel: direct.channel })
    receiver.onRelay('a', RELAY)
    // The channel that opened a moment ago reports its end.
    direct?.channel.onclose?.()
    expect(receiver.trouble(item('a'))).toBeNull()
    await (await sendSong(receiver, 'a')).rest()
    expect(receiver.progress(item('a'))).toBe(1)
  })

  it('may hear of the relay first, and hang up for it', async () => {
    const { receiver } = await stuck()
    const direct = FakeLink.last
    direct?.ondatachannel?.({ channel: direct.channel })
    direct?.channel.onclose?.()
    expect(receiver.trouble(item('a'))).toBeNull()
    receiver.onRelay('a', RELAY)
    await (await sendSong(receiver, 'a')).rest()
    expect(receiver.progress(item('a'))).toBe(1)
    // Once both have the relay, hanging up means what it did.
    receiver.onRelay('b', RELAY)
    const { link } = await sendSong(receiver, 'b')
    link.channel.onclose?.()
    expect(receiver.trouble(item('b'))).toBe('broken')
  })

  it('has its time however long the room looks for the relay', async () => {
    FakeLink.isDirect = false
    const { receiver, wanted } = setUp()
    receiver.follow(party(item('a')))
    // Both sides looked for their addresses for as long as they may.
    await vi.advanceTimersByTimeAsync(5_000)
    receiver.onSignal('a', offerFrom('198.51.100.9'))
    await vi.advanceTimersByTimeAsync(6_000 + 5_000)
    receiver.onRelay('a', RELAY)
    await (await sendSong(receiver, 'a')).rest()
    expect(receiver.progress(item('a'))).toBe(1)
    expect(wanted()).toEqual(['a'])
  })

  it('is asked again when the room’s word about the relay was lost', async () => {
    const { receiver, sent } = await stuck()
    const direct = FakeLink.last
    receiver.onWelcome()
    receiver.follow(party(item('a'), item('b')))
    expect(direct?.closed).toBe(true)
    const relays = sent.filter((message) => 'relay' in message)
    expect(relays).toEqual(
      Array(2).fill({ t: 'want', itemId: 'a', relay: true }),
    )
  })

  it('goes on sending while the TV is away, once the direct way opened', async () => {
    const { receiver } = await stuck()
    const direct = FakeLink.last
    direct?.ondatachannel?.({ channel: direct.channel })
    const header = { songId: 'song-a', stageBytes: 15, audioBytes: 10 }
    direct?.channel.onmessage({
      data: JSON.stringify({ ...header, mime: 'audio/mp4' }),
    })
    receiver.onWelcome()
    receiver.follow(party(item('a'), item('b')))
    expect(direct?.closed).toBe(false)
    expect(receiver.progress(item('a'))).toBe(0)
    direct?.channel.onmessage({ data: new Uint8Array(20).buffer })
    expect(receiver.progress(item('a'))).toBeCloseTo(20 / 25)
  })

  it('begins anew when the relay comes just after the direct way opened', async () => {
    const { receiver } = await stuck()
    const direct = FakeLink.last
    direct?.ondatachannel?.({ channel: direct.channel })
    const header = { songId: 'song-a', stageBytes: 15, audioBytes: 10 }
    const half = new Uint8Array(20).buffer
    direct?.channel.onmessage({
      data: JSON.stringify({ ...header, mime: 'audio/mp4' }),
    })
    direct?.channel.onmessage({ data: half })
    expect(receiver.progress(item('a'))).toBeCloseTo(20 / 25)
    // The phone was asked again too, and hangs up the first link.
    receiver.onRelay('a', RELAY)
    expect(direct?.closed).toBe(true)
    expect(receiver.progress(item('a'))).toBe(0)
    // One that was on its way counts no more.
    direct?.channel.onmessage({ data: half })
    direct?.channel.onclose?.()
    expect(receiver.progress(item('a'))).toBe(0)
    await (await sendSong(receiver, 'a')).rest()
    expect(receiver.progress(item('a'))).toBe(1)
    expect(receiver.song('song-a')?.audio.size).toBe(10)
  })

  it('is not asked over the relay while it says nothing at all', async () => {
    const { receiver, sent } = setUp()
    receiver.follow(party(item('a')))
    await vi.advanceTimersByTimeAsync(3 * TRY)
    expect(sent.every((message) => !('relay' in message))).toBe(true)
    expect(receiver.trouble(item('a'))).toBe('quiet')
  })
})
