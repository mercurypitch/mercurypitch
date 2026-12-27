// Party phone check for the state between two songs: host switch ("Next song
// by itself"), Stay here, Continue, guest view, "You're next" at once, and
// cheering that stays up while held. Runs the real PartyRoom in-process over
// Playwright routed pages and WebSockets, with no port bound.
//
// Build client assets first (`node workers/party-worker/build-client.mjs`), then:
//   node workers/party-worker/scripts/phone-after-check.mjs [out-dir]

import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const workerDir = join(here, '..')
const publicDir = join(workerDir, 'public')
const require = createRequire(import.meta.url)
const esbuild = createRequire(require.resolve('vite'))('esbuild')

const [OUT] = process.argv.slice(2)
if (OUT) mkdirSync(OUT, { recursive: true })

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.json': 'application/json',
}

/** Loads the real PartyRoom from TypeScript so no port or dev server is needed. */
async function loadPartyRoom() {
  const built = await esbuild.build({
    absWorkingDir: workerDir,
    stdin: {
      contents: `export { openRoom, TV_TOKEN } from './src/testing/fake-room'`,
      resolveDir: workerDir,
      loader: 'ts',
    },
    alias: {
      'cloudflare:workers': join(
        workerDir,
        'src/testing/cloudflare-workers.ts',
      ),
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    target: 'node22',
    write: false,
    logLevel: 'warning',
  })
  const code = Buffer.from(built.outputFiles[0].contents).toString('base64')
  return import(`data:text/javascript;base64,${code}`)
}

async function launchBrowser() {
  let pw
  try {
    pw = require('playwright')
  } catch {
    pw = require('@playwright/test')
  }
  return pw.chromium.launch({
    headless: true,
    args: ['--class=agent-browser'],
  })
}

const fails = []
function check(name, ok, detail) {
  const shown = detail === undefined ? '' : ` ${JSON.stringify(detail)}`
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${shown}`)
  if (!ok) fails.push(name)
}

function attachFakeWebSocket(page, party) {
  return page.routeWebSocket(/\/api\/party\/.*\/ws$/, (ws) => {
    const serverSock = party.open()
    const origSend = serverSock.send.bind(serverSock)
    serverSock.send = (frame) => {
      origSend(frame)
      try {
        ws.send(frame)
      } catch {
        // Page closed.
      }
    }
    const origClose = serverSock.close.bind(serverSock)
    serverSock.close = (code) => {
      origClose(code)
      try {
        ws.close({ code: code ?? 1000 })
      } catch {
        // Already closed.
      }
    }
    ws.onMessage((raw) => {
      if (raw === 'ping') {
        ws.send('pong')
        return
      }
      void party.room.webSocketMessage(serverSock, String(raw))
    })
    ws.onClose(() => {
      void party.room.webSocketClose(serverSock, 1000)
    })
  })
}

function routeAssets(context) {
  return context.route('https://party.test/**', (route) => {
    const { pathname } = new URL(route.request().url())
    if (pathname.startsWith('/api/party/')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ code: 'ABCD2345' }),
      })
    }
    const rel =
      pathname === '/' ||
      pathname.startsWith('/P/') ||
      pathname.startsWith('/H/')
        ? 'party/index.html'
        : pathname.replace(/^\//, '')
    const full = join(publicDir, rel)
    if (!existsSync(full))
      return route.fulfill({ status: 404, body: 'Not found' })
    return route.fulfill({
      status: 200,
      contentType: MIME[extname(full)] ?? 'application/octet-stream',
      body: readFileSync(full),
    })
  })
}

async function openPhone(browser, party, name, viewport) {
  const context = await browser.newContext({
    viewport,
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  })
  await routeAssets(context)
  const page = await context.newPage()
  page.on('pageerror', (err) => fails.push(`${name} pageerror: ${err.message}`))
  await attachFakeWebSocket(page, party)
  await page.goto('https://party.test/P/ABCD2345')
  await page.fill('#name-input', name)
  await page.press('#name-input', 'Enter')
  await page.waitForFunction(
    () => document.getElementById('conn-text')?.textContent === 'Connected',
    null,
    { timeout: 10000 },
  )
  return { context, page }
}

async function measureLayout(page) {
  return page.evaluate(() => {
    const now = document.getElementById('now')
    const nowBox = now.getBoundingClientRect()
    const buttons = [...now.querySelectorAll('button')].map((b) => {
      const r = b.getBoundingClientRect()
      return {
        act: b.getAttribute('data-act'),
        text: b.innerText.replace(/\s+/g, ' ').trim(),
        w: Math.round(r.width),
        h: Math.round(r.height),
        inside:
          r.left >= nowBox.left - 1 &&
          r.right <= nowBox.right + 1 &&
          r.top >= nowBox.top - 1 &&
          r.bottom <= nowBox.bottom + 1,
      }
    })
    return {
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      nowHeight: Math.round(nowBox.height),
      nowText: now.innerText.replace(/\s+/g, ' ').trim(),
      myTurn: document.getElementById('my-turn')?.innerText.trim() ?? '',
      cheerVisible: document.getElementById('cheer')?.offsetHeight > 0,
      cheerText: document.getElementById('cheer-label')?.innerText.trim() ?? '',
      switchChecked:
        document
          .querySelector('[data-act="auto-advance"]')
          ?.getAttribute('aria-checked') ?? null,
      buttons,
    }
  })
}

const { openRoom, TV_TOKEN } = await loadPartyRoom()
const browser = await launchBrowser()

const VIEWPORTS = [
  { label: '360x780', width: 360, height: 780 },
  { label: '390x844', width: 390, height: 844 },
]

try {
  for (const vp of VIEWPORTS) {
    const party = await openRoom()
    const tv = party.open()
    await party.say(tv, {
      t: 'hello',
      role: 'tv',
      tvToken: TV_TOKEN,
      ready: true,
      receives: true,
      after: true,
    })

    const host = await openPhone(browser, party, 'Ana', {
      width: vp.width,
      height: vp.height,
    })
    const guest = await openPhone(browser, party, 'Ben', {
      width: vp.width,
      height: vp.height,
    })

    // Add two songs so Ana sings first and Ben is up next.
    await host.page.click('#tab-ours')
    await host.page.click('[data-song="josephine"]')
    await host.page.waitForFunction(() =>
      /^Added/.test(document.getElementById('add-status')?.textContent ?? ''),
    )
    await guest.page.click('#tab-ours')
    await guest.page.click('[data-song="goodbye-to-spring"]')
    await guest.page.waitForFunction(() =>
      /^Added/.test(document.getElementById('add-status')?.textContent ?? ''),
    )

    // Ben cheers for Ana while she sings, then Ana finishes with 84%.
    const firstId = tv.state().current.id
    await guest.page.click('#cheer')
    await guest.page.click('#cheer')
    await guest.page.waitForTimeout(2200)
    await party.say(tv, { t: 'ended', itemId: firstId, score: 84 })

    // Wait for counting state to render on both phones.
    await host.page.waitForFunction(() =>
      /^Next in \d+ s/.test(
        document.getElementById('after-status')?.textContent ?? '',
      ),
    )
    await guest.page.waitForFunction(() =>
      /^Next in \d+ s/.test(
        document.getElementById('after-status')?.textContent ?? '',
      ),
    )

    // While Ana's own bubble is still counting up, #now must not spoil 84%.
    const hBefore = await measureLayout(host.page)
    const gBefore = await measureLayout(guest.page)
    check(
      `${vp.label} singer phone hides score in #now while bubble counts up; guest sees it`,
      !hBefore.nowText.includes('84%') && gBefore.nowText.includes('84%'),
      { hostNow: hBefore.nowText, guestNow: gBefore.nowText },
    )

    // Wait for Ana's orb count-up to finish, then confirm #now reveals 84%.
    await host.page.waitForFunction(
      () => document.querySelector('#scored-orb .orb.is-landed') !== null,
      null,
      { timeout: 5000 },
    )
    await host.page.waitForFunction(
      () => (document.getElementById('now')?.textContent ?? '').includes('84%'),
      null,
      { timeout: 2000 },
    )

    const hCount = await measureLayout(host.page)
    const gCount = await measureLayout(guest.page)
    check(
      `${vp.label} host counting: Stay here + Continue + switch on + 84% after orb lands, no overflow, >=44px targets`,
      hCount.overflow <= 0 &&
        hCount.nowText.includes('84%') &&
        hCount.switchChecked === 'true' &&
        hCount.buttons.some((b) => b.act === 'hold' && b.h >= 44 && b.inside) &&
        hCount.buttons.some(
          (b) => b.act === 'continue' && b.h >= 44 && b.inside,
        ) &&
        hCount.buttons.some(
          (b) => b.act === 'auto-advance' && b.h >= 44 && b.inside,
        ) &&
        !hCount.buttons.some((b) => b.act === 'skip'),
      hCount,
    )
    check(
      `${vp.label} guest counting: You're next at once, countdown, Cheer up, no host controls`,
      gCount.overflow <= 0 &&
        gCount.myTurn === 'You’re next' &&
        gCount.cheerVisible &&
        gCount.cheerText === 'Cheer for Ana' &&
        gCount.buttons.length === 0 &&
        gCount.switchChecked === null,
      gCount,
    )

    if (OUT) {
      await host.page.screenshot({
        path: join(OUT, `host-${vp.label}-counting.png`),
      })
      await guest.page.screenshot({
        path: join(OUT, `guest-${vp.label}-counting.png`),
      })
    }

    // Host taps Stay here -> Held.
    await host.page.click('[data-act="hold"]')
    await host.page.waitForFunction(
      () => document.getElementById('after-status')?.textContent === 'Held',
    )
    await guest.page.waitForFunction(
      () => document.getElementById('after-status')?.textContent === 'Held',
    )

    const hHeld = await measureLayout(host.page)
    const gHeld = await measureLayout(guest.page)
    check(
      `${vp.label} held: host has Continue only (no Stay here), guest sees Held + Cheer`,
      hHeld.overflow <= 0 &&
        !hHeld.buttons.some((b) => b.act === 'hold') &&
        hHeld.buttons.some(
          (b) => b.act === 'continue' && b.h >= 44 && b.inside,
        ) &&
        gHeld.cheerVisible &&
        gHeld.buttons.length === 0,
      { hHeld, gHeld },
    )

    if (OUT) {
      await host.page.screenshot({
        path: join(OUT, `host-${vp.label}-held.png`),
      })
      await guest.page.screenshot({
        path: join(OUT, `guest-${vp.label}-held.png`),
      })
    }

    // Host flips Next song by itself OFF and taps Continue -> Ben's song starts.
    await host.page.click('[data-act="auto-advance"]')
    await host.page.waitForFunction(
      () =>
        document
          .querySelector('[data-act="auto-advance"]')
          ?.getAttribute('aria-checked') === 'false',
    )
    await host.page.click('[data-act="continue"]')
    await host.page.waitForFunction(
      () =>
        document.querySelector('#now .now-kicker')?.textContent ===
        'Now singing',
    )

    // Ben finishes without a score and with an empty queue -> Waiting for a song.
    const secondId = tv.state().current.id
    await party.say(tv, { t: 'ended', itemId: secondId })
    await host.page.waitForFunction(
      () =>
        document.getElementById('after-status')?.textContent ===
        'Waiting for a song',
    )
    await guest.page.waitForFunction(
      () =>
        document.getElementById('after-status')?.textContent ===
        'Waiting for a song',
    )

    const hWait = await measureLayout(host.page)
    const gWait = await measureLayout(guest.page)
    check(
      `${vp.label} waiting: host has Continue + switch off, never 0%, guest has no controls`,
      hWait.overflow <= 0 &&
        hWait.switchChecked === 'false' &&
        !hWait.nowText.includes('0%') &&
        hWait.buttons.some(
          (b) => b.act === 'continue' && b.h >= 44 && b.inside,
        ) &&
        gWait.overflow <= 0 &&
        gWait.buttons.length === 0,
      { hWait, gWait },
    )

    if (OUT) {
      await host.page.screenshot({
        path: join(OUT, `host-${vp.label}-waiting.png`),
      })
      await guest.page.screenshot({
        path: join(OUT, `guest-${vp.label}-waiting.png`),
      })
    }

    await Promise.all([host.context.close(), guest.context.close()])
  }
} finally {
  await browser.close()
}

if (fails.length > 0) {
  console.log(`FAILED phone-after: ${fails.join(' | ')}`)
  process.exitCode = 1
} else {
  console.log('ALL OK phone-after')
}
