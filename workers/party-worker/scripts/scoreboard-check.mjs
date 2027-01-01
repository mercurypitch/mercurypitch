// Party scoreboard check, the phones' half: at 390x844 and 320x640, a host's
// "Show scoreboard" is there between two songs once somebody sang, beside
// "End party" in one row; it opens the scoreboard, everybody's top card says
// it is on the TV, the host closes it again; it is not there during a song, and
// never for a guest; nothing runs off the side.
//
// The TV is a stand-in for now: a socket in a page of the party's own address
// that says hello with `scoreboard: true` and ends songs when told. `openStage`
// is the seam for the TV's half: a real TV page can take its place there.
//
// Start the party server first (pnpm dev:party, or wrangler dev on a port of
// your own with PARTY_BASE=http://127.0.0.1:<port>), then:
//   OUT=<dir> node workers/party-worker/scripts/scoreboard-check.mjs
// Prints one line per check and ends with ALL OK or FAILED; exits 1 on a failure.

import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { BASE, joinPhone, launch, results } from './check-kit.mjs'

const OUT = process.env.OUT ?? process.argv[2]
if (OUT === undefined || OUT === '') {
  console.error('Set OUT to a folder for the screenshots.')
  process.exit(2)
}
mkdirSync(OUT, { recursive: true })

const SIZES = [
  { width: 390, height: 844 },
  { width: 320, height: 640 },
]

/** A TV that says hello over a socket of its own, in a page of the party's
 * address so that its origin is the party's. It creates the party, knows the
 * last state, and sends what it is told. */
async function openStage(browser, fails) {
  const context = await browser.newContext()
  const page = await context.newPage()
  page.on('pageerror', (error) => fails.push(`TV error: ${error.message}`))
  await page.goto(`${BASE}/party/terms`)
  const session = await page.evaluate(async () => {
    const made = await fetch('/api/party', { method: 'POST', body: '{}' })
    const party = await made.json()
    const url = `${location.origin.replace(/^http/, 'ws')}/api/party/${party.code}/ws`
    const ws = new WebSocket(url)
    window.stage = { ws, state: null }
    ws.onmessage = (event) => {
      const message = JSON.parse(event.data)
      if (message.t === 'state') window.stage.state = message.s
    }
    await new Promise((resolve) => ws.addEventListener('open', resolve))
    ws.send(
      JSON.stringify({
        t: 'hello',
        role: 'tv',
        tvToken: party.tvToken,
        ready: true,
        receives: true,
        after: true,
        scoreboard: true,
      }),
    )
    return party
  })
  const state = () => page.evaluate(() => window.stage.state)
  const until = (test, arg, timeout = 8000) =>
    page.waitForFunction(test, arg, { timeout })
  return {
    session,
    state,
    until,
    /** The song on stage sung to its end, with this percentage. */
    async finish(score) {
      await until(() => window.stage.state?.current != null)
      await page.evaluate((value) => {
        const { current } = window.stage.state
        window.stage.ws.send(
          JSON.stringify({ t: 'ended', itemId: current.id, score: value }),
        )
      }, score)
      await until(() => window.stage.state?.current === null)
    },
    close: () => context.close(),
  }
}

/** What a phone shows of the scoreboard: its button, the row, the top card. */
const look = (page) =>
  page.evaluate(() => {
    const el = (id) => document.getElementById(id)
    const box = (node) => {
      const r = node.getBoundingClientRect()
      return {
        top: Math.round(r.top),
        left: Math.round(r.left),
        right: Math.round(r.right),
        height: Math.round(r.height),
      }
    }
    const shown = (node) =>
      node !== null && !node.hidden && node.getClientRects().length > 0
    const button = el('scoreboard')
    const end = el('end')
    const main = el('now-main')
    const top = main.querySelector('.actions button')
    return {
      row: shown(el('end-row')),
      button: shown(button) ? button.textContent.trim() : null,
      buttonBox: shown(button) ? box(button) : null,
      end: shown(end) ? end.textContent.trim() : null,
      endBox: shown(end) ? box(end) : null,
      endColor: getComputedStyle(end).color,
      buttonColor: getComputedStyle(button).color,
      kicker: main.querySelector('.now-kicker')?.textContent.trim() ?? '',
      title: main.querySelector('.now-title')?.textContent.trim() ?? '',
      topButtons: [...main.querySelectorAll('button')].map((b) =>
        b.textContent.trim(),
      ),
      topPrimary: top?.classList.contains('primary') === true,
      sideways: document.scrollingElement.scrollWidth - innerWidth,
      width: innerWidth,
    }
  })

const waitFor = (page, test, arg, timeout = 8000) =>
  page.waitForFunction(test, arg, { timeout })

async function shoot(page, name) {
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
  await page.screenshot({ path: join(OUT, `${name}-foot.png`) })
  await page.evaluate(() => scrollTo(0, 0))
  await page.screenshot({ path: join(OUT, `${name}-top.png`) })
}

async function phonesAt(browser, { width, height }, r) {
  const tag = `${width}x${height}`
  const stage = await openStage(browser, r.fails)
  const { code } = stage.session
  const options = { width, height, fails: r.fails }
  const host = (await joinPhone(browser, code, 'Hana', options)).page
  const guest = (await joinPhone(browser, code, 'Ivo', options)).page

  let hana = await look(host)
  r.check(`${tag} no button before anybody sang`, hana.button === null, hana)

  // Ivo adds an example song; the stand-in TV has it on stage.
  await guest.evaluate(() =>
    document.querySelector('#examples button[data-song]').click(),
  )
  await stage.until(() => window.stage.state?.current != null)
  await waitFor(
    host,
    () => document.querySelector('#now-main .now-who-name') !== null,
  )
  hana = await look(host)
  r.check(`${tag} no button during a song`, hana.button === null, hana)
  await shoot(host, `${tag}-host-song`)

  await stage.finish(77)
  await waitFor(host, () => !document.getElementById('scoreboard').hidden)
  hana = await look(host)
  r.check(
    `${tag} "Show scoreboard" after the song, beside "End party"`,
    hana.button === 'Show scoreboard' &&
      hana.end === 'End party' &&
      hana.buttonBox.top === hana.endBox.top &&
      hana.buttonBox.right <= hana.endBox.left &&
      hana.endBox.right <= hana.width,
    hana,
  )
  r.check(
    `${tag} "End party" looks the other kind`,
    hana.endColor !== hana.buttonColor,
    { end: hana.endColor, button: hana.buttonColor },
  )
  r.check(`${tag} host: nothing sideways`, hana.sideways <= 0, hana.sideways)
  await shoot(host, `${tag}-host-after`)

  let ivo = await look(guest)
  r.check(`${tag} no button for a guest`, !ivo.row && ivo.button === null, ivo)

  await host.click('#scoreboard')
  await stage.until(() => window.stage.state?.scoreboard !== undefined)
  const board = (await stage.state()).scoreboard
  r.check(
    `${tag} the TV has the scoreboard`,
    board.length === 1 && board[0].name === 'Ivo' && board[0].score === 77,
    board,
  )
  await waitFor(host, () =>
    /On the TV/.test(document.getElementById('now-main').textContent),
  )
  await waitFor(guest, () =>
    /On the TV/.test(document.getElementById('now-main').textContent),
  )
  hana = await look(host)
  ivo = await look(guest)
  r.check(
    `${tag} host's top card: On the TV, Scoreboard, one primary Close`,
    hana.kicker === 'On the TV' &&
      hana.title === 'Scoreboard' &&
      hana.topButtons.length === 1 &&
      hana.topButtons[0] === 'Close scoreboard' &&
      hana.topPrimary,
    hana,
  )
  r.check(
    `${tag} the button reads "Close scoreboard"`,
    hana.button === 'Close scoreboard',
    hana.button,
  )
  r.check(
    `${tag} guest's top card, without a button`,
    ivo.kicker === 'On the TV' &&
      ivo.title === 'Scoreboard' &&
      ivo.topButtons.length === 0 &&
      ivo.button === null,
    ivo,
  )
  r.check(
    `${tag} nothing sideways while it stands`,
    hana.sideways <= 0 && ivo.sideways <= 0,
    [hana.sideways, ivo.sideways],
  )
  await shoot(host, `${tag}-host-board`)
  await shoot(guest, `${tag}-guest-board`)

  await host.click('#now-main button[data-act="scoreboard"]')
  await stage.until(() => window.stage.state?.scoreboard === undefined)
  await waitFor(
    host,
    () =>
      document.getElementById('scoreboard').textContent.trim() ===
      'Show scoreboard',
  )
  hana = await look(host)
  r.check(
    `${tag} closed: the end card is back`,
    hana.kicker !== 'On the TV' && hana.button === 'Show scoreboard',
    hana,
  )
  await shoot(host, `${tag}-host-closed`)

  await host.context().close()
  await guest.context().close()
  await stage.close()
}

const r = results('scoreboard-check')
const browser = await launch()
try {
  for (const size of SIZES) await phonesAt(browser, size, r)
} catch (error) {
  r.check('ran to the end', false, String(error))
} finally {
  await browser.close()
  r.done()
}
