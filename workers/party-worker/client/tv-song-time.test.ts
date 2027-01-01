import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ClientMessage } from '../src/protocol'
import type { SongSpot } from './tv-song-time'
import { createTvSongTime } from './tv-song-time'

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('window', globalThis)
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

/** A TV with a song whose player stands where `play` leaves it. */
function setUp() {
  const sent: ClientMessage[] = []
  let spot: SongSpot | null = { at: 0, of: 200 }
  const time = createTvSongTime(
    (message) => sent.push(message),
    () => spot,
  )
  return {
    time,
    put: (next: SongSpot | null) => {
      spot = next
    },
    /** The song sounds for so long, or its player stutters instead. */
    play(seconds: number, isStuttering = false) {
      for (let n = 0; n < seconds; n += 1) {
        if (!isStuttering && spot !== null) spot = { ...spot, at: spot.at + 1 }
        vi.advanceTimersByTime(1000)
      }
    },
    /** What it has said since the last look. */
    words: () =>
      sent.splice(0).map((message) => {
        if (message.t !== 'songTime') throw new Error(message.t)
        return [message.itemId, message.atMs, message.ofMs, message.runs]
      }),
  }
}

describe('what the TV says about its song', () => {
  it('speaks once at the start, the pause and the resume, and no word between', () => {
    const { time, play, words } = setUp()
    time.began('a')
    expect(words()).toEqual([])
    time.turn(true)
    expect(words()).toEqual([['a', 0, 200_000, true]])
    play(60)
    // YouTube says "playing" again after every stutter.
    time.turn(true)
    expect(words()).toEqual([])
    time.turn(false)
    expect(words()).toEqual([['a', 60_000, 200_000, false]])
    vi.advanceTimersByTime(30_000)
    expect(words()).toEqual([])
    time.turn(true)
    expect(words()).toEqual([['a', 60_000, 200_000, true]])
  })

  it('speaks up when the phones would be wrong', () => {
    const { time, put, play, words } = setUp()
    time.began('a')
    time.turn(true)
    words()
    play(10)
    put({ at: 120, of: 200 })
    play(2)
    expect(words()).toEqual([['a', 122_000, 200_000, true]])
    // A slow web: one word in so many seconds, not one with every look.
    play(20, true)
    expect(words().length).toBeLessThanOrEqual(3)
  })

  it('waits for the length, and through an ad', () => {
    const { time, put, play, words } = setUp()
    put({ at: 0, of: 0 })
    time.began('a')
    time.turn(true)
    put(null)
    play(6)
    expect(words()).toEqual([])
    put({ at: 1, of: 200 })
    play(2)
    expect(words()).toEqual([['a', 3_000, 200_000, true]])
  })

  it('stops the count at an ad right after the start', () => {
    const { time, put, play, words } = setUp()
    time.began('a')
    time.turn(true)
    vi.advanceTimersByTime(1000)
    put(null)
    play(6)
    expect(words()).toEqual([
      ['a', 0, 200_000, true],
      ['a', 0, 200_000, false],
    ])
  })

  it('stops the count during an ad, also when somebody pauses in it', () => {
    const { time, put, play, words } = setUp()
    time.began('a')
    time.turn(true)
    play(20)
    words()
    put(null)
    play(2)
    expect(words()).toEqual([['a', 20_000, 200_000, false]])
    time.turn(false)
    vi.advanceTimersByTime(60_000)
    time.turn(true)
    play(4)
    expect(words()).toEqual([])
    put({ at: 20, of: 200 })
    play(2)
    expect(words()).toEqual([['a', 22_000, 200_000, true]])
  })

  it('says nothing about a live stream, which begins where it is now', () => {
    const { time, put, play, words } = setUp()
    // As YouTube's player said it on 1 January 2027: an hour behind its end.
    put({ at: 17_126_881, of: 17_130_481 })
    time.began('a')
    time.turn(true)
    play(20)
    time.turn(false)
    time.turn(true)
    expect(words()).toEqual([])
    // The next one is a song again.
    put({ at: 0, of: 200 })
    time.began('b')
    time.turn(true)
    expect(words()).toEqual([['b', 0, 200_000, true]])
  })

  it('corrects a length that wasn’t the song’s', () => {
    const { time, put, play, words } = setUp()
    put({ at: 0, of: 15 })
    time.began('a')
    time.turn(true)
    words()
    put({ at: 0, of: 200 })
    play(8)
    expect(words()).toEqual([['a', 6_000, 200_000, true]])
  })

  it('says nothing before the song sounds, nor once it is over', () => {
    const { time, play, words } = setUp()
    time.began('a')
    play(6, true)
    time.tellAgain()
    expect(words()).toEqual([])
    time.turn(true)
    time.ended()
    words()
    play(20)
    time.turn(false)
    time.tellAgain()
    expect(words()).toEqual([])
  })

  it('says it again to a room that lost the connection', () => {
    const { time, play, words } = setUp()
    time.began('a')
    time.turn(true)
    play(9)
    words()
    time.tellAgain()
    expect(words()).toEqual([['a', 9_000, 200_000, true]])
    time.turn(false)
    time.began('b')
    time.turn(true)
    expect(words().pop()?.[0]).toBe('b')
  })
})
