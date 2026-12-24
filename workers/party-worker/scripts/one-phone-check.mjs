// The TV page on a phone, and TV page and phone page in one browser: a phone
// runs only the tab in front, so such a party stands still.
//
// Start the party server first (pnpm dev:party), then:
//   node workers/party-worker/scripts/one-phone-check.mjs [out-dir]

import { BASE, joinPhone, launch, openTv, results, songFile, turnPage, } from './check-kit.mjs'

const OUT = process.argv[2]
const { check, done, fails } = results('one phone')
const HOST = new URL(BASE).host
const PHONE = {
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 2,
  ignoreHTTPSErrors: true,
}

const shoot = (page, name) =>
  OUT === undefined
    ? undefined
    : page.screenshot({ path: `${OUT}/one-phone-${name}.png` })
/** What it says, or nothing while it isn't there to see. */
const text = (page, id) =>
  page.evaluate((name) => {
    const part = document.getElementById(name)
    return part === null || part.offsetHeight === 0 ? '' : part.innerText
  }, id)
const savedParty = (page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('mp-party-tv')))

/** No way out of this phone, as when the page at the other end stands still. */
function cutOff() {
  const Native = window.RTCPeerConnection
  window.RTCPeerConnection = class extends Native {
    constructor() {
      super({ iceServers: [], iceTransportPolicy: 'relay' })
    }
  }
}

/** What stands on the card: too small, too narrow to hit, over the edge. */
const layout = (page) =>
  page.evaluate(() => {
    const parts = [...document.querySelectorAll('#phone-card *')].filter(
      (el) => el.closest('svg') === null && el.offsetHeight > 0,
    )
    return {
      small: parts.filter(
        (el) => parseFloat(getComputedStyle(el).fontSize) < 14,
      ).length,
      low: parts
        .filter((el) => /^(A|BUTTON)$/.test(el.tagName))
        .map((el) => Math.round(el.getBoundingClientRect().height)),
      out: parts.filter((el) => {
        const { left, top, right, bottom } = el.getBoundingClientRect()
        return (
          left < 0 ||
          top < 0 ||
          right > window.innerWidth ||
          bottom > window.innerHeight
        )
      }).length,
    }
  })

const browser = await launch()
try {
  const context = await browser.newContext(PHONE)
  let youTubes = 0
  await context.route('**/iframe_api', (route) => {
    youTubes += 1
    return route.abort()
  })
  await context.addInitScript(cutOff)
  const tv = await context.newPage()
  tv.on('pageerror', (error) => fails.push(`TV error: ${error.message}`))
  await tv.goto(`${BASE}/tv`)
  await tv.waitForTimeout(1500)
  const card = await text(tv, 'phone-card')
  check(
    '/tv on a phone says where it belongs',
    card.includes(`${HOST}/tv`),
    card,
  )
  check(
    'and starts no party, and no YouTube',
    (await savedParty(tv)) === null && youTubes === 0,
  )
  const upright = await layout(tv)
  await shoot(tv, '1-tv-page')
  // What a turned iPhone's browser leaves of the height.
  await tv.setViewportSize({ width: 844, height: 340 })
  const across = await layout(tv)
  await shoot(tv, '1-tv-page-across')
  await tv.setViewportSize(PHONE.viewport)
  check(
    'readable, and easy to hit, both ways round',
    [upright, across].every(
      ({ small, low, out }) =>
        small + out === 0 && low.length === 2 && low.every((px) => px >= 44),
    ),
    { upright, across },
  )

  await tv.click('#phone-card a')
  await tv.waitForURL(`${BASE}/party/`)
  check(
    'its button leads to the code, and to the address for the TV',
    (await text(tv, 'join')).includes(`${HOST}/tv`),
  )
  await shoot(tv, '2-join')
  await tv.goBack()
  // A small projector has a remote, no finger.
  await tv.focus('#phone-card-go')
  await tv.keyboard.press('Enter')
  await tv.waitForFunction(() => localStorage.getItem('mp-party-tv') !== null)
  const { code } = await savedParty(tv)
  check(
    'it can be the stage all the same',
    (await text(tv, 'phone-card')) === '' && youTubes === 1,
  )
  await tv.reload()
  await tv.waitForFunction(() =>
    document.getElementById('top').className.includes('is-online'),
  )
  check(
    'and stays it after a reload',
    (await text(tv, 'phone-card')) === '' &&
      (await savedParty(tv)).code === code,
  )

  // The same browser joins in a second tab, and that puts the TV page behind.
  const mia = await context.newPage()
  mia.on('pageerror', (error) => fails.push(`Mia error: ${error.message}`))
  await mia.goto(`${BASE}/P/${code}`)
  await mia.fill('#name-input', 'Mia')
  await mia.press('#name-input', 'Enter')
  await mia.click('#tab-ours')
  await mia.setInputFiles('#song-file', songFile('Harbour', 16))
  await mia.waitForFunction(() =>
    document.getElementById('my-turn').textContent.includes('next'),
  )
  const { page: ben } = await joinPhone(browser, code, 'Ben', { fails })
  const all = (page) => text(page, 'party')
  check(
    'nothing is wrong while it is in front',
    !/is the TV right now|something else/.test(await all(mia)),
  )
  await turnPage(tv, 'hidden')
  const says = (page, words) =>
    page
      .waitForFunction(
        (part) => document.getElementById('party').innerText.includes(part),
        words,
        { timeout: 5000 },
      )
      .then(
        () => true,
        () => false,
      )
  check(
    'behind the phone page, that page says why nothing plays',
    (await says(mia, 'This phone is the TV right now')) &&
      (await all(mia)).includes(`${HOST}/tv`),
    await all(mia),
  )
  check(
    'another phone hears that it is in the background',
    (await says(ben, 'The TV is showing something else')) &&
      !/This phone is/.test(await all(ben)),
    await all(ben),
  )
  // Until the phone has given up on the way to the TV.
  await mia.waitForTimeout(25000)
  const why = await text(mia, 'my-next')
  check('no network is to blame', !/network|Wi-Fi|answer|Try/.test(why), why)
  await shoot(mia, '3-behind')
  await shoot(ben, '3-another-phone')
  await turnPage(tv, 'visible')
  await mia.waitForFunction(
    () =>
      !/is the TV right now|something else/.test(
        document.getElementById('party').innerText,
      ),
    null,
    { timeout: 5000 },
  )
  check('in front again, the word is gone', true)

  // The smallest a TV's browser says it is.
  const small = await openTv(browser, { width: 960, height: 540, fails })
  check('a TV is not asked', (await text(small.page, 'phone-card')) === '')
  // On a computer both pages have a tab, and either can come to the front.
  const beside = await small.context.newPage()
  await beside.goto(`${BASE}/P/${small.session.code}`)
  await beside.fill('#name-input', 'Mia')
  await beside.press('#name-input', 'Enter')
  await turnPage(small.page, 'hidden')
  check(
    'and a computer is not told to use another device',
    (await says(beside, 'The TV is showing something else')) &&
      !/This phone is/.test(await all(beside)),
    await all(beside),
  )
} catch (error) {
  fails.push(error.message)
  console.log('stopped:', error.message)
}
await browser.close()
done()
