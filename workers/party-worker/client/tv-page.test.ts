// @vitest-environment jsdom
// ============================================================
// Party TV page — what the real page tells the room about its song's time
// ============================================================

import { afterAll, beforeAll, expect, it, vi } from 'vitest'
import page from '../public/party/tv.html?raw'
import { FAKE_YT } from '../scripts/fake-youtube.mjs'
import type { ClientMessage, PublicItem, PublicState, ServerMessage, } from '../src/protocol'

const song = (id: string): PublicItem => ({
  id,
  media: { kind: 'youtube', id: `video-${id}` },
  title: 'A song',
  by: '',
  guestId: 'ben',
  guestName: 'Ben',
  arrival: 'here',
  cheers: {},
})

const party = (over: Partial<PublicState>): PublicState => ({
  code: 'ABCD2345',
  status: 'open',
  tvOnline: true,
  tvReady: true,
  tvBehind: false,
  tvReceives: true,
  autoAdvance: true,
  guests: [{ id: 'ben', name: 'Ben', isHost: true, online: true }],
  current: null,
  paused: false,
  queue: [],
  played: 0,
  history: [],
  notice: null,
  ...over,
})

/** The room's end of the page's connection. */
class Line {
  static last: Line
  static sent: ClientMessage[] = []
  readyState = 0
  onopen = (): void => undefined
  onmessage = (_event: { data: string }): void => undefined
  onclose = (_event: { code: number }): void => undefined
  constructor() {
    Line.last = this
  }
  open(): void {
    this.readyState = 1
    this.onopen()
  }
  say(message: ServerMessage): void {
    this.onmessage({ data: JSON.stringify(message) })
  }
  send(data: string): void {
    if (data === 'ping') setTimeout(() => this.onmessage({ data: 'pong' }), 20)
    else Line.sent.push(JSON.parse(data) as ClientMessage)
  }
  close(): void {
    this.readyState = 3
    this.onclose({ code: 1006 })
  }
}

/** What the page has said about the time since the last look. */
const words = (): unknown[] => {
  const said: unknown[] = []
  for (const message of Line.sent.splice(0)) {
    if (message.t !== 'songTime') continue
    said.push([message.itemId, Math.round(message.atMs / 1000), message.runs])
  }
  return said
}

const pass = (ms: number) => vi.advanceTimersByTimeAsync(ms)
/** OK on the remote. */
const pressOk = (): void => {
  const ok = { key: 'Enter', keyCode: 13, bubbles: true }
  document.dispatchEvent(new KeyboardEvent('keydown', ok))
  document.dispatchEvent(new KeyboardEvent('keyup', ok))
}
const youtube = () =>
  (window as unknown as { __press: (what: 'pause' | 'play') => void }).__press

beforeAll(async () => {
  vi.useFakeTimers()
  document.body.innerHTML = page
    .replace(/^[\s\S]*<body[^>]*>/, '')
    .replace(/<script[\s\S]*?<\/script>/g, '')
  HTMLCanvasElement.prototype.getContext = () => null
  HTMLMediaElement.prototype.play = () => Promise.resolve()
  HTMLMediaElement.prototype.pause = () => undefined
  HTMLMediaElement.prototype.load = () => undefined
  const made = { code: 'ABCD2345', tvToken: 'tv', hostKey: 'host' }
  vi.stubGlobal('fetch', () =>
    Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve(made),
    }),
  )
  vi.stubGlobal('WebSocket', Line)
  // jsdom's page is in front of nobody, and its screen is a phone's.
  Object.defineProperty(document, 'visibilityState', { value: 'visible' })
  vi.stubGlobal('screen', { width: 1920, height: 1080 })
  vi.stubGlobal('__clock', true)
  await import('./tv')
  await pass(100)
  // YouTube's script, which the page has asked for.
  new Function(FAKE_YT)()
  Line.last.open()
  Line.last.say({ t: 'welcome' } as ServerMessage)
  Line.last.say({ t: 'state', s: party({}) })
  pressOk()
  await pass(100)
})
afterAll(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('says where its song stands when it plays, pauses, goes on and the line is new', async () => {
  const onStage = party({ current: song('a') })
  Line.last.say({ t: 'state', s: onStage })
  // An OK right after a new screen was meant for the last one.
  await pass(1000)
  expect(words()).toEqual([])
  pressOk()
  await pass(1000)
  expect(words()).toEqual([['a', 0, true]])
  await pass(20_000)
  expect(words()).toEqual([])
  youtube()('pause')
  expect(words()).toEqual([['a', 21, false]])
  await pass(5000)
  youtube()('play')
  expect(words()).toEqual([['a', 21, true]])
  // The connection drops, and the room has forgotten what it was told.
  Line.last.close()
  await pass(3000)
  Line.last.open()
  Line.last.say({ t: 'welcome' } as ServerMessage)
  expect(words()).toEqual([['a', 24, true]])
  // Off the stage, and no word about it any more.
  Line.last.say({ t: 'state', s: party({}) })
  await pass(20_000)
  expect(words()).toEqual([])
})
