import { beforeEach, describe, expect, it } from 'vitest'
import type { Arrival, ClientMessage, PublicItem, PublicState, } from '../src/protocol'
import type { Videos } from './tv-videos'
import { createVideos } from './tv-videos'

/** YouTube's word for "not here", whatever the reason. */
const REFUSED = 150
const GONE = 100

/** YouTube's script on this page. */
const script = { isMissing: false, isHere: true, fetched: 0 }
let sent: ClientMessage[] = []

function setUp(): Videos {
  return createVideos({
    send: (message) => sent.push(message),
    isMissing: () => script.isMissing,
    isHere: () => script.isHere,
    fetch() {
      script.fetched += 1
      script.isMissing = false
    },
  })
}

beforeEach(() => {
  Object.assign(script, { isMissing: false, isHere: true, fetched: 0 })
  sent = []
})

describe('YouTube refuses', () => {
  it('one video: that is about this video', () => {
    const videos = setUp()
    expect(videos.onFailed(REFUSED, 'a')).toBe(false)
    videos.onPlaying()
    expect(videos.onFailed(REFUSED, 'b')).toBe(false)
    expect(videos.play()).toBe(true)
    expect(sent).toEqual([])
  })

  it('two in a row, before any has played: that is about all of them', () => {
    const videos = setUp()
    videos.onFailed(REFUSED, 'a')
    expect(videos.onFailed(REFUSED, 'b')).toBe(true)
    expect(sent).toEqual([{ t: 'videos', play: false, itemId: 'b' }])
    expect(videos.play()).toBe(false)
  })

  it('three in a row, once one has played here', () => {
    const videos = setUp()
    videos.onPlaying()
    expect(videos.onFailed(REFUSED, 'a')).toBe(false)
    expect(videos.onFailed(REFUSED, 'b')).toBe(false)
    expect(videos.onFailed(REFUSED, 'c')).toBe(true)
  })

  it('and a video that is gone, or a link that is none, doesn’t count', () => {
    const videos = setUp()
    videos.onFailed(GONE, 'a')
    videos.onFailed(2, 'b')
    videos.onFailed(GONE, 'c')
    expect(videos.play()).toBe(true)
    expect(videos.onFailed(REFUSED, 'd')).toBe(false)
  })

  it('one is enough where they were refused before the page was opened', () => {
    const videos = setUp()
    videos.wereRefused()
    expect(videos.play()).toBe(true)
    expect(videos.onFailed(REFUSED, 'a')).toBe(true)

    const plays = setUp()
    plays.onPlaying()
    plays.wereRefused()
    expect(plays.onFailed(REFUSED, 'a')).toBe(false)
  })

  it('no longer, once one plays', () => {
    const videos = setUp()
    videos.onFailed(REFUSED, 'a')
    videos.onFailed(REFUSED, 'b')
    videos.onPlaying()
    expect(videos.play()).toBe(true)
  })

  it('one more is enough after somebody tried again, unless one played', () => {
    const videos = setUp()
    videos.onFailed(REFUSED, 'a')
    videos.onFailed(REFUSED, 'b')
    videos.tryAgain()
    expect(sent.pop()).toEqual({ t: 'videos', play: true })
    expect(videos.onFailed(REFUSED, 'c')).toBe(true)
    videos.tryAgain()
    videos.onPlaying()
    expect(videos.onFailed(REFUSED, 'd')).toBe(false)
  })
})

describe('the room and the TV agree on whether videos play', () => {
  const video = (arrival: Arrival): PublicItem => ({
    id: 'i1',
    media: { kind: 'youtube', id: 'dQw4w9WgXcQ' },
    title: 'A video',
    by: '',
    guestId: 'g1',
    guestName: 'Ana',
    arrival,
  })
  const state = (queue: PublicItem[]): PublicState => ({
    code: 'ABCD2345',
    status: 'open',
    tvOnline: true,
    tvReady: true,
    tvBehind: false,
    tvReceives: true,
    guests: [],
    current: null,
    paused: false,
    queue,
    played: 0,
    history: [],
    notice: null,
  })

  it('hears of a script that didn’t load once, and when it is there', () => {
    const videos = setUp()
    videos.tell()
    script.isMissing = true
    videos.tell()
    videos.tell()
    script.isMissing = false
    videos.tell()
    expect(sent).toEqual([
      { t: 'videos', play: false },
      { t: 'videos', play: true },
    ])
  })

  it('fetches a missing script again when somebody tries again', () => {
    const videos = setUp()
    script.isMissing = true
    videos.tell()
    videos.tryAgain()
    expect(script.fetched).toBe(1)
    expect(sent.pop()).toEqual({ t: 'videos', play: true })
  })

  it('remembers a try from a phone when its connection drops', () => {
    const videos = setUp()
    videos.onFailed(REFUSED, 'i0')
    videos.onFailed(REFUSED, 'i1')
    videos.follow(state([video('refused')]))
    expect(videos.play()).toBe(false)
    // Somebody tapped "Try again" while another song is on stage.
    videos.follow(state([video('here')]))
    expect(videos.play()).toBe(true)
    expect(videos.onFailed(REFUSED, 'i1')).toBe(true)
  })

  it('takes no older state for such a try', () => {
    const videos = setUp()
    videos.onFailed(REFUSED, 'i0')
    videos.onFailed(REFUSED, 'i1')
    // This one left the room before it heard that they are refused.
    videos.follow(state([video('here')]))
    expect(videos.play()).toBe(false)
  })

  it('says no more while the script is on its way: it may fail again', () => {
    const videos = setUp()
    Object.assign(script, { isMissing: true, isHere: false })
    videos.tell()
    videos.follow(state([video('refused')]))
    videos.tryAgain()
    script.isMissing = true
    videos.tell()
    expect(
      sent.map((message) => message.t === 'videos' && message.play),
    ).toEqual([false, true, false])
    // The room answers one after the other, and each time a script is fetched.
    videos.follow(state([video('here')]))
    videos.follow(state([video('refused')]))
    expect(sent.length).toBe(3)
    script.isHere = true
    videos.tell()
    expect(sent.pop()).toEqual({ t: 'videos', play: true })
  })

  it('tells a room that still has them wait once they can play', () => {
    const videos = setUp()
    script.isMissing = true
    videos.tell()
    script.isMissing = false
    videos.tell()
    sent = []
    videos.follow(state([video('refused')]))
    expect(sent).toEqual([{ t: 'videos', play: true }])
  })
})
