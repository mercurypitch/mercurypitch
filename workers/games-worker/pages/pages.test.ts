// @vitest-environment jsdom
// ============================================================
// The phone page and the TV page, as somebody at the party has them in hand
// ============================================================

import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { KEY } from '../../party-shared/client/tv-device'
import { audioContextOf, FakeTv, } from '../../party-shared/src/testing/fake-audio'
import { copyForLocale, errorTextForLocale } from '../src/i18n'
import type { GamesClientMessage, GamesServerMessage } from '../src/protocol'
import type { GameRoomState } from '../src/room-core'
import { createGameRoomState, handleDebateAction, joinPlayer, startRoomGame, toRecipientState, } from '../src/room-core'

const PAGES = join(dirname(fileURLToPath(import.meta.url)), '../public/games')
const CODE = 'DRXP2345'
const COPY = copyForLocale('hr')
const WAIT = errorTextForLocale('hr', 'not_joined')

class FakeSocket {
  static all: FakeSocket[] = []
  readyState = 0
  readonly sent: GamesClientMessage[] = []
  onopen = (): void => undefined
  onmessage = (_event: { data: string }): void => undefined
  onclose = (_event: { code: number }): void => undefined
  constructor() {
    FakeSocket.all.push(this)
  }
  send(frame: string): void {
    if (frame !== 'ping') this.sent.push(JSON.parse(frame))
  }
  close(): void {
    this.readyState = 3
  }
  open(): void {
    this.readyState = 1
    this.onopen()
  }
  answer(): void {
    this.onmessage({ data: 'pong' })
  }
  hear(message: GamesServerMessage): void {
    this.onmessage({ data: JSON.stringify(message) })
  }
}

const socket = (): FakeSocket => FakeSocket.all[FakeSocket.all.length - 1]!
const el = (id: string): HTMLElement => document.getElementById(id)!

let room: GameRoomState
let speakers: FakeTv

/** A vote is open, and one phone in the audience is ours. */
function votingRoom(): { state: GameRoomState; mine: string } {
  const state = createGameRoomState(
    CODE,
    'HOSTTOKEN12345678901',
    'TVTOKEN1234567890123',
    'debate',
    Date.now(),
  )
  for (let n = 1; n <= 4; n += 1) {
    joinPlayer(state, `page-test-secret-${n}`, `Igrač ${n}`)
  }
  const online = new Set(state.players.map((p) => p.id))
  const tv = { kind: 'tv' } as const
  startRoomGame(state, tv, online, Math.random, Date.now())
  for (const kind of [
    'start_round',
    'skip_prep',
    'finish_turn',
    'finish_turn',
  ] as const) {
    handleDebateAction(state, tv, { kind }, online, Date.now())
  }
  const { sideA, sideB } = state.debate!.match!
  const mine = state.players.find(
    (p) => p.id !== sideA.guestId && p.id !== sideB.guestId && !p.isHost,
  )!
  return { state, mine: mine.id }
}

function stateFor(guestId: string | null): GamesServerMessage {
  const online = new Set(room.players.map((p) => p.id))
  const presence = { tvOnline: true, tvReady: true, online }
  return {
    t: 'state',
    s: toRecipientState(room, presence, guestId, Date.now()),
  }
}

/** What the page of this test listens to, so that the next test's page is alone
 * in the window. */
let heard: (() => void)[] = []

function noteListeners(target: Window | Document): void {
  const add = target.addEventListener.bind(target) as Window['addEventListener']
  vi.spyOn(target, 'addEventListener').mockImplementation(
    (type: string, on: unknown, how?: unknown) => {
      const listener = on as EventListener
      const options = how as AddEventListenerOptions | boolean | undefined
      add(type, listener, options)
      heard.push(() => target.removeEventListener(type, listener, options))
    },
  )
}

/** Puts one of our pages into the window, at its own address. */
function open(file: string, path: string): void {
  const html = readFileSync(join(PAGES, file), 'utf8')
  const page = new DOMParser().parseFromString(html, 'text/html')
  for (const script of page.querySelectorAll('script')) script.remove()
  document.body.innerHTML = page.body.innerHTML
  document.body.className = page.body.className
  window.history.replaceState(null, '', path)
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.resetModules()
  FakeSocket.all = []
  speakers = new FakeTv()
  speakers.isAutoplayOn = false
  const kept = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => kept.set(key, value),
    removeItem: (key: string) => kept.delete(key),
  })
  vi.stubGlobal('WebSocket', FakeSocket)
  // jsdom's screen has no size, and the TV page would take it for a phone.
  vi.stubGlobal('screen', { width: 1920, height: 1080 })
  vi.stubGlobal('AudioContext', audioContextOf(speakers))
  vi.stubGlobal('fetch', async () => ({
    ok: true,
    status: 200,
    json: async () => ({
      code: CODE,
      hostToken: 'HOSTTOKEN12345678901',
      tvToken: 'TVTOKEN1234567890123',
    }),
  }))
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    value: 'visible',
  })
  noteListeners(window)
  noteListeners(document)
  for (const name of ['play', 'pause', 'load'] as const) {
    vi.spyOn(HTMLMediaElement.prototype, name).mockImplementation(
      async () => undefined,
    )
  }
})

afterEach(() => {
  for (const forget of heard) forget()
  heard = []
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('the phone page', () => {
  let mine: string

  const votes = (): GamesClientMessage[] =>
    FakeSocket.all.flatMap((ws) => ws.sent).filter((msg) => msg.t === 'debate')
  const tapVote = (): void =>
    el('room-body').querySelector<HTMLElement>('[data-vote="a"]')!.click()
  const isDimmed = (): boolean => el('room-body').classList.contains('is-stale')

  beforeEach(async () => {
    const voting = votingRoom()
    room = voting.state
    mine = voting.mine
    open('join.html', `/G/${CODE}`)
    localStorage.setItem('mp-games-name', 'Igrač')
    await import('../client/guest')
    socket().open()
    welcome()
  })

  function welcome(): void {
    socket().hear({ t: 'welcome', role: 'guest', guestId: mine, api: '' })
    socket().hear(stateFor(mine))
  }

  it('sends a vote, and says which page it is', () => {
    expect(isDimmed()).toBe(false)
    tapVote()
    expect(votes()).toHaveLength(1)
    const hello = socket().sent[0] as { t: string; page?: string }
    expect(hello.t).toBe('hello')
    expect(hello.page).toMatch(/^[0-9a-f]{8,}$/)
  })

  it('takes no tap while its screen may be old, says so, and votes once it is back', async () => {
    window.dispatchEvent(new Event('focus'))
    await vi.advanceTimersByTimeAsync(300)
    expect(isDimmed()).toBe(true)
    expect(el('conn-text').textContent).toBe(COPY.reconnecting)
    tapVote()
    expect(votes()).toEqual([])
    expect(el('toast').hidden).toBe(false)
    expect(el('toast').textContent).toBe(WAIT)

    // The old connection is dead: the second one opens, and waits for the room.
    await vi.advanceTimersByTimeAsync(1_500)
    expect(FakeSocket.all).toHaveLength(2)
    socket().open()
    expect(isDimmed()).toBe(true)
    tapVote()
    expect(votes()).toEqual([])

    welcome()
    expect(isDimmed()).toBe(false)
    expect(el('toast').hidden).toBe(true)
    expect(el('conn-text').textContent).toBe(COPY.connected)
    tapVote()
    expect(votes()).toHaveLength(1)
  })

  it('is itself again when the old connection answers after all', async () => {
    window.dispatchEvent(new Event('focus'))
    await vi.advanceTimersByTimeAsync(2_000)
    expect(isDimmed()).toBe(true)
    FakeSocket.all[0]!.answer()
    expect(isDimmed()).toBe(false)
    tapVote()
    expect(votes()).toHaveLength(1)
  })

  it('leaves any other message up for its time', () => {
    socket().hear({ t: 'error', error: 'invalid_action' })
    socket().hear(stateFor(mine))
    expect(el('toast').hidden).toBe(false)
  })
})

describe('the TV page', () => {
  const closes = (): GamesClientMessage[] =>
    socket().sent.filter(
      (msg) => msg.t === 'debate' && msg.action.kind === 'close_vote',
    )

  function press(keyCode: number): void {
    const event = new KeyboardEvent('keydown', { bubbles: true })
    Object.defineProperty(event, 'keyCode', { value: keyCode })
    speakers.press(() => document.body.dispatchEvent(event))
  }

  function clickOk(): void {
    speakers.press(() => {
      const button = el('controls').querySelector('[data-action="ok"]')!
      for (const name of ['pointerdown', 'mousedown', 'click']) {
        button.dispatchEvent(new MouseEvent(name, { bubbles: true }))
      }
    })
  }

  beforeEach(async () => {
    open('tv.html', '/games/tv?game=debate')
    await import('../client/tv')
    await vi.advanceTimersByTimeAsync(10)
    room = votingRoom().state
    socket().open()
    const before = stateFor(null)
    if (before.t === 'state') before.s.debate!.phase = 'rebuttal'
    socket().hear(before)
    // The vote's own sound finds the speakers locked.
    socket().hear(stateFor(null))
    await vi.advanceTimersByTimeAsync(5_000)
    expect(el('btn-mute-label').textContent).toBe(COPY.pressForSound)
  })

  it('gives the first OK to the sound alone, and closes the vote with the next', () => {
    press(KEY.ok)
    expect(closes()).toEqual([])
    expect(el('btn-mute-label').hidden).toBe(true)
    press(KEY.ok)
    expect(closes()).toHaveLength(1)
  })

  it('says hello again when it hears that it moved to itself', () => {
    const own = socket().sent[0] as { t: string; page: string }
    expect(own).toMatchObject({ t: 'hello', role: 'tv' })
    socket().hear({ t: 'moved', page: own.page })
    expect(socket().sent.slice(1)).toEqual([own])
    expect(socket().readyState).toBe(1)

    socket().hear({ t: 'moved', page: 'another-tv' })
    expect(socket().readyState).toBe(3)
  })

  it('does the same for a remote with a pointer', () => {
    clickOk()
    expect(closes()).toEqual([])
    clickOk()
    expect(closes()).toHaveLength(1)
  })
})
