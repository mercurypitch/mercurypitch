// Party lost-connection check: a phone's connection dies without a word while
// it adds a song. The phone notices, says so, and the song goes in on the next
// tap. Then a key held on the remote: it asks once whether to skip, and never
// skips by itself.
//
// Start the party server first (pnpm dev:party), then:
//   node workers/party-worker/scripts/lost-connection-check.mjs
// Prints one line per check and ends with ALL OK or FAILED; exits 1 on a failure.

import { joinPhone, launch, openTv, results, waitScreen } from './check-kit.mjs'

/** In a phone's page, before its own scripts: window.killConnection() leaves
 * the open connection open and lets nothing through it any more. */
function mortalSockets() {
  const Native = window.WebSocket
  const all = []
  window.connections = () => all.length
  window.killConnection = () => all.forEach((socket) => (socket.isDead = true))
  window.WebSocket = class extends Native {
    constructor(url) {
      super(url)
      all.push(this)
    }
    send(data) {
      if (!this.isDead) super.send(data)
    }
    set onmessage(handler) {
      super.onmessage = (event) => {
        if (!this.isDead) handler(event)
      }
    }
  }
}

const statusIs = (page, pattern, timeout) =>
  page.waitForFunction(
    (source) =>
      new RegExp(source).test(
        document.getElementById('add-status').textContent,
      ),
    pattern,
    { timeout },
  )

const { check, fails, done } = results('lost connection')
const browser = await launch()
try {
  const { page: tv, session } = await openTv(browser, {
    width: 1280,
    height: 720,
    fails,
  })
  const { page: ana } = await joinPhone(browser, session.code, 'Ana', {
    fails,
    prepare: mortalSockets,
  })

  await ana.evaluate(() => window.killConnection())
  await ana.fill('#add-input', 'https://youtu.be/dQw4w9WgXcQ')
  await ana.click('#add-button')
  const asked = await ana.evaluate(() => ({
    says: document.getElementById('add-status').textContent,
    waits: document.getElementById('add-button').disabled,
  }))
  check('it waits for the answer', asked.waits, asked)
  await statusIs(ana, 'connection dropped', 9000)
  const dropped = await ana.evaluate(() => ({
    waits: document.getElementById('add-button').disabled,
    link: document.getElementById('add-input').value,
  }))
  check(
    'it gives up on it, with the link still there',
    !dropped.waits && /dQw4w9WgXcQ/.test(dropped.link),
    dropped,
  )
  await ana.waitForFunction(
    () => document.getElementById('conn-text').textContent === 'Connected',
    null,
    { timeout: 9000 },
  )
  await ana.click('#add-button')
  await statusIs(ana, '^Added', 15000)
  check('the next tap adds the song', true)
  await ana.fill('#add-input', 'https://youtu.be/9bZkp7q19f0')
  await ana.click('#add-button')
  await statusIs(ana, '^Added', 15000)

  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'intro')
  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'playing')
  const onStage = () =>
    ana.evaluate(() => document.querySelector('#now .now-title').textContent)
  const first = await onStage()
  for (let n = 0; n < 40; n += 1) {
    await tv.keyboard.down('ArrowRight')
    await tv.waitForTimeout(n === 0 ? 400 : 40)
  }
  await tv.keyboard.up('ArrowRight')
  await tv.waitForTimeout(600)
  check('a held key skips nothing', (await onStage()) === first, first)
  await tv.waitForTimeout(3000)
  await tv.keyboard.press('ArrowRight')
  await tv.keyboard.press('ArrowRight')
  await waitScreen(tv, 'intro')
  await tv.waitForTimeout(400)
  const second = await onStage()
  check('two presses skip one song', second !== first, second)

  // Long enough for one round of pings.
  const before = await ana.evaluate(() => window.connections())
  await ana.waitForTimeout(32000)
  const after = await ana.evaluate(() => window.connections())
  check('a connection that lives is left alone', before === after, after)
} catch (error) {
  fails.push(String(error).split('\n')[0])
} finally {
  await browser.close()
}
done()
