// @vitest-environment jsdom
// A walk through the two real pages with every name far too long: each screen
// of the TV, and a host's and a guest's phone. Every place that shows such a
// name has to cut it, so a new place without a cut fails here.

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LONG_NAMES, placesNamed, uncutNames, } from '../client/testing/long-names'

// Each walk draws a dozen screens, and a busy machine is slow.
vi.setConfig({ testTimeout: 30000 })

const CODE = 'ABCD2345'
const PAGES = join(import.meta.dirname, '../public/party')
const read = (name) => readFileSync(join(PAGES, name), 'utf8')
const markup = (name) => read(name).replace(/<script[\s\S]*?<\/script>/g, '')
const styles = (...names) => names.map(read).join('\n')

/** A room where everybody and everything has this name. */
function roomOf(name) {
  const item = (id, more = {}) => ({
    id,
    media: { kind: 'phone', id: `song-${id}` },
    title: name,
    by: name,
    guestId: 'g1',
    guestName: name,
    arrival: 'here',
    ...more,
  })
  const played = (id, more = {}) => ({
    ...item(id),
    ended: 'sung',
    score: 82,
    cheers: { g2: 3 },
    ...more,
  })
  const singer = (guestId, score) => ({
    guestId,
    name,
    songs: 2,
    cheers: 3,
    score,
    itemId: 'p1',
    title: name,
  })
  const state = (more = {}) => ({
    code: CODE,
    status: 'open',
    tvOnline: true,
    tvReady: true,
    tvBehind: false,
    tvReceives: true,
    tvAfter: true,
    tvScoreboard: true,
    guests: [
      { id: 'g1', name, isHost: true, online: true },
      { id: 'g2', name, isHost: false, online: true },
    ],
    current: null,
    paused: false,
    queue: [
      item('q1'),
      item('q2', { guestId: 'g2', arrival: 'coming' }),
      item('q3', { guestId: 'g2', arrival: 'missing', addedBy: name }),
      item('q4', { unassigned: true }),
    ],
    played: 3,
    history: [played('p1'), played('p2', { guestId: 'g2', score: null })],
    autoAdvance: true,
    singers: 2,
    notice: null,
    songTime: { atMs: 20000, ofMs: 180000, runs: true },
    ...more,
  })
  return { item, played, singer, state }
}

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
      Response.json({ code: CODE, tvToken: 'made-up', hostToken: 'made-up' }),
    ),
  )
  HTMLCanvasElement.prototype.getContext = () => null
  // jsdom neither scrolls nor plays.
  Element.prototype.scrollIntoView = () => undefined
  HTMLMediaElement.prototype.pause = () => undefined
  HTMLMediaElement.prototype.load = () => undefined
  HTMLMediaElement.prototype.play = async () => undefined
})
afterEach(() => {
  for (const [target, what] of heard.splice(0))
    target.removeEventListener(...what)
  vi.doUnmock('../client/guest-songs')
  vi.restoreAllMocks()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

async function open(file, path, entry, welcome) {
  window.history.replaceState(null, '', path)
  document.body.innerHTML = markup(file)
  await entry()
  await vi.waitFor(() => expect(socket?.sent.length).toBeGreaterThan(0))
  socket.say({ t: 'welcome', ...welcome })
}

/** Each state of the room in turn, and what of it runs on. */
async function walk(css, steps) {
  const found = {}
  for (const [step, go] of Object.entries(steps)) {
    await go()
    await vi.advanceTimersByTimeAsync(50)
    expect(placesNamed(), `${step} shows a name`).toBeGreaterThan(0)
    const uncut = uncutNames(css)
    if (uncut.length > 0) found[step] = uncut
  }
  return found
}

describe.each(Object.entries(LONG_NAMES))('a %s name', (_, name) => {
  const { item, played, singer, state } = roomOf(name)
  const shows = (more) => () => socket.say({ t: 'state', s: state(more) })
  const after = { itemId: 'p1', kind: 'held' }
  const notice = { id: 9, text: `${name} was skipped: ${name} left` }

  it('is cut on every screen of the TV', async () => {
    await open('tv.html', '/tv?awake=0&full=0', () => import('../client/tv.ts'))
    const css = styles('brand.css', 'tv.css', 'tv-queue.css', 'scoreboard.css')
    expect(
      await walk(css, {
        'nobody pressed OK': shows({ tvReady: false }),
        'between songs': () => {
          shows()()
          document.body.dispatchEvent(
            new KeyboardEvent('keydown', { keyCode: 13, bubbles: true }),
          )
        },
        'a song starts': shows({ current: item('c1') }),
        'a song waits for its phone': shows({
          current: item('c2', { arrival: 'missing' }),
        }),
        'the song is paused': shows({ current: item('c1'), paused: true }),
        'a notice': shows({ current: item('c1'), notice }),
        'the score': shows({ after }),
        'the score, and nobody is next': shows({ after, queue: [] }),
        'the end': shows({ status: 'ended', queue: [] }),
      }),
    ).toEqual({})
  })

  // A script of its own, which the page above fetches. A guest's name ends at
  // 24 letters, and the scoreboard makes it smaller until it fits.
  it.each([
    ['one', 1, 1],
    ['three', 3, 3],
    ['eight', 8, 5],
  ])('is cut on the TV’s scoreboard of %s', async (_many, many, places) => {
    const { mainHtml, rowsHtml } = await import('../client/board-html.ts')
    const { bubbleSizes, rankAll } = await import('../client/board-list.ts')
    const ranked = rankAll(
      Array.from({ length: many }, (__, n) => ({
        ...singer(`g${n}`, 90 - n),
        name: 'Ana',
      })),
    )
    const sizes = bubbleSizes(many, Math.max(0, many - 3), false)
    document.body.innerHTML = `<div class="board"><div class="board-main">${mainHtml(ranked, sizes)}</div><div class="board-list">${many > 3 ? rowsHtml(ranked.slice(3), sizes) : ''}</div></div>`
    expect(placesNamed()).toBe(places)
    expect(
      uncutNames(
        styles('brand.css', 'tv.css', 'tv-queue.css', 'scoreboard.css'),
      ),
    ).toEqual([])
  })

  const songs = [
    { id: 'm1', title: name, duration: 200, hasLyrics: true, inDrive: false },
  ]
  const playlist = {
    id: 'l1',
    name,
    source: 'local',
    updatedAt: '2027-01-01T00:00:00Z',
    tracks: [
      { fileHash: 'm1', title: name, singerName: name },
      { fileHash: 'm1', title: name },
    ],
    unassignedCount: 1,
    singers: [name],
  }

  it.each([
    ['a host’s', true],
    ['a guest’s', false],
  ])('is cut on %s phone', async (_who, isHost) => {
    vi.doMock('../client/guest-songs', async (original) => ({
      ...(await original()),
      mySongs: () => songs,
      takeSong: async () => ({ id: 'm1', title: name, bytes: 1 }),
      myPlaylists: () => [playlist],
      hasLibrarySource: () => true,
      accountLabel: () => name,
      isSignedIn: () => true,
    }))
    localStorage.setItem('mp-party-name', name)
    if (isHost) localStorage.setItem(`mp-party-host-${CODE}`, 'made-up')
    await open('index.html', `/P/${CODE}`, () => import('../client/guest.ts'), {
      guestId: 'g1',
      isHost,
      api: 'https://party.example',
    })
    const guests = state().guests.map((guest) =>
      guest.id === 'g1' ? { ...guest, isHost } : guest,
    )
    const has = (more) => shows({ guests, ...more })
    const click = (selector) => () => {
      const button = document.querySelector(selector)
      expect(button, selector).not.toBeNull()
      button.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    }
    const hosts = {
      'a menu of the queue': click('#queue [data-act="open"]'),
      'who sings it': click('[data-act="assign-open"]'),
      'a song already sung': click('[data-act="open-played"]'),
    }
    expect(
      await walk(styles('brand.css', 'guest.css', 'scoreboard.css'), {
        'between songs': has(),
        'my song is on': has({ current: item('c1') }),
        'somebody else is next': has({
          current: item('c1'),
          queue: [item('q2', { guestId: 'g2' })],
        }),
        'somebody else is on': has({
          current: item('c1', { guestId: 'g2', cheers: { g1: 2 } }),
        }),
        ...(isHost ? hosts : {}),
        'a playlist': click('[data-playlist]'),
        'its songs are all mine': click('[data-pl-toggle]'),
        'a song of mine gets ready': click('[data-mine]'),
        'it is in the queue': () => {
          const { req } = socket.sent.find(({ t }) => t === 'addPhone')
          socket.say({ t: 'result', ok: true, req, title: name })
        },
        'the score': has({ after }),
        'the score of a song nobody else follows': has({ after, queue: [] }),
        'the next one has to come first': has({
          after,
          queue: [item('q3', { guestId: 'g2', arrival: 'missing' })],
        }),
        'the scoreboard': has({ scoreboard: [singer('g1', 82)] }),
        'the end': has({
          status: 'ended',
          queue: [],
          history: [played('p1'), played('p2')],
        }),
      }),
    ).toEqual({})
  })
})

describe('the phone page', () => {
  // The walk above only sees the places that are drawn.
  it('names the next singer under the song’s time', async () => {
    const { item, state } = roomOf('Ana')
    localStorage.setItem('mp-party-name', 'Ana')
    await open('index.html', `/P/${CODE}`, () => import('../client/guest.ts'), {
      guestId: 'g1',
      isHost: false,
      api: 'https://party.example',
    })
    const queue = [item('q2', { guestId: 'g2' })]
    socket.say({ t: 'state', s: state({ current: item('c1'), queue }) })
    expect(document.querySelector('.way-name').textContent).toBe('Ana')
  })

  it('lets a song that nobody sings in run like any other, and says why it has no notes', async () => {
    const { item, state } = roomOf('Ana')
    const shows = (more) =>
      socket.say({ t: 'state', s: state({ current: item('c1'), ...more }) })
    localStorage.setItem('mp-party-name', 'Ana')
    localStorage.setItem(`mp-party-host-${CODE}`, 'made-up')
    await open('index.html', `/P/${CODE}`, () => import('../client/guest.ts'), {
      guestId: 'g1',
      isHost: true,
      api: 'https://party.example',
    })
    const looksPaused = () => at('now').classList.contains('is-paused')
    shows({ noVocals: true })
    expect(at('now').textContent).toContain('No vocals in this song')
    expect(looksPaused()).toBe(false)
    expect(at('now').querySelector('.eq')).not.toBeNull()
    shows({ noVocals: true, paused: true })
    expect(looksPaused()).toBe(true)
    shows({ tvReady: false })
    expect(looksPaused()).toBe(true)
  })

  it('cuts only the singer’s name in a row, not the mark and the note behind it', async () => {
    const { state } = roomOf(LONG_NAMES.spaced)
    localStorage.setItem('mp-party-name', 'Ana')
    await open('index.html', `/P/${CODE}`, () => import('../client/guest.ts'), {
      guestId: 'g1',
      isHost: false,
      api: 'https://party.example',
    })
    const style = document.createElement('style')
    style.textContent = styles('guest.css')
    document.head.append(style)
    socket.say({ t: 'state', s: state() })
    const marks = [...document.querySelectorAll('.item .who .src-icon')]
    expect(marks.length).toBeGreaterThan(3)
    for (const mark of marks) {
      const row = mark.closest('.who')
      expect(getComputedStyle(row).overflow).not.toBe('hidden')
      const name = row.querySelector('.name')
      expect(getComputedStyle(name).overflow).toBe('hidden')
    }
    style.remove()
  })

  it('says “You’re next” again when a song was moved in front and back', async () => {
    const { item, state } = roomOf('Ana')
    const shows = (...queue) => socket.say({ t: 'state', s: state({ queue }) })
    localStorage.setItem('mp-party-name', 'Ana')
    await open('index.html', `/P/${CODE}`, () => import('../client/guest.ts'), {
      guestId: 'g1',
      isHost: false,
      api: 'https://party.example',
    })
    const mine = item('q1')
    const theirs = item('q2', { guestId: 'g2' })
    shows(mine, theirs)
    expect(at('my-turn').textContent).toContain('You’re next')
    shows(theirs, mine)
    expect(at('my-turn').textContent).toBe('One song before yours')
    shows(mine, theirs)
    expect(at('my-turn').textContent).toContain('You’re next')
  })
})
