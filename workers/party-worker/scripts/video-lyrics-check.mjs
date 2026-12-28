// Lyrics beside or below a YouTube video, with a TV, a host and a guest. Both
// YouTube's player and LRCLIB are stand-ins, and every line is made up. It
// looks at what is asked and when, at the words against the video's clock, and
// that not a pixel lies over the player.
//
//   node workers/party-worker/scripts/video-lyrics-check.mjs [out-dir] [width] [height]
//
// PARTY_BASE=<url>: another server. TV_BROWSER=<program>: the TV page runs in
// that one, a Chromium as old as a TV's.
// Prints one line per check and exits with 1 if one fails.

import { mkdirSync } from 'node:fs'
import { joinPhone, launch, openTv, results, waitScreen } from './check-kit.mjs'

const [OUT, W = '1920', H = '1080'] = process.argv.slice(2)
const width = Number(W)
const height = Number(H)
const { check, done, fails } = results(`video lyrics ${width}x${height}`)
if (OUT !== undefined) mkdirSync(OUT, { recursive: true })

/** Two that aren't songs: YouTube's first one, and its player's demo. The
 * worker asks YouTube for their titles, as in the other checks. */
const FIRST = 'jNQXAC9IVRw'
const SECOND = 'M7lc1UVf-VE'
/** Waiting behind them, from the pills' check. */
const MORE = [
  'dQw4w9WgXcQ',
  '9bZkp7q19f0',
  'kJQP7kiw5Fk',
  'JGwWNGJdvx8',
  'fJ9rUzIMcZQ',
  'hTWKbfoikeg',
  'YQHsXMglC9A',
]
const GUEST = 'Wilhelmina Featherstonehaugh'

const stamp = (sec) =>
  `[${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}.00]`
/** A line every four seconds from the eighth on. */
const AT = Array.from({ length: 24 }, (_, n) => 8 + n * 4)
const LONG =
  'and this made-up line is the longest of them all because it goes on and on until nobody has any breath left'
const lineOf = (n, name) =>
  n === 5 ? `${name} ${LONG}` : `${name} line ${n + 1} is made up`
const timed = (id, name, first = 0) => ({
  id,
  trackName: 'Me at the zoo',
  artistName: 'jawed',
  syncedLyrics: AT.map(
    (at, n) => `${stamp(at + first)}${lineOf(n, name)}`,
  ).join('\n'),
})
const JAPANESE =
  'これはこのテストのためだけに作られたとても長い行ですので歌わないでください'
const PLAIN_LINES = Array.from({ length: 24 }, (_, n) =>
  n % 6 === 4 ? `${n + 1} ${JAPANESE}` : lineOf(n, 'Plain'),
)
const plain = {
  id: 77,
  trackName: 'Me at the zoo',
  artistName: 'jawed',
  plainLyrics: PLAIN_LINES.join('\n'),
}
const NONSENSE = [
  null,
  7,
  'words',
  { id: 'nine' },
  { id: 9, trackName: { a: 1 }, artistName: null, syncedLyrics: 12 },
  { id: 10, syncedLyrics: '[aa:bb]x', plainLyrics: '' },
]

/** LRCLIB, as far as the pages can tell: `answer` decides what it says. */
function library(answer) {
  const lib = { answer, asked: [] }
  lib.route = (who) => (context) =>
    context.route('https://lrclib.net/**', async (route) => {
      const headers = {
        'access-control-allow-origin': '*',
        'access-control-allow-headers': '*',
      }
      // An old Chromium shows us its question before the question.
      if (route.request().method() === 'OPTIONS') {
        await route.fulfill({ status: 204, headers }).catch(() => {})
        return
      }
      const url = new URL(route.request().url())
      lib.asked.push({ who, at: Date.now(), url })
      const all = await lib.answer(who, url)
      // One record by its number, as after a pick from the host's list.
      const said =
        Array.isArray(all) && url.pathname.startsWith('/api/get/')
          ? all[0]
          : all
      if (said === 'down') await route.abort().catch(() => {})
      else if (typeof said === 'number')
        await route.fulfill({ status: said, body: 'no' }).catch(() => {})
      else
        await route
          .fulfill({
            contentType: 'application/json',
            headers,
            body: typeof said === 'string' ? said : JSON.stringify(said),
          })
          .catch(() => {})
    })
  return lib
}

const ARGS = ['--disable-features=LocalNetworkAccessChecks']
const browser = await launch(undefined, ARGS)
const { TV_BROWSER } = process.env
const tvBrowser =
  TV_BROWSER === undefined ? browser : await launch(undefined, ARGS, TV_BROWSER)

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const holds = (page, fn, arg, timeout = 5000) =>
  page.waitForFunction(fn, arg, { timeout }).then(
    () => true,
    () => false,
  )

async function addVideo(phone, id) {
  await phone.click('#tab-youtube')
  await phone.fill('#add-input', `https://youtu.be/${id}`)
  await phone.click('#add-button')
  const added = await holds(
    phone,
    () => /^Added/.test(document.getElementById('add-status').textContent),
    null,
    15000,
  )
  if (!added)
    throw new Error(`not added: ${await phone.textContent('#add-status')}`)
}

/** A party with two videos, the first one playing. */
async function party(lib, tall = height) {
  const { page: tv, session } = await openTv(tvBrowser, {
    width,
    height: tall,
    fails,
    prepare: () => {
      window.__clock = true
    },
    old: lib.route('tv'),
  })
  const { page: host } = await joinPhone(browser, session.code, 'Ana', {
    fails,
    old: lib.route('host'),
  })
  const { page: guest } = await joinPhone(browser, session.code, GUEST, {
    fails,
    old: lib.route('guest'),
  })
  await addVideo(guest, FIRST)
  await addVideo(host, SECOND)
  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'intro')
  await tv.waitForTimeout(800)
  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'playing')
  await host.waitForSelector('[data-act="vl-song-mode"]')
  return { tv, host, guest, code: session.code }
}

/** Whether a page has loaded the words' own script. */
const hasScript = (page) =>
  page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .some(({ name }) => name.includes('video-lyrics')),
  )

const mode = (host, to) =>
  host.click(`[data-act="vl-song-mode"][data-mode="${to}"]`)

/** What the TV shows: the words, and where they and the player are. */
const look = (tv) =>
  tv.evaluate(() => {
    const rect = (el) => {
      const { left, top, right, bottom, width, height } =
        el.getBoundingClientRect()
      return { left, top, right, bottom, width, height }
    }
    const text = (selector) =>
      (document.querySelector(selector)?.textContent ?? '').trim()
    const panel = document.getElementById('video-lyrics')
    const player = rect(document.getElementById('player'))
    const over = new Set()
    for (let x = 0; x <= 12; x += 1)
      for (let y = 0; y <= 12; y += 1) {
        const at = document.elementFromPoint(
          player.left + 0.5 + ((player.width - 1) * x) / 12,
          player.top + 0.5 + ((player.height - 1) * y) / 12,
        )
        if (at !== null && at.id !== 'player')
          over.add(at.id || String(at.className))
      }
    const shown = !panel.hidden && panel.getBoundingClientRect().width > 0
    const body = rect(document.getElementById('vl-body'))
    const lines = [...document.querySelectorAll('.vl-line, .vl-plain-line')]
      .filter((el) => el.textContent.trim() !== '')
      .map((el) => {
        const box = rect(el)
        return {
          text: el.textContent,
          px: parseFloat(getComputedStyle(el).fontSize),
          whole:
            box.top >= body.top - 1 &&
            box.bottom <= body.bottom + 1 &&
            box.left >= body.left - 1 &&
            box.right <= body.right + 1 &&
            el.scrollWidth <= el.clientWidth + 1,
        }
      })
    return {
      shown,
      current: text('.vl-current'),
      head: document.getElementById('vl-head').hidden
        ? ''
        : text('#vl-head').replace(/\s+/g, ' '),
      player,
      panel: rect(panel),
      over: [...over],
      radius: [...document.querySelectorAll('.player-ratio, #player')].map(
        (el) => getComputedStyle(el).borderRadius,
      ),
      lines,
      wide: document.body.className.includes('is-wide'),
    }
  })

/** YouTube's rules, and that everything can be read. */
function judge(name, now, least) {
  const { player, panel } = now
  const apart =
    panel.left >= player.right - 0.01 || panel.top >= player.bottom - 0.01
  const small = now.lines.filter(({ px }) => px < (least * height) / 1080 - 0.6)
  const cut = now.lines.filter(({ whole }) => !whole)
  const ok =
    now.shown &&
    apart &&
    now.over.length === 0 &&
    now.radius.every((one) => one === '0px') &&
    player.width >= 480 &&
    player.height >= 270 &&
    Math.abs(player.width / player.height - 16 / 9) < 0.02 &&
    player.left >= 0 &&
    player.top >= 0 &&
    panel.right <= width + 0.5 &&
    panel.bottom <= height + 0.5 &&
    now.lines.length > 0 &&
    small.length === 0 &&
    cut.length === 0
  check(name, ok, {
    player: [player.left, player.top, player.width, player.height].map(
      Math.round,
    ),
    panel: [panel.left, panel.top, panel.width, panel.height].map(Math.round),
    over: now.over,
    px: [...new Set(now.lines.map(({ px }) => px))],
    small: small.map(({ text }) => text.slice(0, 20)),
    cut: cut.map(({ text }) => text.slice(0, 20)),
    lines: now.lines.length,
  })
}

const currentIs = (tv, text, timeout) =>
  holds(
    tv,
    (want) =>
      (document.querySelector('.vl-current')?.textContent ?? '').trim() ===
      want,
    text,
    timeout,
  )

async function setWide(tv, want) {
  for (const key of ['ArrowUp', 'ArrowUp', 'ArrowDown']) {
    const is = await tv.evaluate(() =>
      document.body.className.includes('is-wide'),
    )
    if (is === want) break
    await tv.keyboard.press(key)
    await pause(500)
  }
  await pause(300)
  return want === (await look(tv)).wide
}

const shot = (page, name) =>
  OUT === undefined
    ? undefined
    : page.screenshot({ path: `${OUT}/${height}-${name}.png` })

/** Plays the video to its end and the next one up to its start. */
async function toVideo(tv, id) {
  await tv.evaluate(() => window.__end())
  for (let n = 0; n < 16; n += 1) {
    const isThere = await tv.evaluate(
      (want) =>
        window.__yt.id() === want &&
        document.body.className.includes('screen-playing'),
      id,
    )
    if (isThere) return
    await pause(800)
    if (
      await tv.evaluate(
        () => !document.body.className.includes('screen-playing'),
      )
    )
      await tv.keyboard.press('Enter')
  }
  throw new Error(`the video ${id} didn’t start`)
}

/** With words: what is asked, the clock, the layouts, the next video. */
async function withWords() {
  const lib = library(() => [timed(1, 'First')])
  const { tv, host, guest, code } = await party(lib)
  const before = await look(tv)
  await pause(1500)
  check(
    'while it’s off nobody asks LRCLIB and no page loads anything more',
    lib.asked.length === 0 &&
      !(await hasScript(tv)) &&
      !(await hasScript(host)) &&
      !before.shown,
    { asked: lib.asked.length },
  )
  check(
    'only the host has the switch',
    (await guest.$$('[data-act="vl-song-mode"]')).length === 0,
  )

  await mode(host, 'side')
  await tv.evaluate(() => window.__yt.seek(9))
  check(
    'the words come up, with a script of their own',
    (await currentIs(tv, lineOf(0, 'First'))) && (await hasScript(tv)),
  )
  const params = lib.asked.map(({ who, url }) => [who, url.search])
  const said = decodeURIComponent(
    lib.asked.map(({ url }) => url.href).join(' '),
  ).toLowerCase()
  check(
    'only the title and its channel are asked for, by the TV and the host',
    lib.asked.length > 0 &&
      lib.asked.every(
        ({ who, url }) =>
          who !== 'guest' &&
          url.pathname === '/api/search' &&
          [...url.searchParams.keys()].join() === 'q',
      ) &&
      !['wilhelmina', 'featherstonehaugh', 'ana', code.toLowerCase()].some(
        (word) => new RegExp(`\\b${word}\\b`).test(said),
      ),
    params,
  )

  // The clock.
  await tv.evaluate(() => window.__yt.seek(20.5))
  check('a jump ahead', await currentIs(tv, lineOf(3, 'First'), 1500))
  await tv.evaluate(() => window.__yt.seek(12.5))
  check('a jump back', await currentIs(tv, lineOf(1, 'First'), 1500))
  await tv.evaluate(() => window.__yt.rate(2))
  await pause(2300)
  const fast = await look(tv)
  check('twice as fast', fast.current === lineOf(2, 'First'), fast.current)
  await tv.evaluate(() => {
    window.__yt.rate(1)
    window.__yt.seek(16.5)
    window.__press('pause')
  })
  await pause(4500)
  const still = await look(tv)
  check('a pause holds the line', still.current === lineOf(2, 'First'), {
    current: still.current,
    head: still.head,
  })
  await tv.evaluate(() => {
    window.__press('play')
    window.__yt.buffer(true)
  })
  await pause(4500)
  const buffering = await look(tv)
  check(
    'and so does buffering',
    buffering.current === lineOf(2, 'First'),
    buffering.current,
  )
  await tv.evaluate(() => {
    window.__yt.buffer(false)
    window.__yt.seek(24.5)
  })
  await currentIs(tv, lineOf(4, 'First'), 1500)
  await tv.evaluate(() => window.__yt.ad(true))
  await pause(4500)
  const ad = await look(tv)
  check('an ad holds the line', ad.current === lineOf(4, 'First'), {
    current: ad.current,
    head: ad.head,
  })
  await tv.evaluate(() => window.__yt.ad(false))

  // The host taps the line being sung: this video starts 21 seconds late.
  await host.click('#vl-fold-timing > summary')
  await tv.evaluate(() => window.__yt.seek(33))
  await host.click('[data-act="vl-align"][data-line="1"]')
  check(
    'a tap on the line being sung puts it there',
    await currentIs(tv, lineOf(1, 'First'), 3000),
    (await look(tv)).current,
  )
  check(
    'and the phone says by how much',
    await holds(host, () =>
      /^\+(20|21)\.\d s$/.test(
        document.getElementById('vl-timing-val').textContent.trim(),
      ),
    ),
    await host.textContent('#vl-timing-val'),
  )
  await tv.evaluate(() => window.__yt.seek(33.2))
  const timing = async () =>
    parseFloat(await host.textContent('#vl-timing-val')) || 0
  const from = await timing()
  // Three taps before the room has answered the first.
  const later = (times) =>
    host.evaluate((n) => {
      const button = document.querySelector(
        '[data-act="vl-shift"][data-delta="500"]',
      )
      for (let tap = 0; tap < n; tap += 1) button.click()
    }, times)
  await later(3)
  const moved = await currentIs(tv, lineOf(0, 'First'), 3000)
  await pause(700)
  check(
    'three quick taps on Later move it by a second and a half',
    moved && Math.abs((await timing()) - from - 1.5) < 0.01,
    [from, await timing(), (await look(tv)).current],
  )
  // The version that is marked already: nothing changes.
  await host.click('#vl-fold-other > summary')
  await host.click('[data-act="vl-pick"][aria-pressed="true"]')
  await pause(700)
  check(
    'a tap on the version that is on keeps its timing',
    Math.abs((await timing()) - from - 1.5) < 0.01,
    await timing(),
  )
  // A line, and Later at once: whichever arrives first, the line's timing stays.
  await host.click('#vl-fold-timing > summary')
  await tv.evaluate(() => window.__yt.seek(43))
  await host.evaluate(() => {
    document.querySelector('[data-act="vl-align"][data-line="1"]').click()
    document.querySelector('[data-act="vl-shift"][data-delta="500"]').click()
  })
  await pause(1500)
  const both = await timing()
  check(
    'a tap on a line and Later right after it: the line’s timing isn’t lost',
    both > 30 && both < 32,
    both,
  )
  await host.click('[data-act="vl-reset"]')

  // Every layout, at the longest line.
  const sizes = {}
  for (const wide of [false, true]) {
    check(wide ? 'full screen' : 'the queue is open', await setWide(tv, wide))
    for (const place of ['side', 'below']) {
      await mode(host, place)
      await tv.evaluate(() => window.__yt.seek(28.3))
      const isLong = await currentIs(tv, lineOf(5, 'First'), 2000)
      await pause(600)
      const now = await look(tv)
      const name = `${place}-${wide ? 'full' : 'queue'}`
      const isBeside = now.panel.left >= now.player.right - 0.01
      check(
        `${name}: the longest line, where it was asked for if there’s room`,
        isLong && isBeside === (place === 'side' && wide),
      )
      sizes[name] = Math.round(now.player.width)
      judge(
        `${place}, ${wide ? 'full screen' : 'beside the queue'}: nothing over the player, everything to read`,
        now,
        32,
      )
      await shot(tv, `tv-${name}`)
    }
  }
  await shot(host, 'phone')

  // For every song, and the next one.
  await mode(host, 'side')
  await host.click('[data-act="vl-party-mode"]')
  check(
    'Keep for every song goes once it is kept',
    await holds(
      host,
      () => document.querySelector('[data-act="vl-party-mode"]') === null,
    ),
  )
  await mode(host, 'below')
  await host.waitForSelector('[data-act="vl-party-mode"]')
  const asked = lib.asked.length
  lib.answer = () => [timed(2, 'Second')]
  await toVideo(tv, SECOND)
  await tv.evaluate(() => window.__yt.seek(9))
  const second = await currentIs(tv, lineOf(0, 'Second'), 6000)
  const next = await look(tv)
  check(
    'the next video has its own words, in the party’s layout',
    second &&
      lib.asked.length > asked &&
      next.panel.left >= next.player.right - 0.01,
    { current: next.current, sizes },
  )

  const on = lib.asked.length
  await mode(host, 'off')
  await pause(300)
  await mode(host, 'side')
  const again = await currentIs(tv, lineOf(0, 'Second'), 3000)
  await pause(1200)
  check(
    'off and on again needs no second question',
    again && lib.asked.length === on,
    { again, asked: lib.asked.length - on },
  )
  await mode(host, 'off')
  const gone = await holds(
    tv,
    () => document.getElementById('video-lyrics').hidden,
  )
  await pause(1500)
  const after = await look(tv)
  check(
    'off takes the words away and gives the video its room back',
    gone &&
      lib.asked.length === on &&
      after.player.width > next.player.width + 10,
    { before: next.player.width, after: after.player.width },
  )
}

/** Words without times: every one of them comes, whole and big enough. */
async function withoutTimes() {
  const lib = library(() => [plain])
  const { tv, host } = await party(lib)
  await setWide(tv, false)
  for (const place of ['side', 'below']) {
    await mode(host, place)
    await holds(tv, () => document.querySelector('.vl-plain-line') !== null)
    const seen = new Set()
    let worst = null
    for (let at = 0; at < 200; at += 5) {
      await tv.evaluate((to) => window.__yt.seek(to), at)
      await pause(130)
      const now = await look(tv)
      for (const { text } of now.lines) seen.add(text)
      const bad = now.lines.some(({ whole }) => !whole)
      if (worst === null || (bad && worst.lines.every(({ whole }) => whole)))
        worst = now
    }
    judge(`without times, ${place}: whole lines, big enough`, worst, 40)
    const missing = PLAIN_LINES.filter((line) => !seen.has(line))
    check(
      `without times, ${place}: every line has its turn, and none is lit`,
      missing.length === 0 && worst.current === '',
      { missing: missing.length, of: PLAIN_LINES.length },
    )
    await shot(tv, `tv-plain-${place}`)
  }
}

/** LRCLIB that is down, talks nonsense, has nothing, or is late. */
async function withoutAnswers() {
  const lib = library(() => 'down')
  const { tv, host } = await party(lib)
  const full = (await look(tv)).player.width
  await mode(host, 'side')
  const says = (pattern) =>
    holds(
      host,
      (source) =>
        new RegExp(source).test(
          document.getElementById('now-video-lyrics').innerText,
        ),
      pattern,
      8000,
    )
  check('the host hears that LRCLIB doesn’t answer', await says('answer'))
  const down = await look(tv)
  check(
    'the video plays on at its full size meanwhile',
    !down.shown && Math.abs(down.player.width - full) < 1,
  )
  const from = lib.asked.filter(({ who }) => who === 'tv').length
  lib.answer = () => [timed(3, 'Third')]
  await tv.evaluate(() => window.__yt.seek(9))
  const came = await holds(
    tv,
    () => document.querySelector('.vl-current') !== null,
    null,
    9000,
  )
  check('the TV asks again by itself, and the words come', came, {
    before: from,
    now: lib.asked.filter(({ who }) => who === 'tv').length,
  })
}

/** Nonsense from LRCLIB, then nothing at all. */
async function withNonsense() {
  const lib = library(() => NONSENSE)
  const { tv, host } = await party(lib)
  const full = (await look(tv)).player.width
  await mode(host, 'below')
  await pause(2500)
  const now = await look(tv)
  const text = await host.innerText('#now-video-lyrics')
  check(
    'nonsense from LRCLIB leaves the video as it was, and the host hears it',
    !now.shown &&
      Math.abs(now.player.width - full) < 1 &&
      /No lyrics found/.test(text),
    text.replace(/\s+/g, ' ').slice(0, 160),
  )
  // The host searches: what was typed goes out, and nothing else.
  lib.answer = () => [timed(4, 'Fourth')]
  const asked = lib.asked.length
  await host.fill('#vl-query', 'made up words')
  await host.click('[data-act="vl-search"]')
  await host.waitForSelector('[data-act="vl-pick"]')
  await host.click('[data-act="vl-pick"]')
  await tv.evaluate(() => window.__yt.seek(9))
  check(
    'a pick from the host’s own search comes up on the TV',
    await currentIs(tv, lineOf(0, 'Fourth'), 8000),
    lib.asked.slice(asked).map(({ who, url }) => [who, url.href.slice(19)]),
  )
}

/** The first video's answer comes when the second is already playing, and the
 * third can't be played here at all. */
async function late() {
  let let1 = () => {}
  const held = new Promise((resolve) => {
    let1 = resolve
  })
  let first = true
  const lib = library(async () => {
    if (!first) return [timed(6, 'Second')]
    await held
    return [timed(5, 'Late')]
  })
  const { tv, host } = await party(lib)
  await host.click('[data-act="vl-song-mode"][data-mode="side"]')
  await host.waitForSelector('[data-act="vl-party-mode"]')
  await host.click('[data-act="vl-party-mode"]')
  await pause(800)
  first = false
  await toVideo(tv, SECOND)
  await tv.evaluate(() => window.__yt.seek(9))
  const own = await currentIs(tv, lineOf(0, 'Second'), 6000)
  let1()
  await pause(1500)
  const now = await look(tv)
  check(
    'an answer that comes too late changes nothing',
    own && now.current.startsWith('Second'),
    now.current,
  )
  await tv.evaluate(() => {
    window.__refuse = 150
  })
  await addVideo(host, FIRST)
  await tv.evaluate(() => window.__end())
  await pause(1500)
  for (let n = 0; n < 4; n += 1) {
    await tv.keyboard.press('Enter')
    await pause(800)
  }
  const refused = await look(tv)
  const says = await tv.evaluate(() => document.body.innerText)
  check(
    'no words beside a video that can’t be played here',
    !refused.shown && /wouldn.t play it here/.test(says),
    says.replace(/\s+/g, ' ').slice(0, 200),
  )
}

/** The TV and the phone don't have the same, or none is sure. */
async function versions() {
  const twins = () =>
    ['One Band', 'Two Band', 'Third Band'].map((artistName, n) => ({
      ...timed(20 + n, `Twin${n}`),
      artistName,
      trackName: 'Another song',
    }))
  const lib = library((who, url) => {
    if (url.pathname.startsWith('/api/get/')) return [timed(7, 'Seventh')]
    return who === 'tv' ? 'down' : [timed(7, 'Seventh')]
  })
  const { tv, host } = await party(lib)
  await mode(host, 'side')
  await host.waitForSelector('#vl-fold-timing:not([hidden])')
  await host.click('#vl-fold-timing > summary')
  await tv.evaluate(() => window.__yt.seek(9))
  const none = !(await look(tv)).shown
  await host.click('[data-act="vl-align"][data-line="0"]')
  check(
    'a tap on a line brings the phone’s version to a TV that found none',
    none && (await currentIs(tv, lineOf(0, 'Seventh'), 6000)),
    lib.asked.map(({ who, url }) => [who, url.pathname]),
  )
  await tv.evaluate(() => window.__yt.seek(40))
  await host.click('[data-act="vl-align"][data-line="1"]')
  check(
    'and the next tap sets its timing',
    await currentIs(tv, lineOf(1, 'Seventh'), 3000),
    await host.textContent('#vl-timing-val'),
  )
  await pause(700)
  const timing = await host.textContent('#vl-timing-val')

  // The host's own search fails: Try again repeats it and leaves the TV alone.
  lib.answer = () => 'down'
  await host.click('#vl-fold-other > summary')
  await host.fill('#vl-query', 'made up words')
  await host.click('[data-act="vl-search"]')
  await host.waitForSelector('[data-act="vl-retry"]')
  lib.answer = () => twins()
  const asked = lib.asked.length
  await host.click('[data-act="vl-retry"]')
  await holds(
    host,
    () => document.querySelector('[data-act="vl-retry"]') === null,
  )
  await pause(700)
  const questions = lib.asked
    .slice(asked)
    .map(({ who, url }) => [who, url.searchParams.get('q')])
  check(
    'Try again repeats the host’s own search and leaves the TV’s words alone',
    questions.length > 0 &&
      questions.every(
        ([who, q]) => who === 'host' && /made up words/i.test(q ?? ''),
      ) &&
      (await look(tv)).current === lineOf(1, 'Seventh') &&
      (await host.textContent('#vl-timing-val')) === timing,
    {
      questions,
      tv: (await look(tv)).current,
      timing: [timing, await host.textContent('#vl-timing-val')],
    },
  )

  // Several songs of that name.
  await toVideo(tv, SECOND)
  await mode(host, 'side')
  const which = await holds(host, () =>
    /Which song is it/.test(
      document.getElementById('now-video-lyrics').innerText,
    ),
  )
  check(
    'songs that aren’t sure: the phone asks which, with the list open',
    which && (await host.isVisible('[data-act="vl-pick"]')),
    (await host.innerText('#now-video-lyrics')).replace(/\s+/g, ' '),
  )
}

/** The queue is counted for the room it has, with the words there or not. */
async function longQueue() {
  const lib = library((who, url) =>
    url.pathname.startsWith('/api/get/') ? 'down' : [timed(8, 'Eighth')],
  )
  // A browser with its bars: low enough for words beside video and queue.
  const at = await party(lib, Math.round(height * 0.87))
  const { tv, host, guest } = at
  const { page: third } = await joinPhone(browser, at.code, 'Ivo', { fails })
  // Three may wait for each of them.
  for (const [n, id] of MORE.entries())
    await addVideo([guest, third, host][n % 3], id)
  const queue = () =>
    tv.evaluate(() => {
      const box = document.getElementById('next')
      const rows = [...box.querySelectorAll('li')]
      const more = box.querySelector('.more')
      const { bottom } = rows[rows.length - 1].getBoundingClientRect()
      return {
        rows: rows.length - (more === null ? 0 : 1),
        more: more === null ? 0 : Number(more.textContent.replace(/\D/g, '')),
        spill: Math.round(bottom - box.getBoundingClientRect().bottom),
      }
    })
  const seen = []
  const see = async (when) => {
    // Long enough for the TV to draw itself once more.
    await pause(500)
    await tv.mouse.move(400 + seen.length, 300)
    await pause(700)
    seen.push([when, await queue()])
  }
  await setWide(tv, false)
  await see('off')
  await mode(host, 'side')
  await tv.evaluate(() => window.__yt.seek(9))
  await currentIs(tv, lineOf(0, 'Eighth'))
  await see('beside')
  await setWide(tv, true)
  await setWide(tv, false)
  await see('back from full screen')
  await mode(host, 'below')
  await see('below')
  await mode(host, 'off')
  await see('off again')
  check(
    'the queue shows whole rows and counts the rest, with words and without',
    seen.every(
      ([, { rows, more, spill }]) =>
        spill <= 1 && rows >= 4 && rows + more === MORE.length + 1,
    ),
    seen,
  )
}

/** A TV that couldn't load the host's version asks again when it's needed. */
async function gaveUp() {
  let isDown = true
  const lib = library((who, url) => {
    if (who === 'tv')
      return isDown || !url.pathname.startsWith('/api/get/')
        ? 'down'
        : [timed(9, 'Ninth')]
    return [timed(9, 'Ninth')]
  })
  const { tv, host } = await party(lib)
  await mode(host, 'side')
  await host.click('#vl-fold-other > summary')
  await host.click('[data-act="vl-pick"]')
  const tries = () =>
    lib.asked.filter(
      ({ who, url }) => who === 'tv' && url.pathname.startsWith('/api/get/'),
    ).length
  for (let n = 0; n < 60 && tries() < 3; n += 1) await pause(500)
  await pause(1000)
  const gave = tries()
  isDown = false
  await tv.evaluate(() => window.__yt.seek(9))
  await host.click('#vl-fold-timing > summary')
  await host.click('[data-act="vl-align"][data-line="0"]')
  check(
    'a tap on a line wakes a TV that had given up on the version',
    gave === 3 && (await currentIs(tv, lineOf(0, 'Ninth'), 5000)),
    { gave, now: tries() },
  )
}

try {
  const parts = {
    gaveUp,
    longQueue,
    withWords,
    withoutTimes,
    withoutAnswers,
    withNonsense,
    late,
    versions,
  }
  const only = process.env.ONLY
  await Promise.all(
    Object.entries(parts)
      .filter(([name]) => only === undefined || only.split(',').includes(name))
      .map(([name, part]) =>
        part().catch((error) =>
          check(`${name} ran to its end`, false, error.message.slice(0, 300)),
        ),
      ),
  )
} finally {
  await Promise.all([browser.close(), tvBrowser.close()])
}
done()
