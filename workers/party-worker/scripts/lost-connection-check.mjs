// Party lost-connection check: a phone's connection dies without a word while
// it adds a song. The phone notices, says so, and the song goes in on the next
// tap. Then a key held on the remote: it asks once whether to skip, and never
// skips by itself. Then the TV's connection dies while its page is in the
// background: in front again, the party goes on, and stays on.
//
// Start the party server first (pnpm dev:party), then:
//   node workers/party-worker/scripts/lost-connection-check.mjs
// Prints one line per check and ends with ALL OK or FAILED; exits 1 on a failure.

import { joinPhone, launch, openTv, results, turnPage, waitScreen, } from './check-kit.mjs'

/** In a page, before its own scripts: window.killConnection() leaves the open
 * connection open and lets nothing through it any more. */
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
    prepare: mortalSockets,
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
  await tv.waitForTimeout(800)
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

  const phoneSays = (words, timeout) =>
    ana
      .waitForFunction(
        (what) => document.getElementById('now').textContent.includes(what),
        words,
        { timeout },
      )
      .then(
        () => true,
        () => ana.evaluate(() => document.getElementById('now').textContent),
      )
  await waitScreen(tv, 'playing')
  await turnPage(tv, 'hidden')
  await phoneSays('The TV is showing something else', 5000)
  const known = await tv.evaluate(() => {
    window.killConnection()
    return window.connections()
  })
  await turnPage(tv, 'visible')
  await tv.waitForFunction((n) => window.connections() > n, known, {
    timeout: 15000,
  })
  const goesOn = await phoneSays('You’re on', 5000)
  // Nor does an older word of the room pause it a moment later.
  await tv.waitForTimeout(1500)
  const staysOn = await phoneSays('You’re on', 1000)
  check(
    'the party goes on after the TV lost its connection in the background',
    goesOn === true && staysOn === true,
    { goesOn, staysOn },
  )
} catch (error) {
  fails.push(String(error).split('\n')[0])
} finally {
  await browser.close()
}
done()
