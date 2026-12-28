// Party layout and mic sign check: a TV, a host's phone and a singer's phone.
// The host picks how the TV shows our songs, for this song or for every one,
// and nobody else can. The sign by the pitch says what the singer's microphone
// does: off, connecting, listening, and lost only when it broke, never after a
// tap on Stop. Then a phone page from before the sign, which says less.
//
// Start the party server first (pnpm dev:party), then:
//   node workers/party-worker/scripts/layout-check.mjs [out-dir] [width] [height]
// OLD_PARTY=<folder>: the public/party of an earlier version, built. A party is
// then held with the TV page from there, and one with the phones' pages, as when
// a page is still open from before a deploy.
// TV_BROWSER=<program>: the TV page runs in that one, a Chromium as old as a TV's.
// Prints one line per check and ends with ALL OK or FAILED; exits 1 on a failure.

import { existsSync } from 'node:fs'
import { join as pathOf } from 'node:path'
import { joinPhone, launch, micOn, openTv, results, standInMic, tone, waitScreen, } from './check-kit.mjs'

const [OUT, WIDTH = '1920', HEIGHT = '1080'] = process.argv.slice(2)
const OLD = process.env.OLD_PARTY
const { check, done, fails } = results(`layouts ${WIDTH}x${HEIGHT}`)
const LAYOUTS = ['both', 'big-lyrics', 'big-pitch']
const SIGNS = ['Mic off', 'Connecting', 'Listening', 'Mic lost']

/** In the TV's page: what was last written on its stage, where and how large. */
function watchStage() {
  /** When a text was last written, and each place it was written at. */
  window.wrote = {}
  window.written = {}
  const write = CanvasRenderingContext2D.prototype.fillText
  CanvasRenderingContext2D.prototype.fillText = function (text, x, y) {
    if (this.canvas.id === 'song-stage') {
      const { width } = this.measureText(text)
      const left = { left: x, right: x - width, center: x - width / 2 }
      window.wrote[text] = performance.now()
      window.written[`${text}\n${Math.round(x)} ${Math.round(y)}`] = {
        text,
        at: performance.now(),
        left: left[this.textAlign] ?? x,
        width,
        y,
        px: Number.parseFloat(/([\d.]+)px/.exec(this.font)?.[1] ?? '0'),
        wide: this.canvas.width,
        high: this.canvas.height,
      }
    }
    return write.apply(this, arguments)
  }
}

/** A phone page from before the sign: no `canMic`, two numbers, no `bye`. */
function speakLikeBefore() {
  window.older = { hello: 0, words: 0 }
  const send = WebSocket.prototype.send
  WebSocket.prototype.send = function (frame) {
    const text = String(frame)
    if (!text.includes('canMic')) return send.call(this, frame)
    const { canMic: _, ...rest } = JSON.parse(text)
    window.older.hello += 1
    return send.call(this, JSON.stringify(rest))
  }
  const say = RTCDataChannel.prototype.send
  RTCDataChannel.prototype.send = function (word) {
    if (word === 'bye') return
    window.older.words += 1
    say.call(this, JSON.stringify(JSON.parse(word).slice(0, 2)))
  }
}

/** Counts a phone's offers. While `window.hole` is set, nothing it says to the
 * TV arrives, as on a Wi-Fi that drops out for some seconds. */
function watchPhone() {
  window.offers = 0
  const send = WebSocket.prototype.send
  WebSocket.prototype.send = function (frame) {
    if (String(frame).includes('"t":"voice"')) window.offers += 1
    return send.call(this, frame)
  }
  const say = RTCDataChannel.prototype.send
  RTCDataChannel.prototype.send = function (word) {
    if (window.hole !== true) say.call(this, word)
  }
}

// A page the check itself hands over counts as one from the web, which Chromium
// keeps away from this computer's own server.
if (
  OLD !== undefined &&
  !['tv.html', 'index.html', 'build/tv.js', 'build/guest.js'].every((name) =>
    existsSync(pathOf(OLD, name)),
  )
)
  throw new Error(`no built party in ${OLD}`)

const ARGS = ['--disable-features=LocalNetworkAccessChecks']
const browser = await launch(undefined, ARGS)
const { TV_BROWSER } = process.env
const tvBrowser =
  TV_BROWSER === undefined ? browser : await launch(undefined, ARGS, TV_BROWSER)

/** Everything the party serves this browser comes from the earlier version. */
async function oldPages(context) {
  await context.route('**/*', (route) => {
    const { pathname } = new URL(route.request().url())
    const name =
      pathname === '/tv'
        ? 'tv.html'
        : pathname.startsWith('/P/')
          ? 'index.html'
          : pathname.replace(/^\/party\//, '')
    const path = pathOf(OLD, name)
    return existsSync(path) && name !== ''
      ? route.fulfill({ path })
      : route.fallback()
  })
}

async function party({ label, prepareSinger, shots = false, old = '' }) {
  const {
    page: tv,
    context,
    session,
  } = await openTv(tvBrowser, {
    width: Number(WIDTH),
    height: Number(HEIGHT),
    fails,
    prepare: watchStage,
    old: old === 'tv' ? oldPages : undefined,
  })
  const sound = tone(60)
  await context.route('**/instrumental.m4a', (route) => {
    const range = /bytes=(\d+)-(\d*)/.exec(
      route.request().headers().range ?? '',
    )
    const from = Number(range?.[1] ?? 0)
    const to = Number(range?.[2] || sound.length - 1)
    return route.fulfill({
      status: 206,
      headers: {
        'Content-Type': 'audio/wav',
        'Accept-Ranges': 'bytes',
        'Content-Range': `bytes ${from}-${to}/${sound.length}`,
      },
      body: sound.subarray(from, to + 1),
    })
  })
  const shot = (page, name) =>
    OUT && shots
      ? page.screenshot({ path: `${OUT}/${label}-${name}.png` })
      : undefined
  const { page: host } = await joinPhone(browser, session.code, 'Ana', {
    fails,
    old: old === 'phones' ? oldPages : undefined,
  })
  const guest = await joinPhone(browser, session.code, 'Ben', {
    fails,
    old: old === 'phones' ? oldPages : undefined,
    prepare: `(${standInMic})();(${watchPhone})();${
      prepareSinger === undefined ? '' : `(${prepareSinger})()`
    }`,
  })
  const ben = guest.page
  const add = async (phone, song) => {
    await phone.click('#tab-ours')
    await phone.click(`[data-song="${song}"]`)
    await phone.waitForFunction(() =>
      /^Added/.test(document.getElementById('add-status').textContent),
    )
  }
  const start = async () => {
    await waitScreen(tv, 'intro')
    await tv.waitForTimeout(800)
    await tv.keyboard.press('Enter')
    await waitScreen(tv, 'playing')
    await tv.waitForFunction(
      () => document.getElementById('song-audio').currentTime > 0.1,
      null,
      { timeout: 8000 },
    )
  }
  const skip = async () => {
    await tv.keyboard.press('ArrowRight')
    await tv.waitForTimeout(400)
    await tv.keyboard.press('ArrowRight')
  }
  /** Which of `texts` the stage has written within the last quarter second. */
  const onStage = (texts) =>
    tv.evaluate(
      (all) =>
        all.filter(
          (text) => performance.now() - (window.wrote[text] ?? -1e9) < 250,
        ),
      texts,
    )
  const sign = async () => (await onStage(SIGNS)).join() || null
  const signIs = (text, timeout = 8000) =>
    tv
      .waitForFunction(
        ({ text, signs }) =>
          signs
            .filter(
              (one) => performance.now() - (window.wrote[one] ?? -1e9) < 250,
            )
            .join() === text,
        { text, signs: SIGNS },
        { timeout },
      )
      .then(
        () => true,
        () => false,
      )
  const pressed = (phone) =>
    phone.evaluate(
      () =>
        document.querySelector('[data-act="song-layout"][aria-pressed="true"]')
          ?.dataset.layout ?? null,
    )
  const pressedIs = (phone, layout) =>
    phone
      .waitForFunction(
        (one) =>
          document.querySelector(
            '[data-act="song-layout"][aria-pressed="true"]',
          )?.dataset.layout === one,
        layout,
        { timeout: 4000 },
      )
      .then(
        () => true,
        () => false,
      )
  /** The largest line of lyrics on the stage, in pixels of its canvas. */
  const lyricPx = () =>
    tv.evaluate(() => {
      const now = performance.now()
      const lines = Object.values(window.written).filter(
        (one) =>
          now - one.at < 250 &&
          one.y > one.high * 0.3 &&
          !/^\d+%$|^[A-G]\d$/.test(one.text),
      )
      return Math.max(0, ...lines.map((one) => one.px / one.high))
    })
  const end = () =>
    Promise.all([
      context.close(),
      host.context().close(),
      guest.context.close(),
    ])
  return {
    tv,
    host,
    ben,
    guest,
    add,
    start,
    skip,
    onStage,
    sign,
    signIs,
    pressed,
    pressedIs,
    lyricPx,
    shot,
    end,
    session,
  }
}

const jump = (tv, to) =>
  tv.evaluate((time) => {
    document.getElementById('song-audio').currentTime = time
  }, to)

async function newWithNew() {
  const p = await party({ label: `${WIDTH}`, shots: true })
  const { tv, host, ben } = p
  check(
    'with nobody on stage the host’s card says nothing about the TV',
    (await host.locator('#now [data-layout]').count()) === 0,
  )
  await p.add(ben, 'josephine')
  await p.add(host, 'nothing-in-the-dark')
  await tv.keyboard.press('Enter')
  await p.start()
  await host.waitForSelector('[data-act="song-layout"]')
  await ben.waitForSelector('[data-act="mic"]')
  check(
    'the host has the switch, the guest who sings doesn’t',
    (await host.locator('[data-act="song-layout"]').count()) === 3 &&
      (await ben.locator('[data-layout]').count()) === 0,
  )
  check('it stands on Both', (await p.pressed(host)) === 'both')
  check('the singer could sing: the sign says off', await p.signIs('Mic off'))

  // Each layout, with the queue beside it and without.
  await jump(tv, 20)
  await tv.waitForTimeout(700)
  const sizes = {}
  for (const wide of [true, false]) {
    if (!wide) await tv.keyboard.press('ArrowUp')
    const isWide = await tv
      .waitForFunction(
        (want) => document.body.className.includes('is-wide') === want,
        wide,
        { timeout: 4000 },
      )
      .then(
        () => true,
        () => false,
      )
    check(wide ? 'the stage fills the screen' : 'the queue is open', isWide)
    for (const layout of LAYOUTS) {
      await host.click(`[data-act="song-layout"][data-layout="${layout}"]`)
      const took = await p.pressedIs(host, layout)
      await tv.waitForTimeout(500)
      sizes[`${layout} ${wide ? 'full' : 'queue'}`] = await p.lyricPx()
      const boxes = await tv.evaluate(() => {
        const now = performance.now()
        const all = Object.values(window.written).filter(
          (one) => now - one.at < 250,
        )
        const out = []
        for (const one of all) {
          if (
            one.left < 0 ||
            one.left + one.width > one.wide ||
            one.y - one.px / 2 < 0 ||
            one.y + one.px / 2 > one.high
          )
            out.push(one.text)
        }
        const scale =
          document.getElementById('song-stage').clientHeight /
          (all[0].high ?? 1)
        const least =
          Math.min(...all.map((one) => one.px * scale)) /
          (window.innerHeight / 1080)
        const small = all
          .filter(
            (one) => (one.px * scale) / (window.innerHeight / 1080) < 31.5,
          )
          .map((one) => one.text)
        return {
          out,
          least: Math.round(least * 10) / 10,
          small,
          count: all.length,
        }
      })
      check(
        `${layout}, ${wide ? 'full screen' : 'beside the queue'}: all its writing on the stage, none under 32 of 1080`,
        took &&
          boxes.count > 2 &&
          boxes.out.length === 0 &&
          boxes.least >= 31.5,
        boxes,
      )
      await p.shot(tv, `tv-${layout}-${wide ? 'full' : 'queue'}`)
    }
  }
  check(
    'Big lyrics writes them larger than Both, Big pitch smaller',
    ['full', 'queue'].every(
      (where) =>
        sizes[`big-lyrics ${where}`] > sizes[`both ${where}`] &&
        sizes[`both ${where}`] > sizes[`big-pitch ${where}`] &&
        sizes[`big-pitch ${where}`] > 0,
    ),
    sizes,
  )
  const code = await tv.evaluate(() => {
    const one = document.getElementById('code-side')
    const range = document.createRange()
    range.selectNodeContents(one)
    const text = range.getBoundingClientRect()
    const card = one.closest('.side-join').getBoundingClientRect()
    return {
      text: one.textContent,
      width: Math.round(text.width),
      inside:
        text.left >= card.left &&
        text.right <= card.right &&
        text.bottom <= card.bottom,
      visible:
        card.bottom <= window.innerHeight && card.right <= window.innerWidth,
      right: Math.round(card.right - text.right),
    }
  })
  check(
    'beside the queue the whole join code is there',
    code.width > 0 && code.inside && code.visible,
    code,
  )
  await tv.keyboard.press('ArrowUp')

  // This song only, and for every song.
  await host.click('[data-act="song-layout"][data-layout="both"]')
  await p.pressedIs(host, 'both')
  await host
    .waitForFunction(
      () => document.querySelector('[data-act="party-layout"]') === null,
      null,
      { timeout: 4000 },
    )
    .catch(() => undefined)
  const place = () =>
    host.evaluate(() =>
      [
        ...document.querySelectorAll(
          '#now-main button:not([data-act="party-layout"])',
        ),
      ]
        .map((one) =>
          Math.round(
            one.getBoundingClientRect().top -
              document.getElementById('now').getBoundingClientRect().top,
          ),
        )
        .join(),
    )
  const before = await place()
  const extraBefore = await host.locator('[data-act="party-layout"]').count()
  await host.click('[data-act="song-layout"][data-layout="big-pitch"]')
  await p.pressedIs(host, 'big-pitch')
  const keep = await host
    .waitForSelector('[data-act="party-layout"]', { timeout: 4000 })
    .then(
      (one) => one.boundingBox(),
      () => null,
    )
  check(
    'a song of its own says so and can be kept, and no button moves for it',
    extraBefore === 0 &&
      keep !== null &&
      keep.height >= 44 &&
      before === (await place()) &&
      /This song only/.test(await host.textContent('#now')),
    { extraBefore, keep, before, after: await place() },
  )
  await p.shot(host, 'phone-this-song')
  await p.skip()
  await p.start()
  check(
    'the next song goes back to the party’s',
    await p.pressedIs(host, 'both'),
  )
  await host.click('[data-act="song-layout"][data-layout="big-lyrics"]')
  await p.pressedIs(host, 'big-lyrics')
  await host.click('[data-act="party-layout"]')
  check(
    'kept for every song, it no longer counts as this song’s',
    (await host
      .waitForFunction(
        () => document.querySelector('[data-act="party-layout"]') === null,
        null,
        { timeout: 4000 },
      )
      .then(
        () => true,
        () => false,
      )) && (await p.pressed(host)) === 'big-lyrics',
  )
  await p.end()
}

/** The microphone: on, held up, stopped, on again, gone, back. */
async function microphone({ label, prepareSinger, isOld = false, shots }) {
  const p = await party({ label, prepareSinger, shots })
  const { tv, ben } = p
  await p.add(ben, 'josephine')
  await tv.keyboard.press('Enter')
  await p.start()
  await ben.waitForSelector('[data-act="mic"]')
  check(`${label}: off before the first tap`, await p.signIs('Mic off'))
  await ben.click('[data-act="mic"]')
  await micOn(ben)
  check(`${label}: listening`, await p.signIs('Listening'))
  await p.shot(tv, 'tv-listening')
  let seen = []
  const watch = setInterval(async () => {
    const now = await p.sign().catch(() => null)
    if (seen[seen.length - 1] !== now) seen.push(now)
  }, 60)
  await ben.click('[data-act="mic"]')
  const off = await p.signIs('Mic off')
  await tv.waitForTimeout(1500)
  check(
    `${label}: a tap on Stop is off, and never lost`,
    off && !seen.includes('Mic lost'),
    seen,
  )
  await ben.click('[data-act="mic"]')
  await micOn(ben)
  check(`${label}: and on again`, await p.signIs('Listening'))
  if (isOld)
    check(
      `${label}: they were an old phone’s`,
      await ben.evaluate(
        () => window.older.hello > 0 && window.older.words > 0,
      ),
      await ben.evaluate(() => window.older),
    )
  else {
    const offers = await ben.evaluate(() => window.offers)
    await ben.evaluate(() => {
      window.hole = true
    })
    const lost = await p.signIs('Mic lost')
    await p.shot(tv, 'tv-lost')
    seen = []
    await tv.waitForTimeout(6000)
    const during = [...seen]
    const after = await ben.evaluate(() => {
      window.hole = false
      return window.offers
    })
    const back = await p.signIs('Listening', 1500)
    check(
      `${label}: a hole in the Wi-Fi is lost, stays so, and is over with the next word`,
      lost &&
        during.every((one) => one === 'Mic lost' || one === null) &&
        during.includes('Mic lost') &&
        back &&
        offers > 0 &&
        after === offers,
      { lost, during, back, offers, after },
    )
  }
  seen = []
  await ben.close({ runBeforeUnload: false })
  await tv.waitForTimeout(6000)
  const gone = await p.sign()
  const isDrawn = (await p.lyricPx()) > 0
  clearInterval(watch)
  check(
    `${label}: a phone that is gone: no sign still says listening`,
    isDrawn && gone !== 'Listening' && gone !== 'Connecting',
    { gone, seen, isDrawn },
  )
  const again = await p.guest.context.newPage()
  await again.goto(`${new URL(tv.url()).origin}/P/${p.session.code}`)
  await again.waitForSelector('[data-act="mic"]', { timeout: 10000 })
  await again.click('[data-act="mic"]')
  await micOn(again)
  check(`${label}: back again, it listens`, await p.signIs('Listening'))
  await p.end()
}

/** Pages of two versions in one party: songs arrive, play and are sung. */
async function mixed(old) {
  const label = old === 'tv' ? 'an old TV page' : 'old phone pages'
  const p = await party({ label, old })
  const { tv, host, ben } = p
  await p.add(ben, 'josephine')
  await p.add(host, 'nothing-in-the-dark')
  await tv.keyboard.press('Enter')
  await p.start()
  await ben.click('[data-act="mic"]')
  await micOn(ben)
  if (old === 'tv') {
    await jump(tv, 20)
    await tv.waitForTimeout(600)
    const before = await p.lyricPx()
    await host.click('[data-act="song-layout"][data-layout="big-lyrics"]')
    const took = await p.pressedIs(host, 'big-lyrics')
    await tv.waitForTimeout(600)
    const later = await p.lyricPx()
    check(
      `${label}: a layout it doesn’t know changes nothing there`,
      took && before > 0 && later === before,
      { took, before, later },
    )
  } else {
    check(`${label}: the sign listens`, await p.signIs('Listening'))
    await ben.click('[data-act="mic"]')
    check(`${label}: a tap on Stop is off, not lost`, await p.signIs('Mic off'))
  }
  await p.skip()
  await p.start()
  check(`${label}: the next song plays`, true)
  await p.end()
}

try {
  const jobs = [
    newWithNew(),
    microphone({ label: 'mic', shots: true }),
    microphone({
      label: 'old phone’s words',
      prepareSinger: speakLikeBefore,
      isOld: true,
      shots: false,
    }),
    ...(OLD === undefined ? [] : [mixed('tv'), mixed('phones')]),
  ]
  for (const one of await Promise.allSettled(jobs))
    if (one.status === 'rejected')
      check('ran to its end', false, String(one.reason).slice(0, 400))
} finally {
  await Promise.all([browser.close(), tvBrowser.close()])
}
done()
