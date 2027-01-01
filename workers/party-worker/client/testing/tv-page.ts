// ============================================================
// The real TV page, in a test — with a room, a stage and a sound that only act
// ============================================================
//
// tv.ts runs as a TV runs it. The room answers after a moment, and refuses what
// is too much, by the limits of the real one. The stage draws nothing and says
// what it was asked to do. The song plays by the test's clock.

import { vi } from 'vitest'
import page from '../../public/party/tv.html?raw'
import { WindowLimit } from '../../src/limits'
import type { ClientMessage, PublicItem, PublicState, ServerMessage, } from '../../src/protocol'
import { PARTY_LIMITS } from '../../src/protocol'
import type { PartyStage, StagePace } from '../stage-api'

const ANSWER_MS = 40
const PACE: StagePace = {
  ms: 2000,
  pictures: 120,
  slowest: 17,
  late: 0,
  hardest: 9,
  parts: { lane: 240, browser: 480 },
  size: '1920x1010',
}

vi.mock('../common', async (common) => ({
  ...(await common<object>()),
  loadScript: async () => undefined,
}))
vi.mock('../mp4-sound', () => ({ readMp4Sound: () => ({}) }))
/** What the page has worked, which the timers of a test know nothing of. */
let worked = 0
/** So much it takes to make the singer's voice sound. */
const VOICE_MS = 36

vi.mock('../original-sound', () => ({
  playAlong: () => {
    let since = 0
    return {
      follow() {
        if (since !== 0) return
        since = Date.now()
        worked += VOICE_MS
      },
      setLevel: () => undefined,
      isSounding: () => since !== 0 && Date.now() - since >= 300,
      rest() {
        since = 0
      },
      stop: () => undefined,
      describe: () => 'in step',
    }
  },
}))
/** The song's sound: by the clock of the page, or it stands. */
const sound = {
  began: 0,
  stoodAt: null as number | null,
  isPaused: false,
  hasFailed: false,
  end: (): void => undefined,
  fail: (_code: number): void => undefined,
}
vi.mock('../song-sound', () => ({
  createSongSound: (events: {
    onPlaying(): void
    onEnded(): void
    onFailed(code: number): void
  }) => {
    sound.end = events.onEnded
    sound.fail = events.onFailed
    return {
      load() {
        sound.began = performance.now()
        sound.hasFailed = false
        setTimeout(events.onPlaying, 30)
      },
      play: () => undefined,
      pause: () => undefined,
      stop: () => undefined,
      position: () =>
        sound.hasFailed
          ? 0
          : ((sound.stoodAt ?? performance.now()) - sound.began) / 1000,
      seconds: () => 600,
      isOn: () => !sound.isPaused && !sound.hasFailed,
      isRunning: () => sound.stoodAt === null && !sound.hasFailed,
      isWaiting: () => false,
      isPaused: () => sound.isPaused,
      context: () => null,
      setLevel: () => undefined,
      describe: () => `t=${String(performance.now() - sound.began)}`,
    }
  },
}))

const song = (id: string): PublicItem => ({
  id,
  media: { kind: 'example', id: 'river' },
  title: 'The river and the lantern',
  by: '',
  guestId: 'ana',
  guestName: 'Ana',
  arrival: 'here',
  cheers: {},
})

/** All that reached the room, in order, and whether it was taken. */
export const heard: { message: ClientMessage; isRefused: boolean }[] = []
let party: PublicState = {
  code: 'ABCD2345',
  status: 'open',
  tvOnline: true,
  tvReady: true,
  tvBehind: false,
  tvReceives: true,
  autoAdvance: true,
  guests: [{ id: 'ana', name: 'Ana', isHost: true, online: true }],
  current: null,
  paused: false,
  queue: [],
  played: 0,
  history: [],
  notice: null,
}

/** The page's connection, and the room at its other end. */
class Line {
  static now: Line
  static isCut = false
  private readonly limit = new WindowLimit<string>(
    PARTY_LIMITS.maxMessages,
    PARTY_LIMITS.messageWindowMs,
  )
  readyState = 0
  onopen = (): void => undefined
  onmessage = (_event: { data: string }): void => undefined
  onclose = (_event: { code: number }): void => undefined
  constructor() {
    Line.now = this
    setTimeout(() => {
      if (Line.isCut) {
        this.close()
        return
      }
      this.readyState = 1
      this.onopen()
    }, ANSWER_MS)
  }
  say(message: ServerMessage): void {
    setTimeout(() => {
      if (this.readyState === 1)
        this.onmessage({ data: JSON.stringify(message) })
    }, ANSWER_MS)
  }
  send(data: string): void {
    if (data === 'ping') {
      setTimeout(() => this.onmessage({ data: 'pong' }), ANSWER_MS)
      return
    }
    const message = JSON.parse(data) as ClientMessage
    const isRefused = this.limit.isOver('tv', Date.now())
    heard.push({ message, isRefused })
    if (isRefused) this.say({ t: 'error', error: 'rate_limited' })
    else this.take(message)
  }
  private take(message: ClientMessage): void {
    if (message.t === 'hello') this.say({ t: 'welcome' } as ServerMessage)
    if (message.t === 'log') {
      if (message.n !== undefined) this.say({ t: 'logged', n: message.n })
      return
    }
    if (message.t === 'original') {
      const { on = false, level = 50, id } = message
      party = { ...party, original: { on, level, here: true, id } }
    }
    if (message.t === 'ended' && party.current !== null) {
      const { itemId, score = null } = message
      party = {
        ...party,
        current: null,
        history: [{ ...party.current, ended: 'sung', score }],
        after: { itemId, kind: 'held', revealMs: 0 },
      }
    }
    if (message.t === 'failed')
      party = { ...party, current: null, after: undefined }
    this.say({ t: 'state', s: party })
  }
  close(): void {
    this.readyState = 3
    this.onclose({ code: 1006 })
  }
}

/** A stage that draws nothing, and measures if the page asks for that. */
let told: Record<string, number> = {}
const readPace = (): StagePace => {
  const parts = { ...PACE.parts, ...told }
  told = {}
  return { ...PACE, parts }
}
const spend = (part: string, ms: number): void => {
  told[part] = (told[part] ?? 0) + ms
}
const stage: PartyStage = {
  song: () => true,
  frame: () => undefined,
  hear: () => undefined,
  listen: () => undefined,
  score: () => 72,
  print: () => ({ points: [], faces: [] }),
  idle: () => undefined,
  describe: () => 'stage 60 fps',
}

export const pass = (ms: number) => vi.advanceTimersByTimeAsync(ms)

const KEYS = { Enter: 13, ArrowLeft: 37, Escape: 27 }
export function press(key: keyof typeof KEYS): void {
  const init = { key, keyCode: KEYS[key], bubbles: true }
  document.dispatchEvent(new KeyboardEvent('keydown', init))
  document.dispatchEvent(new KeyboardEvent('keyup', init))
}

/** A click of the TV's pointer. */
export function click(action: string): void {
  document
    .querySelector(`[data-action="${action}"]`)!
    .dispatchEvent(new MouseEvent('click', { bubbles: true }))
}

/** Opens the page at the address of the test, and somebody presses OK. */
export async function openTvPage(): Promise<void> {
  vi.useFakeTimers({ now: 1_800_000_000_000 })
  const clock = performance.now.bind(performance)
  performance.now = () => clock() + worked
  document.body.innerHTML = page
    .replace(/^[\s\S]*<body[^>]*>/, '')
    .replace(/<script[\s\S]*?<\/script>/g, '')
  HTMLCanvasElement.prototype.getContext = () => null
  HTMLMediaElement.prototype.play = () => Promise.resolve()
  HTMLMediaElement.prototype.pause = () => undefined
  HTMLMediaElement.prototype.load = () => undefined
  window.PartyStage = {
    start: async (_canvas, _behind, measures) =>
      measures === true ? { ...stage, pace: readPace, spent: spend } : stage,
  }
  const made = { code: 'ABCD2345', tvToken: 'tv', hostKey: 'host' }
  vi.stubGlobal('fetch', async () => ({
    ok: true,
    status: 200,
    json: async () => made,
    arrayBuffer: async () => new ArrayBuffer(1),
  }))
  vi.stubGlobal('WebSocket', Line)
  // The original singer comes out of one of these.
  vi.stubGlobal('AudioContext', vi.fn())
  // jsdom's page is in front of nobody, and its screen is a phone's.
  Object.defineProperty(document, 'visibilityState', { value: 'visible' })
  vi.stubGlobal('screen', { width: 1920, height: 1080 })
  await import('../tv')
  await pass(300)
  press('Enter')
  await pass(1000)
}

/** The next song is on, and sounds. */
export async function singNext(id: string): Promise<void> {
  party = { ...party, current: song(id), after: undefined }
  Line.now.say({ t: 'state', s: party })
  await pass(1100)
  press('Enter')
  await pass(100)
}

export const endSong = (): void => sound.end()

/** The browser can't go on with the song. */
export function failSong(): void {
  sound.hasFailed = true
  sound.fail(4)
}

/** A host takes the song off the stage. */
export function skipSong(): void {
  party = { ...party, current: null, after: undefined }
  Line.now.say({ t: 'state', s: party })
}

/** The song's sound stands for so long. */
export async function standFor(ms: number): Promise<void> {
  sound.stoodAt = performance.now()
  await pass(ms)
  sound.began += performance.now() - sound.stoodAt
  sound.stoodAt = null
}

/** And this time somebody asked for that. */
export async function pauseFor(ms: number): Promise<void> {
  sound.isPaused = true
  await standFor(ms)
  sound.isPaused = false
}

/** The connection goes, and comes back after so long. */
export async function cutFor(ms: number, meanwhile: () => void): Promise<void> {
  Line.isCut = true
  Line.now.close()
  meanwhile()
  await pass(ms)
  Line.isCut = false
  await pass(10_000)
}

/** The lines that reached the log since somebody last looked. */
export const lines = (): string[] =>
  heard
    .splice(0)
    .map(({ message, isRefused }) =>
      message.t === 'log' && !isRefused ? message.text : `(${message.t})`,
    )

/** The foot of the page: what it says, and whether its buttons are there. */
export const foot = () => ({
  text: document.getElementById('hint-text')!.textContent,
  isThanks: document.getElementById('hint-text')!.className.includes('thanks'),
  hasButtons: document.getElementById('hint')!.className.includes('controls'),
})
export const screenNow = (): string | undefined =>
  /screen-(\w+)/.exec(document.body.className)?.[1]
