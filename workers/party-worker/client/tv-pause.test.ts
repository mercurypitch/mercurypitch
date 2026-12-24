import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ClientMessage, PublicItem, PublicState } from '../src/protocol'
import { createPause } from './tv-pause'
import type { StagePlayer } from './tv-player'

/** Long enough for every late answer. */
const LATER = 3000

/** The same numbers every time, from 0 up to 1. */
function numbersFrom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state * 48271) % 2147483647
    return state / 2147483647
  }
}

/** A TV page with a song on stage, its player and its room. Room and player
 * answer after `delay()` ms, each in its own order. */
function setUp(delay: () => number = () => 30) {
  let isHidden = false
  let isDead = false
  let stands = false
  /** What it last said: all a page can know of a player in a frame. */
  let saidToStand = false
  let isLoading = false
  /** How often the player did what nobody may see. */
  let playedUnseen = 0
  const sent: string[] = []
  let itemId = 'a'
  const room = { paused: false }

  /** Runs things late, but never a later one first. */
  const line = () => {
    let last = 0
    return (run: () => void): void => {
      last = Math.max(last, Date.now() + delay())
      setTimeout(run, last - Date.now())
    }
  }
  const [toRoom, fromRoom, toPlayer, fromPlayer] = [
    line(),
    line(),
    line(),
    line(),
  ]

  const state = () =>
    ({
      status: 'open',
      paused: room.paused,
      current: { id: itemId } as PublicItem,
    }) as PublicState

  /** The room saves first. So two quick changes come back as one state. */
  const answer = (): void => {
    setTimeout(() => {
      const now = state()
      if (!isDead) fromRoom(() => pause.follow(now))
    }, delay())
  }
  const hear = (message: ClientMessage): void => {
    if (message.t === 'pause') room.paused = true
    if (message.t === 'resume') room.paused = false
    answer()
  }

  const pause = createPause((message) => {
    sent.push(message.t)
    if (!isDead) toRoom(() => hear(message))
  }, false)

  const does = (standsStill: boolean): void => {
    if (!standsStill && stands && isHidden) playedUnseen += 1
    stands = standsStill
    fromPlayer(() => {
      saidToStand = standsStill
      pause.onPlayer(standsStill)
    })
  }
  const player = {
    pause: () => toPlayer(() => does(true)),
    play: () => toPlayer(() => does(false)),
    isPaused: () => saidToStand && !isLoading,
  } as StagePlayer

  pause.follow(state())
  pause.began(player, itemId)

  return {
    pause,
    room,
    /** On the phones, and by whoever holds one. */
    phone(paused: boolean) {
      room.paused = paused
      answer()
    },
    /** On the player's own buttons. */
    hand: does,
    /** Into the player's timeline. It loads that part, and stands or plays on. */
    click(loadMs: number) {
      isLoading = true
      setTimeout(() => {
        isLoading = false
        fromPlayer(() => pause.onPlayer(stands))
      }, loadMs)
    },
    turn(hidden: boolean) {
      isHidden = hidden
      pause.turn(hidden)
    },
    /** OK on the remote. */
    ok() {
      pause.seen()
      pause.ask(!pause.isPaused())
    },
    /** Nobody tells the page that its connection is dead. */
    die: () => void (isDead = true),
    reconnect() {
      isDead = false
      answer()
    },
    nextSong() {
      itemId = 'b'
      room.paused = false
      answer()
    },
    now: () => ({ plays: !stands, roomPlays: !room.paused }),
    sent: () => sent,
    playedUnseen: () => playedUnseen,
  }
}

const later = (ms = LATER): Promise<unknown> => vi.advanceTimersByTimeAsync(ms)
const PLAYS = { plays: true, roomPlays: true }
const STOPPED = { plays: false, roomPlays: false }

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('window', globalThis)
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('a TV page behind another one', () => {
  it('stops, and goes on by itself in front again', async () => {
    const tv = setUp()
    tv.turn(true)
    await later()
    expect(tv.now()).toEqual(STOPPED)
    tv.turn(false)
    await later()
    expect(tv.now()).toEqual(PLAYS)
  })

  it('goes on after any time away, however short', async () => {
    for (const away of [0, 5, 20, 40, 100, 400, 700]) {
      const tv = setUp()
      tv.turn(true)
      await later(away)
      tv.turn(false)
      await later()
      expect(tv.now(), `away for ${away} ms`).toEqual(PLAYS)
    }
  })

  it('goes on too when an older word of the room came in meanwhile', async () => {
    const tv = setUp()
    // Somebody joins: the room says how things are, and hasn't heard yet.
    tv.phone(false)
    tv.turn(true)
    await later()
    expect(tv.now()).toEqual(STOPPED)
    tv.turn(false)
    await later()
    expect(tv.now()).toEqual(PLAYS)
  })

  it('stays paused when somebody had paused it before', async () => {
    const tv = setUp()
    tv.phone(true)
    await later()
    tv.turn(true)
    await later()
    tv.turn(false)
    await later()
    expect(tv.now()).toEqual(STOPPED)
  })

  it('starts nothing when a phone says Resume', async () => {
    const tv = setUp()
    tv.turn(true)
    await later()
    tv.phone(false)
    await later()
    expect(tv.now()).toEqual(STOPPED)
    expect(tv.playedUnseen()).toBe(0)
    tv.turn(false)
    await later()
    expect(tv.now()).toEqual(PLAYS)
  })

  it('stops a player that starts by itself, and tells no phone', async () => {
    const tv = setUp()
    tv.turn(true)
    await later()
    tv.hand(false)
    await later()
    expect(tv.now()).toEqual(STOPPED)
    expect(tv.sent()).not.toContain('resume')
  })

  it('goes on after its connection had died there', async () => {
    const tv = setUp()
    tv.turn(true)
    await later()
    tv.die()
    tv.turn(false)
    await later(6000)
    expect(tv.now()).toEqual({ plays: true, roomPlays: false })
    tv.reconnect()
    await later()
    expect(tv.now()).toEqual(PLAYS)
  })
})

it('goes on after a pause from a phone, however short', async () => {
  for (let length = 0; length < 1200; length += 10) {
    const tv = setUp()
    tv.phone(true)
    await later(length)
    tv.phone(false)
    await later()
    expect(tv.now(), `paused for ${length} ms`).toEqual(PLAYS)
  }
})

describe('a press on the TV', () => {
  it('starts the song where the browser calls the page hidden', async () => {
    for (const delay of [1, 30, 200])
      for (const after of [0, 5, 20, 60, 500, 2000]) {
        const tv = setUp(() => delay)
        tv.turn(true)
        await later(after)
        tv.ok()
        await later()
        expect(tv.now(), `${delay} ms late, OK after ${after}`).toEqual(PLAYS)
      }
  })

  it('is not undone by an older word of the room', async () => {
    const tv = setUp()
    tv.phone(true)
    await later()
    // Somebody adds a song in the moment of the press.
    tv.phone(true)
    tv.ok()
    await later()
    expect(tv.now()).toEqual(PLAYS)
  })

  it('counts on the player’s own buttons, too', async () => {
    const tv = setUp()
    tv.hand(true)
    await later()
    expect(tv.now()).toEqual(STOPPED)
    tv.hand(false)
    await later()
    expect(tv.now()).toEqual(PLAYS)
  })

  it('is not what a player says at the end of a song', async () => {
    const tv = setUp()
    tv.hand(true)
    tv.pause.ended()
    await later()
    expect(tv.sent()).toEqual([])
  })

  it('is not what a slow player answers late', async () => {
    for (const after of [300, 600, 900]) {
      const tv = setUp(() => 800)
      tv.ok()
      await later(after)
      tv.ok()
      await later(10000)
      expect(tv.now(), `OK again after ${after} ms`).toEqual(PLAYS)
      const sent = tv.sent().length
      await later(10000)
      expect(tv.sent()).toHaveLength(sent)
    }
  })

  it('is not a click into the timeline of a paused song', async () => {
    const tv = setUp()
    tv.ok()
    await later(200)
    tv.click(900)
    await later()
    expect(tv.now()).toEqual(STOPPED)
    expect(tv.sent()).toEqual(['pause'])
  })

  it('counts for its own song only', async () => {
    const tv = setUp()
    tv.die()
    tv.ok()
    await later()
    tv.nextSong()
    tv.reconnect()
    await later()
    expect(tv.pause.isPaused()).toBe(false)
    expect(tv.now().roomPlays).toBe(true)
  })
})

it('ends as everybody sees it, whatever came in which order', async () => {
  for (let seed = 1; seed <= 300; seed += 1) {
    const random = numbersFrom(seed)
    const tv = setUp(() => Math.floor(random() * 120))
    const said: string[] = []
    let isHidden = false
    for (let step = 0; step < 14; step += 1) {
      const what = Math.floor(random() * 8)
      if (what < 3) {
        isHidden = !isHidden
        tv.turn(isHidden)
        said.push(isHidden ? 'behind' : 'in front')
      } else if (what === 3) {
        // Whoever presses OK sits in front of it.
        isHidden = false
        tv.ok()
        said.push('OK')
      } else if (what === 4 || what === 5) {
        tv.phone(what === 4)
        said.push(what === 4 ? 'phone: pause' : 'phone: resume')
      } else if (!isHidden) {
        tv.hand(what === 6)
        said.push(what === 6 ? 'hand: pause' : 'hand: play')
      }
      await later(Math.floor(random() * 400))
    }
    await later(5000)
    const { plays, roomPlays } = tv.now()
    const story = `seed ${seed}: ${said.join(', ')}`
    // The room, and with it every phone, says what the TV does.
    expect(plays, story).toBe(roomPlays)
    expect(tv.pause.isPaused(), story).toBe(!plays)
    if (isHidden) expect(plays, story).toBe(false)
    // And nobody goes on answering.
    const sent = tv.sent().length
    await later(5000)
    expect(tv.sent(), story).toHaveLength(sent)
  }
})
