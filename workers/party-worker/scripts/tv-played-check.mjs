// Party Played-list check: skips the only song, then checks that the TV
// offers it again and the phones list it, that OK puts it back on stage,
// that a host's tap on a row opens its actions and reorders the queue for
// everyone, that a host can share the job, that the TV sends no log without
// ?debug=1, that the rows fit a 360 px phone, and two YouTube rules: square
// player corners, and a hidden TV page pauses the party.
//
// Start the party server first (pnpm dev:party), then:
//   node workers/party-worker/scripts/tv-played-check.mjs <out-dir>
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
const browser = await pw.chromium.launch({ headless: true })
const fails = []
const check = (name, ok, detail) => {
  console.log(
    ok ? 'ok  ' : 'FAIL',
    name,
    detail === undefined ? '' : JSON.stringify(detail).slice(0, 300),
  )
  if (!ok) fails.push(name)
}
const phone = () =>
  browser.newContext({
    viewport: { width: 360, height: 780 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  })
async function joinAs(ctx, url, name) {
  const g = await ctx.newPage()
  g.on('pageerror', (e) => fails.push(`pageerror(${name}) ${e.message}`))
  await g.goto(url)
  await g.waitForSelector('#name-input', { state: 'visible' })
  await g.fill('#name-input', name)
  await g.press('#name-input', 'Enter')
  await g.waitForFunction(
    () => document.getElementById('conn-text').textContent === 'Connected',
    null,
    { timeout: 10000 },
  )
  return g
}
async function addSong(g, id) {
  await g.fill('#add-input', `https://youtu.be/${id}`)
  await g.click('#add-button')
  await g.waitForFunction(
    () => /^Added/.test(document.getElementById('add-status').textContent),
    null,
    { timeout: 15000 },
  )
}
try {
  const tvCtx = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
  })
  await tvCtx.route('**/iframe_api', (r) =>
    r.fulfill({ contentType: 'text/javascript', body: FAKE_YT }),
  )
  const tv = await tvCtx.newPage()
  tv.on('pageerror', (e) => fails.push('pageerror(tv) ' + e.message))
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
  const hostCtx = await phone()
  const guestCtx = await phone()
  const thirdCtx = await phone()
  // The first phone in hosts; nobody scans a second code.
  const host = await joinAs(hostCtx, `${BASE}/P/${s.code}`, 'Host')
  const ana = await joinAs(guestCtx, `${BASE}/P/${s.code}`, 'Ana')
  await addSong(ana, 'dQw4w9WgXcQ')
  await tv.keyboard.press('Enter') // start the party
  await tv.waitForFunction(
    () => document.body.className.indexOf('screen-intro') !== -1,
    null,
    { timeout: 8000 },
  )
  await tv.keyboard.press('Enter') // start now
  await tv.waitForFunction(
    () => document.body.className.indexOf('screen-playing') !== -1,
    null,
    { timeout: 8000 },
  )
  // Skip the only song from the TV: two presses.
  await tv.keyboard.press('ArrowRight')
  await tv.keyboard.press('ArrowRight')
  await tv.waitForFunction(
    () => document.body.className.indexOf('screen-idle') !== -1,
    null,
    { timeout: 8000 },
  )
  await tv.waitForTimeout(400)
  const tvIdle = await tv.evaluate(() => {
    const vis = (id) =>
      getComputedStyle(document.getElementById(id)).display !== 'none'
    const r = document.getElementById('controls').getBoundingClientRect()
    return {
      hint: document.getElementById('hint').className,
      again: vis('pill-again'),
      title: document.getElementById('pill-again-title').textContent,
      ok: vis('pill-ok'),
      skip: vis('pill-skip'),
      wide: vis('pill-wide'),
      mid: Math.round(r.left + r.width / 2),
      w: innerWidth,
    }
  })
  check(
    'TV offers the skipped song again',
    tvIdle.again &&
      !tvIdle.ok &&
      !tvIdle.skip &&
      !tvIdle.wide &&
      /Never Gonna/.test(tvIdle.title) &&
      Math.abs(tvIdle.mid - tvIdle.w / 2) <= 2,
    tvIdle,
  )
  await tv.screenshot({ path: `${OUT}/tv-1920-7-idle-again.png` })
  const played = await host.evaluate(() => ({
    hidden: document.getElementById('played-section').hidden,
    rows: [...document.querySelectorAll('#played .item')].map((li) => ({
      text: li.querySelector('.who').textContent,
      again: !!li.querySelector('[data-act="again"]'),
    })),
    now: document.querySelector('#now .now-title').textContent,
    empty: (document.querySelector('#queue .empty') || {}).textContent,
    log: document.getElementById('tvlog').hidden,
  }))
  check(
    'host sees it in Played with Sing again',
    !played.hidden &&
      played.rows.length === 1 &&
      played.rows[0].again &&
      /Skipped/.test(played.rows[0].text) &&
      /stage is free/.test(played.now) &&
      played.empty === 'No songs waiting',
    played,
  )
  check('no TV log on the phones without ?debug=1', played.log)
  const playedRow = await host.evaluate(() => {
    const li = document.querySelector('#played .item')
    const r = (el) => el.getBoundingClientRect()
    const title = li.querySelector('.title')
    const button = li.querySelector('button')
    return {
      title: title.textContent.length,
      titleW: Math.round(r(title).width),
      row: Math.round(r(li).width),
      gap: Math.round(r(button).left - r(li.querySelector('.meta')).right),
      name: button.getAttribute('aria-label'),
    }
  })
  check(
    'Played row: the title has the room, the button sits beside it',
    playedRow.title > 0 &&
      playedRow.titleW >= playedRow.row * 0.6 &&
      playedRow.gap >= 8 &&
      /^Sing .+ again$/.test(playedRow.name),
    playedRow,
  )
  await host.screenshot({
    path: `${OUT}/phone-360-host-played.png`,
    fullPage: true,
  })
  const anaView = await ana.evaluate(() => ({
    again: !!document.querySelector('#played [data-act="again"]'),
  }))
  check('the singer can bring back their own song', anaView.again, anaView)
  // OK on the TV brings it back.
  await tv.keyboard.press('Enter')
  await tv.waitForFunction(
    () => document.body.className.indexOf('screen-intro') !== -1,
    null,
    { timeout: 8000 },
  )
  check('OK on the empty stage puts it back on stage', true)
  await tv.keyboard.press('Enter')
  await tv.waitForFunction(
    () => document.body.className.indexOf('screen-playing') !== -1,
    null,
    { timeout: 8000 },
  )
  // Host reorder with three singers.
  const ben = await joinAs(thirdCtx, `${BASE}/P/${s.code}`, 'Ben')
  await addSong(ana, '9bZkp7q19f0')
  await addSong(ben, 'kJQP7kiw5Fk')
  await addSong(ben, 'JGwWNGJdvx8')
  await host.waitForTimeout(400)
  const order = () =>
    host.evaluate(() =>
      [...document.querySelectorAll('#queue .item .title')].map((t) =>
        t.textContent.slice(0, 18),
      ),
    )
  const before = await order()
  /** Opens one queue row and reads its actions. */
  const actionsOf = async (page, n) => {
    await page.click(`#queue .item:nth-child(${n}) .row`)
    await page.waitForSelector(`#queue .item:nth-child(${n}).is-open`)
    return page.evaluate(() => ({
      open: document.querySelectorAll('#queue .actions').length,
      acts: [...document.querySelectorAll('#queue .actions button')]
        .map((b) => b.getAttribute('data-act'))
        .join(','),
    }))
  }
  const closed = await host.evaluate(
    () => document.querySelectorAll('#queue .actions').length,
  )
  const rows = [await actionsOf(host, 1), await actionsOf(host, 2)]
  rows.push(await actionsOf(host, before.length))
  check(
    'a tap opens one row’s actions, up and down where they apply',
    closed === 0 &&
      rows.every((row) => row.open === 1) &&
      rows[0].acts === 'down,remove' &&
      rows[1].acts === 'up,down,next,remove' &&
      rows[2].acts === 'up,next,remove',
    { closed, rows },
  )
  await host.click('#queue .item.is-open [data-act="up"]')
  await host.waitForFunction(
    (b) => {
      const t = [...document.querySelectorAll('#queue .item .title')].map((x) =>
        x.textContent.slice(0, 18),
      )
      return t[1] === b[2]
    },
    before,
    { timeout: 5000 },
  )
  const after = await order()
  check(
    'Move up swaps the song with the one above',
    after[1] === before[2] && after[2] === before[1],
    { before, after },
  )
  const anaOrder = await ana.evaluate(() =>
    [...document.querySelectorAll('#queue .item .title')].map((t) =>
      t.textContent.slice(0, 18),
    ),
  )
  check(
    'guests see the host order',
    JSON.stringify(anaOrder) === JSON.stringify(after),
    anaOrder,
  )
  const mineAt = await ana.evaluate(
    () =>
      [...document.querySelectorAll('#queue .item')].findIndex((li) =>
        li.classList.contains('is-mine'),
      ) + 1,
  )
  const guestRow = await actionsOf(ana, mineAt)
  const guestRows = await ana.evaluate(
    () => document.querySelectorAll('#queue button.row').length,
  )
  check(
    'a guest opens their own song only, to remove it',
    guestRow.acts === 'remove' && guestRows === 1,
    { guestRow, guestRows },
  )
  // Phone layout at 360 px.
  const fit = await host.evaluate(() => {
    const over = [
      ...document.querySelectorAll('#queue .item, #played .item'),
    ].filter((li) => li.scrollWidth > li.clientWidth + 1).length
    const btns = [
      ...document.querySelectorAll('#queue .item button, #played .item button'),
    ].map((b) => {
      const r = b.getBoundingClientRect()
      return {
        w: Math.round(r.width),
        h: Math.round(r.height),
        r: Math.round(r.right),
      }
    })
    const mid = document.querySelector('#queue .actions')
    const lines = new Set(
      [...mid.querySelectorAll('button')].map((b) =>
        Math.round(b.getBoundingClientRect().top),
      ),
    ).size
    return {
      lines,
      over,
      docOver: document.documentElement.scrollWidth - innerWidth,
      minH: Math.min(...btns.map((b) => b.h)),
      minW: Math.min(...btns.map((b) => b.w)),
      maxRight: Math.max(...btns.map((b) => b.r)),
      vw: innerWidth,
    }
  })
  check(
    '360 px phone: rows fit, targets at least 44 px',
    fit.lines === 1 &&
      fit.over === 0 &&
      fit.docOver <= 0 &&
      fit.minH >= 44 &&
      fit.minW >= 44 &&
      fit.maxRight <= fit.vw,
    fit,
  )
  await host.screenshot({
    path: `${OUT}/phone-360-host-reorder.png`,
    fullPage: true,
  })
  await ben.screenshot({ path: `${OUT}/phone-360-guest.png`, fullPage: true })
  // A host shares the job.
  await host.click('.people summary')
  await host.click('#people [data-act="host"]')
  await ana.waitForFunction(
    () => !document.getElementById('end').hidden,
    null,
    { timeout: 5000 },
  )
  const people = await ben.evaluate(() => ({
    count: document.getElementById('people-count').textContent,
    hosts: document.querySelectorAll('#people .tag').length,
    end: document.getElementById('end').hidden,
  }))
  check(
    'Make host shares the job with one guest',
    people.count === '3 here' && people.hosts === 2 && people.end,
    people,
  )
  // YouTube rules: square player corners, and a hidden TV page pauses the party.
  const radius = await tv.evaluate(
    () =>
      getComputedStyle(document.querySelector('.player-ratio'))
        .borderTopLeftRadius,
  )
  check('player corners are square', radius === '0px', radius)
  await tv.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', {
      value: 'hidden',
      configurable: true,
    })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await host
    .waitForFunction(
      () =>
        /Paused/.test(document.querySelector('#now .now-kicker').textContent),
      null,
      { timeout: 5000 },
    )
    .then(
      () => check('a hidden TV page pauses the party', true),
      () => check('a hidden TV page pauses the party', false),
    )
  // The end: every screen shows who sang what, the interrupted song included.
  await host.click('#end')
  await host.click('#end')
  await tv.waitForFunction(
    () => document.body.className.includes('screen-ended'),
    null,
    { timeout: 5000 },
  )
  await host.waitForFunction(
    () => !document.getElementById('gone').hidden,
    null,
    { timeout: 5000 },
  )
  const rowsOf = (page) =>
    page.evaluate(() =>
      [...document.querySelectorAll('#set-list li')].map((row) =>
        row.innerText.replace(/\s+/g, ' ').trim(),
      ),
    )
  const good = {
    title: await tv.textContent('#ended-title'),
    line: await tv.textContent('#ended-count'),
    tv: await rowsOf(tv),
    phone: await rowsOf(host),
  }
  check(
    'the end shows tonight’s songs on the TV and on the phones',
    good.title === 'Good night' &&
      good.tv.length > 0 &&
      good.tv.length === good.phone.length &&
      good.line.startsWith(`${good.tv.length} song`),
    good,
  )
  await tv.screenshot({ path: `${OUT}/tv-1920-8-good-night.png` })
  await host.screenshot({ path: `${OUT}/phone-360-good-night.png` })
  for (const c of [tvCtx, hostCtx, guestCtx, thirdCtx]) await c.close()
} catch (error) {
  fails.push(
    'threw ' +
      (error && error.message ? error.message.split('\n')[0] : String(error)),
  )
} finally {
  await browser.close()
}
console.log(fails.length === 0 ? 'ALL OK' : `FAILED: ${fails.join(' | ')}`)
process.exit(fails.length === 0 ? 0 : 1)
