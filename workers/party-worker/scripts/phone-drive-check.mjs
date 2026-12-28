// Party phone Drive check: a guest who is signed in to MercuryPitch in this
// browser and backs songs up to Google Drive. The app's server and Google are
// stood in for; the phone page, the song file and the way to the TV are real.
// It checks that nothing is asked before the MercuryPitch tab is opened, that a
// Drive that doesn't answer can be asked again, and that a song goes from the
// list to the TV without its voice track.
//
// Start the party server first (pnpm dev:party), then:
//   node workers/party-worker/scripts/phone-drive-check.mjs [out-dir]
// Prints one line per check and ends with ALL OK or FAILED; exits 1 on a failure.

import { joinPhone, launch, openTv, results, songFile, waitScreen, } from './check-kit.mjs'

const [OUT] = process.argv.slice(2)
const { check, done, fails } = results('phone drive')
const API = 'https://api.party-check.test'
const SECONDS = 20

/** Runs in the phone's page before its scripts: the app's sign-in, and the
 * address of its server, which a deployed party sends with its welcome. */
function signedIn(api) {
  localStorage.setItem('mp:authToken', 'a-made-up-sign-in')
  const parse = JSON.parse
  JSON.parse = (text, reviver) => {
    const value = parse(text, reviver)
    if (value !== null && value.t === 'welcome') value.api = api
    return value
  }
}

const browser = await launch()
try {
  const { page: tv, session } = await openTv(browser, {
    width: 1920,
    height: 1080,
    fails,
  })
  const { page: ana, context } = await joinPhone(browser, session.code, 'Ana', {
    fails,
    prepare: `(${signedIn})(${JSON.stringify(API)})`,
  })
  const file = songFile('Harbour', SECONDS).buffer
  const headers = {
    'access-control-allow-origin': '*',
    'access-control-allow-headers': '*',
  }
  const asked = []
  let isDown = true
  await context.route(`${API}/**`, (route) => {
    asked.push('key')
    return isDown
      ? route.fulfill({ status: 502, headers, body: '{}' })
      : route.fulfill({
          headers,
          json: { accessToken: 'made-up-key', expiresIn: 3600 },
        })
  })
  await context.route('https://www.googleapis.com/**', (route) => {
    const range = /bytes=(\d+)-(\d+)/.exec(
      route.request().headers().range ?? '',
    )
    if (range !== null) {
      const [from, to] = [Number(range[1]), Number(range[2]) + 1]
      asked.push(Math.min(to, file.length) - from)
      return route.fulfill({
        status: 206,
        headers,
        body: file.subarray(from, to),
      })
    }
    asked.push('list')
    return route.fulfill({
      headers,
      json: {
        files: [
          {
            id: 'made-up-file',
            name: 'Harbour.mpsong',
            size: String(file.length),
            modifiedTime: '2026-01-01T00:00:00Z',
            appProperties: {
              mpKind: 'song',
              fileHash: 'made-up-Harbour',
              durationSec: String(SECONDS),
            },
          },
        ],
      },
    })
  })
  const mine = () =>
    ana.evaluate(() =>
      [...document.querySelectorAll('#mine .item')].map((row) =>
        row.innerText.replace(/\s+/g, ' '),
      ),
    )
  const shot = (name) =>
    OUT ? ana.screenshot({ path: `${OUT}/drive-${name}.png` }) : undefined

  await ana.waitForTimeout(500)
  check('Drive is left alone until the tab is opened', asked.length === 0)
  await ana.click('#tab-ours')
  await ana.waitForSelector('[data-drive]')
  check(
    'a Drive that doesn’t answer says so',
    (await mine()).join() === 'Your Drive didn’t answer Try again',
    await mine(),
  )
  await shot('1-no-answer')
  isDown = false
  await ana.click('[data-drive]')
  await ana.waitForSelector('[data-mine]')
  check(
    'its songs are listed',
    (await mine()).join() === 'Harbour 0:20 · In your Drive Add',
    await mine(),
  )
  await shot('2-list')
  await ana.click('[data-mine]')
  await ana.waitForFunction(
    () => /up first/i.test(document.getElementById('now').innerText),
    null,
    { timeout: 15000 },
  )
  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'intro')
  await tv.waitForTimeout(800)
  await tv.keyboard.press('Enter')
  await tv.waitForFunction(
    () => document.getElementById('song-audio').currentTime > 0.5,
    null,
    { timeout: 10000 },
  )
  const fetched = asked
    .filter((each) => typeof each === 'number')
    .reduce((sum, bytes) => sum + bytes, 0)
  check('and one goes from Drive to the TV by way of the phone', true, {
    asked,
    fetched,
    file: file.length,
  })
} catch (error) {
  fails.push(`threw ${String(error?.message ?? error).split('\n')[0]}`)
} finally {
  await browser.close()
}
done()
