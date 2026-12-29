// Party TV pills check: drives the TV page headless with three guests and
// checks the lobby (one code, who is in, the host code on ↓), the pill row
// (pause, skip twice, full screen and Back), the remote keys, and the layout:
// the player clears the pills, which sit right under it inside the 5% safe
// area, the queue shows whole rows, no type is too small for a sofa, and full
// screen leaves nothing but the picture until the next press.
//
// Start the party server first (pnpm dev:party), then:
//   node workers/party-worker/scripts/tv-pills-check.mjs <out-dir> [width] [height] [noshots]
// Prints one line per check and ends with ALL OK or FAILED; exits 1 on a failure.

import { createRequire } from 'node:module'
import { FAKE_YT } from './fake-youtube.mjs'
const require = createRequire(import.meta.url)
let pw
try {
  pw = require('playwright')
} catch {
  pw = require('@playwright/test')
}
const BASE = process.env.PARTY_BASE || 'http://127.0.0.1:8791'
const OUT = process.argv[2]
const W = Number(process.argv[3] || 1920),
  H = Number(process.argv[4] || 1080)
const SHOTS = process.argv[5] !== 'noshots'
const browser = await pw.chromium.launch({ headless: true })
const fails = []
const log = (label, v) => console.log(label, JSON.stringify(v))
const check = (name, ok, detail) => {
  console.log(
    ok ? 'ok  ' : 'FAIL',
    name,
    detail === undefined ? '' : JSON.stringify(detail),
  )
  if (!ok) fails.push(name)
}
// A YouTube stand-in: replaces the div with a real iframe, plays on load unless told to stall.
const IDS = [
  'dQw4w9WgXcQ',
  '9bZkp7q19f0',
  'kJQP7kiw5Fk',
  'JGwWNGJdvx8',
  'fJ9rUzIMcZQ',
  'hTWKbfoikeg',
  'YQHsXMglC9A',
  'OPf0YbXqDm0',
]
try {
  const tvCtx = await browser.newContext({ viewport: { width: W, height: H } })
  await tvCtx.route('**/iframe_api', (r) =>
    r.fulfill({ contentType: 'text/javascript', body: FAKE_YT }),
  )
  const tv = await tvCtx.newPage()
  tv.on('pageerror', (e) => fails.push('pageerror ' + e.message))
  await tv.goto(`${BASE}/tv`)
  await tv.waitForFunction(
    () => localStorage.getItem('mp-party-tv') !== null,
    null,
    { timeout: 15000 },
  )
  const s = await tv.evaluate(() =>
    JSON.parse(localStorage.getItem('mp-party-tv')),
  )
  await tv.waitForFunction(
    () => document.getElementById('top').className.includes('is-online'),
    null,
    { timeout: 10000 },
  )
  const guests = []
  for (const [n, name] of ['Marta', 'Ivo', 'Lea'].entries()) {
    const gCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
    })
    guests.push(gCtx)
    const g = await gCtx.newPage()
    await g.goto(`${BASE}/P/${s.code}`)
    await g.waitForSelector('#name-input', { state: 'visible' })
    await g.fill('#name-input', name)
    await g.press('#name-input', 'Enter')
    await g.waitForFunction(
      () => document.getElementById('conn-text').textContent === 'Connected',
      null,
      { timeout: 10000 },
    )
    for (const id of IDS.slice(n * 3, n * 3 + 3)) {
      await g.fill('#add-input', `https://youtu.be/${id}`)
      await g.click('#add-button')
      try {
        await g.waitForFunction(
          () =>
            /^Added/.test(document.getElementById('add-status').textContent),
          null,
          { timeout: 15000 },
        )
      } catch (error) {
        console.log(
          'add stuck',
          id,
          JSON.stringify(
            await g.evaluate(
              () => document.getElementById('add-status').textContent,
            ),
          ),
        )
        throw error
      }
      await g.waitForTimeout(150)
    }
  }
  const ui = () =>
    tv.evaluate(() => {
      const t = (id) => document.getElementById(id).textContent
      const vis = (id) =>
        getComputedStyle(document.getElementById(id)).display !== 'none'
      return {
        body: document.body.className,
        hint: document.getElementById('hint').className,
        text: t('hint-text'),
        ok: vis('pill-ok') ? t('pill-ok-label') : null,
        okClass: document.getElementById('pill-ok').className,
        skip: vis('pill-skip') ? t('pill-skip-label') : null,
        wide: vis('pill-wide') ? t('pill-wide-label') : null,
        controls: document.getElementById('controls').className,
        current: (document.querySelector('#now .song') || {}).textContent || '',
        label: (document.querySelector('#now .label') || {}).textContent || '',
        introTitle: t('intro-title'),
        active: document.activeElement
          ? document.activeElement.tagName + '#' + document.activeElement.id
          : null,
        hist: history.length,
        state: history.state,
      }
    })
  const center = (sel) =>
    tv.evaluate((q) => {
      const r = document.querySelector(q).getBoundingClientRect()
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
    }, sel)
  const shot = async (name) => {
    if (SHOTS) await tv.screenshot({ path: `${OUT}/tv-${W}-${name}.png` })
  }

  // 24 px on a 1920 screen, read from a sofa.
  const smallType = async (name) => {
    const small = await tv.evaluate(() => {
      const found = []
      for (const el of document.querySelectorAll('#app *')) {
        const own = [...el.childNodes].some(
          (n) => n.nodeType === 3 && n.textContent.trim() !== '',
        )
        const box = el.getBoundingClientRect()
        const style = getComputedStyle(el)
        if (!own || box.width === 0 || style.visibility === 'hidden') continue
        const size = parseFloat(style.fontSize)
        if (size < innerWidth * 0.0125 - 0.05)
          found.push(`${el.textContent.trim().slice(0, 20)} ${size}`)
      }
      return found
    })
    check(`${name}: no type under 1.25vw`, small.length === 0, small)
  }

  // The lobby: one code to scan, who is in, and the host code on request.
  const lobby = () =>
    tv.evaluate(() => {
      const r = document.getElementById('qr-big').getBoundingClientRect()
      return {
        codes: [...document.querySelectorAll('.qr')].filter(
          (q) => q.getBoundingClientRect().width > 0,
        ).length,
        qrWidth: Math.round(r.width),
        qr: document.getElementById('qr-big').innerHTML,
        title: document.getElementById('join-title').textContent,
        people: document.getElementById('join-people').textContent,
        chips: document.querySelectorAll('#join-people .join-chip').length,
        host: document.getElementById('pill-host-label').textContent,
      }
    })
  const party = await lobby()
  check(
    'lobby: one code and the names of who is in',
    party.codes === 1 &&
      party.qrWidth >= W * 0.28 &&
      party.chips === 3 &&
      ['Marta', 'Ivo', 'Lea'].every((name) => party.people.includes(name)) &&
      party.host === 'Host code',
    { ...party, qr: party.qr.length },
  )
  await smallType('lobby')
  await shot('0-lobby')
  await tv.keyboard.press('ArrowDown')
  await tv.waitForTimeout(150)
  const hosting = await lobby()
  check(
    'lobby: ↓ shows the host code',
    hosting.qr !== party.qr &&
      hosting.title === 'Scan to host' &&
      hosting.host === 'Party code',
    { ...hosting, qr: hosting.qr.length },
  )
  await shot('0-lobby-host')
  await tv.keyboard.press('ArrowDown')
  await tv.waitForTimeout(150)
  check(
    'lobby: ↓ again brings the party code back',
    (await lobby()).qr === party.qr,
  )

  // Welcome: a mouse click on Start uses the same path as OK.
  const st = await center('#start')
  await tv.mouse.click(st.x, st.y)
  await tv.waitForFunction(
    () => document.body.className.indexOf('screen-intro') !== -1,
    null,
    { timeout: 8000 },
  )
  await tv.mouse.move(5, 5)
  let u = await ui()
  check(
    'intro pills',
    u.ok === 'Start now' &&
      u.skip === 'Skip' &&
      u.wide === null &&
      u.hint.includes('has-controls'),
    u,
  )
  // The card counts down on the clock: hold it while the card is looked at.
  await tv.evaluate(() => {
    const at = Date.now()
    window.__realNow = Date.now
    Date.now = () => at
  })
  await smallType('intro')
  await shot('1-intro')
  await tv.evaluate(() => {
    Date.now = window.__realNow
  })
  // Click "Start now" on the pill.
  const okc = await center('#pill-ok')
  await tv.mouse.click(okc.x, okc.y)
  await tv.waitForFunction(
    () => document.body.className.indexOf('screen-playing') !== -1,
    null,
    { timeout: 8000 },
  )
  await tv.waitForTimeout(400)
  u = await ui()
  check(
    'playing pills',
    u.ok === 'Pause' &&
      u.skip === 'Skip' &&
      u.wide === 'Full screen' &&
      u.active === 'BODY#',
    u,
  )
  await smallType('playing')
  const queue = await tv.evaluate(() => {
    const box = document.getElementById('next')
    const rows = [...box.querySelectorAll('li')]
    const more = box.querySelector('.more')
    return {
      songs: rows.length - (more === null ? 0 : 1),
      counted: more === null ? 0 : Number(more.textContent.replace(/\D/g, '')),
      spill: Math.round(
        rows[rows.length - 1].getBoundingClientRect().bottom -
          box.getBoundingClientRect().bottom,
      ),
    }
  })
  check(
    'the queue shows whole rows and counts the rest',
    queue.spill <= 0 &&
      queue.songs >= 4 &&
      queue.songs + queue.counted === IDS.length - 1,
    queue,
  )
  await tv.mouse.move(5, 5)
  await tv.waitForTimeout(4300)
  await shot('2-playing')
  // Pause with a click, then play with OK while nothing is pointed at.
  const okp = await center('#pill-ok')
  await tv.mouse.click(okp.x, okp.y)
  await tv.waitForFunction(
    () => document.getElementById('pill-ok-label').textContent === 'Play',
    null,
    { timeout: 5000 },
  )
  u = await ui()
  check('click pauses', u.ok === 'Play' && u.okClass.includes('shows-play'), u)
  await tv.mouse.move(okp.x, okp.y + 1)
  await tv.waitForTimeout(150)
  await shot('3-paused-hover')
  await tv.keyboard.press('ArrowLeft') // the arrows hide a TV pointer
  u = await ui()
  check(
    'arrow forgets pointer',
    !u.controls.includes('has-pointer'),
    u.controls,
  )
  await tv.keyboard.press('Enter')
  await tv.waitForFunction(
    () => document.getElementById('pill-ok-label').textContent === 'Pause',
    null,
    { timeout: 5000 },
  )
  check('OK key resumes', true)
  // A TV pointer on Skip: OK arms skip, and the click from the same press is dropped.
  const sk = await center('#pill-skip')
  const before = (await ui()).current
  await tv.mouse.move(sk.x, sk.y)
  await tv.keyboard.press('Enter')
  await tv.mouse.click(sk.x, sk.y)
  await tv.waitForTimeout(300)
  u = await ui()
  check(
    'OK on pointed pill arms skip, its click is dropped',
    u.skip === 'Press again to skip' &&
      u.ok === 'Pause' &&
      u.current === before,
    u,
  )
  await shot('4-skip-armed')
  await tv.waitForTimeout(1100)
  await tv.mouse.click(sk.x, sk.y)
  await tv.waitForFunction(
    (b) =>
      document.body.className.indexOf('screen-intro') !== -1 &&
      document.getElementById('intro-title').textContent !== b,
    before,
    { timeout: 8000 },
  )
  check('second click skips', true)
  // Next song: start it with OK.
  await tv.keyboard.press('ArrowLeft')
  await tv.keyboard.press('Enter')
  await tv.waitForFunction(
    () => document.body.className.indexOf('screen-playing') !== -1,
    null,
    { timeout: 8000 },
  )
  await tv.waitForTimeout(700)
  // Full screen with a click, then Back.
  const h0 = (await ui()).hist
  const wd = await center('#pill-wide')
  await tv.mouse.click(wd.x, wd.y)
  await tv.waitForTimeout(200)
  u = await ui()
  check(
    'click goes full screen',
    u.body.includes('is-wide') && u.wide === 'Show queue' && u.hist === h0 + 1,
    u,
  )
  await shot('5-wide')
  await tv.waitForTimeout(4300)
  const bare = await tv.evaluate(() => {
    const r = document.getElementById('player').getBoundingClientRect()
    return {
      body: document.body.className,
      fills: Math.max(r.width / innerWidth, r.height / innerHeight),
      hint: document.getElementById('hint').getBoundingClientRect().height,
      overflow: document.documentElement.scrollHeight - innerHeight,
    }
  })
  check(
    'full screen: the picture has the screen once the remote rests',
    bare.body.includes('is-bare') &&
      Math.abs(bare.fills - 1) < 0.005 &&
      bare.hint === 0 &&
      bare.overflow <= 0,
    bare,
  )
  await shot('5-wide-bare')
  await tv.keyboard.press('ArrowLeft')
  await tv.waitForTimeout(100)
  check(
    'full screen: any key brings the buttons back',
    !(await ui()).body.includes('is-bare'),
  )
  if ((await ui()).body.includes('is-wide')) await tv.goBack()
  await tv.waitForTimeout(300)
  u = await ui()
  check(
    'Back leaves full screen, stays on the page',
    !u.body.includes('is-wide') &&
      tv.url().endsWith('/tv') &&
      u.wide === 'Full screen',
    { u, url: tv.url() },
  )
  await tv.keyboard.press('ArrowUp')
  await tv.waitForTimeout(100)
  await tv.keyboard.press('ArrowDown')
  await tv.waitForTimeout(400)
  u = await ui()
  check(
    'arrows in and out leave history as it was',
    !u.body.includes('is-wide') && u.state === null,
    u,
  )
  await tv.keyboard.press('ArrowUp')
  await tv.waitForTimeout(100)
  await tv.keyboard.press('Escape')
  await tv.waitForTimeout(400)
  u = await ui()
  check(
    'Escape leaves full screen',
    !u.body.includes('is-wide') && u.state === null,
    u,
  )
  // A click on the player frame must not take the remote's keys.
  const pl = await center('#player')
  await tv.mouse.click(pl.x, pl.y)
  await tv.waitForTimeout(300)
  const frameFocus = await tv.evaluate(
    () => document.activeElement && document.activeElement.tagName,
  )
  await tv.keyboard.press('ArrowLeft')
  await tv.keyboard.press('Enter')
  await tv.waitForTimeout(400)
  u = await ui()
  check('keys work after a click on the video', u.ok === 'Play', {
    frameFocus,
    ok: u.ok,
  })
  await tv.keyboard.press('Enter')
  await tv.waitForTimeout(300)

  // Layout: split and wide.
  const box = () =>
    tv.evaluate(() => {
      const r = (q) => {
        const b = document.querySelector(q).getBoundingClientRect()
        return {
          l: Math.round(b.left),
          t: Math.round(b.top),
          r: Math.round(b.right),
          b: Math.round(b.bottom),
          w: Math.round(b.width),
          h: Math.round(b.height),
        }
      }
      const side = document.querySelector('.side')
      const pills = [...document.querySelectorAll('#controls .pill')]
        .filter((p) => getComputedStyle(p).display !== 'none')
        .map((p) => ({ id: p.id, ...r('#' + p.id) }))
      return {
        vw: innerWidth,
        vh: innerHeight,
        player: r('#player-box'),
        stage: r('.stage'),
        hint: r('#hint'),
        controls: r('#controls'),
        pills,
        side: r('.side'),
        sideOverflow: side.scrollHeight - side.clientHeight,
        sideLast: r('.side-join'),
        docOverflow: document.documentElement.scrollHeight - innerHeight,
      }
    })
  for (const mode of ['split', 'wide']) {
    if (mode === 'wide') {
      await tv.keyboard.press('ArrowUp')
      await tv.waitForTimeout(300)
    }
    const b = await box()
    const pillsBottom = Math.max(...b.pills.map((p) => p.b))
    const ctrlMid = (b.controls.l + b.controls.r) / 2
    const stageMid = (b.stage.l + b.stage.r) / 2
    const playerMid = (b.player.l + b.player.r) / 2
    log(`layout ${W}x${H} ${mode}`, b)
    check(`${mode}: player clears the pill row`, b.player.b <= b.controls.t, {
      player: b.player.b,
      controlsTop: b.controls.t,
    })
    check(
      `${mode}: pills sit right under the video`,
      b.controls.t - b.player.b <= H * 0.03,
      { gap: b.controls.t - b.player.b },
    )
    check(
      `${mode}: pills inside the 5% safe area`,
      pillsBottom <= Math.round(H * 0.95) + 1 &&
        b.controls.l >= Math.round(W * 0.05) - 1,
      { pillsBottom, safe: H * 0.95 },
    )
    check(
      `${mode}: pills centred under the video`,
      Math.abs(ctrlMid - playerMid) <= 2,
      { ctrlMid, playerMid, stageMid },
    )
    check(
      `${mode}: one height`,
      new Set(b.pills.map((p) => p.h)).size === 1,
      b.pills.map((p) => p.h),
    )
    check(`${mode}: no page overflow`, b.docOverflow <= 0, b.docOverflow)
    if (mode === 'split')
      check(
        'split: side rail fits',
        b.sideOverflow <= 0 && b.sideLast.b <= b.side.b,
        { overflow: b.sideOverflow, last: b.sideLast.b, side: b.side.b },
      )
  }
  await tv.keyboard.press('ArrowDown')
  await tv.waitForTimeout(300)
  // Stalled: the next song never starts.
  await tv.evaluate(() => {
    window.__stall = true
  })
  const cur = (await ui()).current
  await tv.keyboard.press('ArrowRight')
  await tv.keyboard.press('ArrowRight')
  await tv.waitForFunction(
    (c) => document.body.className.indexOf('screen-intro') !== -1,
    cur,
    { timeout: 8000 },
  )
  await tv.keyboard.press('Enter')
  await tv.waitForFunction(
    () => document.body.className.indexOf('screen-playing') !== -1,
    null,
    { timeout: 8000 },
  )
  await tv.waitForFunction(
    () => document.getElementById('pill-ok').className.includes('is-primary'),
    null,
    { timeout: 16000 },
  )
  u = await ui()
  check(
    'stalled: the song is up now, and Play stands out',
    u.text === '' && u.ok === 'Play' && u.label === 'Up now',
    u,
  )
  await shot('6-stalled')
  const b = await box()
  check(
    'stalled row fits the stage',
    b.controls.l >= b.stage.l && b.controls.r <= b.stage.r,
    { controls: b.controls, stage: b.stage },
  )
  await tvCtx.close()
  for (const c of guests) await c.close()
} catch (error) {
  fails.push(
    'threw ' +
      (error && error.message ? error.message.split('\n')[0] : String(error)),
  )
  for (const context of browser.contexts())
    for (const page of context.pages())
      console.log(
        'was at',
        page.url(),
        await page
          .evaluate(() => document.body.innerText.replace(/\s+/g, ' '))
          .catch(() => 'no answer'),
      )
} finally {
  await browser.close()
}
console.log(
  fails.length === 0
    ? `ALL OK ${W}x${H}`
    : `FAILED ${W}x${H}: ${fails.join(' | ')}`,
)
process.exit(fails.length === 0 ? 0 : 1)
