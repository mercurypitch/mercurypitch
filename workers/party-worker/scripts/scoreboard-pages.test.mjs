// @vitest-environment jsdom
// The two real pages with their real scripts, and a made-up room: the TV says
// that it can show the scoreboard and shows it, and both pages have the buttons
// that put it up and take it down.

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const CODE = 'ABCD2345'
const markup = (name) =>
  readFileSync(
    join(import.meta.dirname, '../public/party', name),
    'utf8',
  ).replace(/<script[\s\S]*?<\/script>/g, '')

const SONG = {
  id: 'i1',
  media: { kind: 'youtube', id: 'made-up-one' },
  title: 'Paper Lanterns',
  by: '',
  guestId: 'g1',
  guestName: 'Ana',
  arrival: 'here',
}
const SINGER = {
  guestId: 'g1',
  name: 'Ana',
  songs: 1,
  cheers: 0,
  score: 82,
  itemId: 'i1',
  title: SONG.title,
}
const room = (more = {}) => ({
  code: CODE,
  status: 'open',
  tvOnline: true,
  tvReady: true,
  tvBehind: false,
  tvReceives: true,
  tvAfter: true,
  tvScoreboard: true,
  guests: [{ id: 'g1', name: 'Ana', isHost: true, online: true }],
  current: null,
  paused: false,
  queue: [],
  played: 1,
  history: [{ ...SONG, ended: 'sung', score: 82 }],
  autoAdvance: true,
  singers: 1,
  notice: null,
  ...more,
})

let socket = null
class RoomSocket extends EventTarget {
  static OPEN = 1
  readyState = 1
  sent = []
  constructor() {
    super()
    socket = this
    setTimeout(() => this.tell('open'))
  }
  tell(type, data) {
    const event = new MessageEvent(type, { data })
    this[`on${type}`]?.(event)
    this.dispatchEvent(event)
  }
  say(message) {
    this.tell('message', JSON.stringify(message))
  }
  send(text) {
    if (text !== 'ping') this.sent.push(JSON.parse(text))
  }
  close() {}
}

const at = (id) => document.getElementById(id)
/** The page has this button out. */
const isOn = (id) => at(id).closest('[hidden], .is-hidden') === null

/** The browser takes its steps back a moment later. */
const settle = () => vi.advanceTimersByTimeAsync(20)

/** What this test's page listens to. The next one starts without it. */
const heard = []
function listenIn(target) {
  const listen = target.addEventListener
  vi.spyOn(target, 'addEventListener').mockImplementation((...what) => {
    heard.push([target, what])
    listen.apply(target, what)
  })
}

beforeEach(() => {
  listenIn(window)
  listenIn(document)
  vi.resetModules()
  vi.useFakeTimers({
    toFake: [
      'Date',
      'setTimeout',
      'clearTimeout',
      'setInterval',
      'clearInterval',
    ],
  })
  socket = null
  localStorage.clear()
  vi.stubGlobal('WebSocket', RoomSocket)
  vi.stubGlobal('screen', { width: 1920, height: 1080 })
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: () => undefined,
  }))
  vi.stubGlobal(
    'fetch',
    vi.fn(async () =>
      Response.json({
        code: CODE,
        tvToken: 'made-up-tv',
        hostToken: 'made-up',
      }),
    ),
  )
  HTMLCanvasElement.prototype.getContext = () => null
})
afterEach(() => {
  for (const [target, what] of heard.splice(0))
    target.removeEventListener(...what)
  vi.restoreAllMocks()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

/** The page is open, and the room has let it in. */
async function open(file, path, entry, welcome) {
  window.history.replaceState(null, '', path)
  document.body.innerHTML = markup(file)
  await entry()
  await vi.waitFor(() => expect(socket?.sent.length).toBeGreaterThan(0))
  socket.say({ t: 'welcome', ...welcome })
}

/** What the page has sent since the last look. */
const sent = () => socket.sent.splice(0)
/** The remote's keys. */
const [OK, LEFT] = [13, 37]
const PUT_UP = { t: 'scoreboard', open: true }
const TAKE_DOWN = { t: 'scoreboard', open: false }

describe('the TV', () => {
  /** A press of the remote, long after the last one. */
  const press = (keyCode) => {
    vi.advanceTimersByTime(1000)
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { keyCode, bubbles: true }),
    )
  }
  /** A tap on one of the page's buttons. Right after a key it wouldn't count. */
  const tap = (id) => {
    vi.advanceTimersByTime(1000)
    at(id).click()
  }
  const shows = (more) => socket.say({ t: 'state', s: room(more) })

  it('says that it can, has the buttons, and shows it', async () => {
    await open('tv.html', '/tv?awake=0&full=0', () => import('../client/tv.ts'))
    expect(sent()[0]).toMatchObject({ t: 'hello', scoreboard: true })

    shows({ singers: 0, history: [] })
    press(OK)
    sent()
    expect([isOn('pill-board'), isOn('score-board')]).toEqual([false, false])
    press(LEFT)
    expect(sent()).toEqual([])

    shows()
    expect(isOn('pill-board')).toBe(true)
    press(LEFT)
    expect(sent()).toEqual([PUT_UP])

    const after = { itemId: SONG.id, kind: 'held' }
    shows({ after })
    expect(isOn('score-board')).toBe(true)
    tap('score-board')
    expect(sent()).toEqual([PUT_UP])

    shows({ after, scoreboard: [SINGER] })
    expect(document.body.className).toContain('screen-board')
    expect(
      document.querySelector('link[href="/party/scoreboard.css"]'),
    ).not.toBeNull()
    expect(at('pill-ok').textContent).toContain('Close scoreboard')
    press(OK)
    expect(sent()).toEqual([TAKE_DOWN])

    shows({ after })
    expect(document.body.className).toContain('screen-score')
  })

  /** Where the browser is after the remote's Back. */
  const back = async () => {
    window.history.back()
    await settle()
    return window.location.pathname
  }
  /** The TV page, with a page before it, and the TV waits for a song. */
  async function openAfterAnother() {
    window.history.replaceState(null, '', '/before')
    window.history.pushState(null, '', '/tv')
    await open('tv.html', '/tv?awake=0&full=0', () => import('../client/tv.ts'))
    shows()
    press(OK)
  }

  it('stays on the page when Back is pressed again and again in a hurry', async () => {
    await openAfterAnother()
    // Videos have the whole screen here.
    tap('pill-wide')
    shows({ scoreboard: [SINGER] })
    sent()

    expect(await back()).toBe('/tv')
    expect(sent()).toEqual([TAKE_DOWN])
    // The room hasn't answered yet.
    expect(await back()).toBe('/tv')
    // Now it has, and the TV waits for a song.
    shows()
    expect(document.body.className).not.toContain('screen-board')
    await settle()
    expect(await back()).toBe('/tv')
    expect(await back()).toBe('/tv')
    expect(sent()).toEqual([])
    expect(at('pill-wide-label').textContent).toBe('Show queue')

    // A while later Back leaves the page again, as it does without a party.
    vi.advanceTimersByTime(800)
    await settle()
    expect(await back()).toBe('/before')
  })

  it('stays on the page when Back follows the left arrow at once', async () => {
    await openAfterAnother()
    press(LEFT)
    expect(await back()).toBe('/tv')
  })

  it('lets Back leave the page while the room is out of reach', async () => {
    await openAfterAnother()
    shows({ scoreboard: [SINGER] })
    vi.advanceTimersByTime(1000)
    socket.tell('close')
    await back()
    expect(await back()).toBe('/before')
  })
})

describe('a host’s phone', () => {
  it('has the button, and a card that takes it down and says what is wrong', async () => {
    localStorage.setItem('mp-party-name', 'Ana')
    localStorage.setItem(`mp-party-host-${CODE}`, 'made-up')
    await open('index.html', `/P/${CODE}`, () => import('../client/guest.ts'), {
      guestId: 'g1',
      isHost: true,
    })
    sent()
    socket.say({ t: 'state', s: room() })
    expect(isOn('scoreboard')).toBe(true)
    expect(at('scoreboard').textContent).toBe('Show scoreboard')
    at('scoreboard').click()
    expect(sent()).toEqual([PUT_UP])

    socket.say({ t: 'state', s: room({ scoreboard: [], tvBehind: true }) })
    const card = at('now-main')
    expect(card.querySelector('.now-title').textContent).toBe('Scoreboard')
    expect(card.textContent).toContain('The TV is showing something else')
    card.querySelector('button').click()
    expect(sent()).toEqual([TAKE_DOWN])
  })
})
