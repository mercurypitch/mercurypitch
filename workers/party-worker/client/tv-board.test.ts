// ============================================================
// Party TV scoreboard — when it stands, how it is fetched, and the remote
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ClientMessage, PublicItem, PublicSinger, PublicState, } from '../src/protocol'
import type { TvRemoteHost } from './tv-after-keys'
import { createTvRemoteActions, needsBackEntry, OK_GUARD_MS, } from './tv-after-keys'
import { boardShown, canShowBoard, createTvBoard } from './tv-board'

const ANA: PublicSinger = {
  guestId: 'g1',
  name: 'Ana',
  songs: 1,
  cheers: 0,
  score: 80,
  itemId: 'i1',
  title: 'A song',
}
const SONG: PublicItem = {
  id: 'i2',
  media: { kind: 'youtube', id: 'v1' },
  title: 'Another song',
  by: '',
  guestId: 'g1',
  guestName: 'Ana',
  arrival: 'here',
}
const room = (more: Partial<PublicState> = {}): PublicState => ({
  code: 'ABCD12',
  status: 'open',
  tvOnline: true,
  tvReady: true,
  tvBehind: false,
  tvReceives: true,
  guests: [],
  current: null,
  paused: false,
  queue: [],
  played: 1,
  history: [],
  singers: 1,
  notice: null,
  ...more,
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('when it stands', () => {
  it('while the room says so, and never over a song or after the party', () => {
    expect(boardShown(null)).toBeUndefined()
    expect(boardShown(room())).toBeUndefined()
    expect(boardShown(room({ scoreboard: [ANA] }))).toEqual([ANA])
    expect(
      boardShown(room({ scoreboard: [ANA], current: SONG })),
    ).toBeUndefined()
    expect(
      boardShown(room({ scoreboard: [ANA], status: 'ended' })),
    ).toBeUndefined()
  })

  it('the remote can put it up between two songs, once somebody sang', () => {
    for (const screen of ['score', 'waiting', 'idle'])
      expect(canShowBoard(room(), screen)).toBe(true)
    for (const screen of ['welcome', 'intro', 'playing', 'ended', 'board'])
      expect(canShowBoard(room(), screen)).toBe(false)
    expect(canShowBoard(room({ singers: 0 }), 'idle')).toBe(false)
    expect(canShowBoard(room({ current: SONG }), 'score')).toBe(false)
    // A room from before the scoreboard says nothing of anybody.
    expect(canShowBoard(room({ singers: undefined }), 'idle')).toBe(false)
    expect(canShowBoard(null, 'idle')).toBe(false)
  })
})

interface Wanted {
  href?: string
  src?: string
  onload(): void
  onerror(): void
}

describe('how it is fetched', () => {
  const show = vi.fn()
  const close = vi.fn()
  const open = vi.fn(() => ({ show, close }))
  const onNote = vi.fn()
  const onChange = vi.fn()
  const host = { printOf: () => null, onNote, onChange }
  let wanted: Wanted[] = []
  let page: {
    PartyBoard?: { open: typeof open }
    setTimeout?: unknown
    clearTimeout?: unknown
  } = {}

  /** The newest file it asked for has come, or hasn't. */
  const settle = async (came: boolean): Promise<void> => {
    const file = wanted[wanted.length - 1]
    if (came && file.src !== undefined) page.PartyBoard = { open }
    if (came) file.onload()
    else file.onerror()
    await vi.advanceTimersByTimeAsync(0)
  }
  const names = (): (string | undefined)[] =>
    wanted.map(({ href, src }) => href ?? src)

  beforeEach(() => {
    vi.useFakeTimers()
    vi.clearAllMocks()
    wanted = []
    page = {
      setTimeout: globalThis.setTimeout,
      clearTimeout: globalThis.clearTimeout,
    }
    vi.stubGlobal('window', page)
    vi.stubGlobal('document', {
      createElement: () => ({}),
      getElementById: (id: string) => ({ id }),
      head: {
        appendChild: (file: Wanted) => wanted.push(file),
        removeChild: () => undefined,
      },
    })
  })

  it('not before it comes up first, and only once', async () => {
    const board = createTvBoard(host)
    board.follow(undefined)
    expect(wanted).toEqual([])
    board.follow([ANA])
    // Cheers come in while it is on its way.
    board.follow([{ ...ANA, cheers: 2 }])
    await settle(true)
    await settle(true)
    expect(names()).toEqual([
      '/party/scoreboard.css',
      '/party/build/scoreboard.js',
    ])
    expect(open).toHaveBeenCalledTimes(1)
    expect(show).toHaveBeenCalledTimes(1)
    expect(show.mock.calls[0][0]).toEqual([{ ...ANA, cheers: 2 }])

    board.follow(undefined)
    expect(close).toHaveBeenCalledTimes(1)
    board.follow([ANA])
    expect(wanted).toHaveLength(2)
    expect(open).toHaveBeenCalledTimes(2)
  })

  it('a TV that is offline for a moment asks again', async () => {
    const board = createTvBoard(host)
    board.follow([ANA])
    await settle(false)
    expect(onNote).toHaveBeenCalledTimes(1)
    expect(open).not.toHaveBeenCalled()
    // Somebody cheers before the four seconds are over.
    board.follow([{ ...ANA, cheers: 1 }])
    expect(wanted).toHaveLength(1)
    await vi.advanceTimersByTimeAsync(4000)
    await settle(true)
    await settle(false)
    await vi.advanceTimersByTimeAsync(4000)
    await settle(true)
    expect(names()).toEqual([
      '/party/scoreboard.css',
      '/party/scoreboard.css',
      '/party/build/scoreboard.js',
      '/party/build/scoreboard.js',
    ])
    expect(show).toHaveBeenCalledTimes(1)
  })

  it('the page hears that it is stuck, and that it came after all', async () => {
    const board = createTvBoard(host)
    board.follow([ANA])
    expect(board.isStuck()).toBe(false)
    await settle(false)
    expect(board.isStuck()).toBe(true)
    expect(onChange).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(4000)
    await settle(false)
    expect(board.isStuck()).toBe(true)
    expect(onChange).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(4000)
    await settle(true)
    await settle(true)
    expect(board.isStuck()).toBe(false)
    expect(onChange).toHaveBeenCalledTimes(2)
    expect(show).toHaveBeenCalledTimes(1)
  })

  it('closed while it is stuck, it starts afresh the next time', async () => {
    const board = createTvBoard(host)
    board.follow([ANA])
    await settle(false)
    board.follow(undefined)
    expect(board.isStuck()).toBe(false)
    await vi.advanceTimersByTimeAsync(1000)
    board.follow([ANA])
    expect(board.isStuck()).toBe(false)
    expect(wanted).toHaveLength(2)
    await settle(true)
    await settle(true)
    expect(show).toHaveBeenCalledTimes(1)
  })

  it('closed while it is on its way, a failure is nobody’s business', async () => {
    const board = createTvBoard(host)
    board.follow([ANA])
    board.follow(undefined)
    await settle(false)
    expect(board.isStuck()).toBe(false)
    expect(onChange).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(10000)
    expect(wanted).toHaveLength(1)
  })

  it('closed before it came, it stays away', async () => {
    const board = createTvBoard(host)
    board.follow([ANA])
    board.follow(undefined)
    await settle(true)
    await settle(true)
    expect(open).not.toHaveBeenCalled()
  })
})

describe('the remote', () => {
  let screen = 'score'
  let isStarted = true
  let isOnline = true
  let canShow = true
  let sent: ClientMessage[] = []
  const start = vi.fn()
  const originalAct = vi.fn(() => true)
  const render = vi.fn()

  const actions = (): ReturnType<typeof createTvRemoteActions> =>
    createTvRemoteActions({
      screen: () => screen,
      isStarted: () => isStarted,
      isOnline: () => isOnline,
      hasBoard: () => canShow,
      start,
      originalAct,
      render,
      send: (message: ClientMessage) => sent.push(message),
      inLobby: () => false,
      hasCurrent: () => false,
      // An end card that waits for somebody.
      afterCard: () => ({
        item: SONG,
        room: { itemId: SONG.id, kind: 'held' },
      }),
      isRoomOwned: () => true,
      skipItem: () => null,
    } as unknown as TvRemoteHost)

  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('window', globalThis)
    vi.clearAllMocks()
    screen = 'score'
    isStarted = isOnline = true
    canShow = true
    sent = []
  })

  const OPEN = { t: 'scoreboard', open: true }
  const CLOSE = { t: 'scoreboard', open: false }

  it('the left arrow and the button put it up between two songs', () => {
    for (const where of ['score', 'waiting', 'idle']) {
      screen = where
      expect(actions().onAction('slide')).toBe(true)
      expect(actions().onAction('scoreboard')).toBe(true)
    }
    expect(sent).toEqual(Array(6).fill(OPEN))
  })

  it('during a song the left arrow is the original singer’s', () => {
    screen = 'playing'
    canShow = false
    actions().onAction('slide')
    expect(originalAct).toHaveBeenCalledWith('slide')
    expect(actions().onAction('scoreboard')).toBe(false)
    screen = 'intro'
    expect(actions().onAction('slide')).toBe(false)
    expect(sent).toEqual([])
  })

  it('before anybody sang there is nothing to put up', () => {
    screen = 'idle'
    canShow = false
    expect(actions().onAction('slide')).toBe(false)
    expect(sent).toEqual([])
  })

  it('OK, Back, both arrows and Play take it down', () => {
    screen = 'board'
    for (const key of [
      'ok',
      'back',
      'slide',
      'skip',
      'play',
      'toggle',
    ] as const)
      expect(actions().onAction(key)).toBe(true)
    expect(sent).toEqual(Array(6).fill(CLOSE))
  })

  it('Pause does nothing there, nor do up and down', () => {
    screen = 'board'
    actions().onAction('pause')
    actions().onAction('updown')
    expect(sent).toEqual([])
  })

  it('a hasty second press of any key does nothing', () => {
    for (const key of ['ok', 'back', 'skip', 'play', 'toggle'] as const) {
      const remote = actions()
      sent = []
      render.mockClear()
      expect(remote.isHasty()).toBe(false)
      screen = 'board'
      remote.onAction(key)
      screen = 'score'
      vi.advanceTimersByTime(OK_GUARD_MS - 1)
      expect(remote.onAction(key)).toBe(true)
      expect(sent).toEqual([CLOSE])
      expect(remote.isHasty()).toBe(true)
      vi.advanceTimersByTime(1)
      remote.onAction(key)
      expect(sent).toHaveLength(2)
    }
  })

  it('a hasty second press doesn’t close what has just come up', () => {
    const remote = actions()
    remote.onAction('slide')
    screen = 'board'
    remote.onAction('slide')
    expect(sent).toEqual([OPEN])
    vi.advanceTimersByTime(OK_GUARD_MS)
    remote.onAction('slide')
    expect(sent).toEqual([OPEN, CLOSE])
  })

  it('without the room no press counts as hasty', () => {
    const remote = actions()
    screen = 'board'
    isOnline = false
    remote.onAction('back')
    expect(remote.isHasty()).toBe(false)
  })

  it('a TV nobody has pressed OK on yet starts with that press', () => {
    screen = 'board'
    isStarted = false
    actions().onAction('ok')
    expect(start).toHaveBeenCalledTimes(1)
    expect(sent).toEqual([CLOSE])
  })

  it('Back stays on the page while it stands', () => {
    expect(needsBackEntry('board', false, false, false, false)).toBe(true)
  })
})
