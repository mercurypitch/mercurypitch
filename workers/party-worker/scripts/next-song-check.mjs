// Party next-song check: two songs from a phone and a YouTube video. When the
// video is skipped, or has played to its end, the next song comes on by itself.
// And when the phone can't reach the TV, the TV calls the next singer up all
// the same, says why the song isn't there, and starts it once it is.
//
// Start the party server first (pnpm dev:party), then:
//   node workers/party-worker/scripts/next-song-check.mjs [out-dir]
// Prints one line per check and ends with ALL OK or FAILED; exits 1 on a failure.

import { joinPhone, launch, openTv, results, songFile, waitScreen, } from './check-kit.mjs'

const [OUT] = process.argv.slice(2)
const { check, done, fails } = results('next song')
const VIDEO = 'https://youtu.be/dQw4w9WgXcQ'

/** In a phone's page, before its own scripts: while window.linksBlocked is
 * set, it finds no way to the TV, as behind a VPN. */
function blockableLinks() {
  const Native = window.RTCPeerConnection
  window.linksBlocked = false
  window.RTCPeerConnection = class extends Native {
    constructor(config) {
      super(
        window.linksBlocked
          ? { iceServers: [], iceTransportPolicy: 'relay' }
          : config,
      )
    }
  }
}

const text = (page, id) =>
  page.evaluate(
    (of) => document.getElementById(of).innerText.replace(/\s+/g, ' ').trim(),
    id,
  )

/** A TV, and a phone that adds two songs of its own and a video. */
async function evening(browser, name, { videoFirst, blocked }) {
  const size = { width: 1920, height: 1080 }
  const { page: tv, session } = await openTv(browser, { ...size, fails })
  const { page: ana } = await joinPhone(browser, session.code, name, {
    fails,
    prepare: blockableLinks,
  })
  await ana.evaluate((set) => (window.linksBlocked = set), blocked)
  const added = async (title) => {
    await ana.waitForFunction(
      (what) =>
        document.getElementById('add-status').textContent.includes(what),
      `Added “${title}`,
      { timeout: 15000 },
    )
  }
  const addVideo = async () => {
    await ana.click('#tab-youtube')
    await ana.fill('#add-input', VIDEO)
    await ana.click('#add-button')
    await added('')
  }
  if (videoFirst) await addVideo()
  await ana.click('#tab-ours')
  for (const title of ['Harbour', 'Lantern']) {
    await ana.setInputFiles('#song-file', songFile(title, 16))
    await added(title)
  }
  if (!videoFirst) await addVideo()
  const plays = async (title, timeout = 20000) => {
    const isOn = await tv
      .waitForFunction(
        (what) =>
          document.body.className.includes('screen-playing') &&
          document.getElementById('now').textContent.includes(what),
        title,
        { timeout },
      )
      .then(
        () => true,
        () => false,
      )
    return isOn || (await tv.evaluate(() => document.body.innerText))
  }
  const start = async () => {
    await tv.keyboard.press('Enter')
    await waitScreen(tv, 'intro')
    await tv.keyboard.press('Enter')
    await tv.waitForFunction(() =>
      document.body.className.includes('screen-playing'),
    )
  }
  const skip = async () => {
    await tv.keyboard.press('ArrowRight')
    await tv.waitForTimeout(150)
    await tv.keyboard.press('ArrowRight')
  }
  return { tv, ana, plays, start, skip }
}

/** The way it should be: every song has come over before its turn. */
async function throughTheQueue(browser, name, how) {
  const { tv, plays, start, skip } = await evening(browser, name, {
    videoFirst: true,
    blocked: false,
  })
  await start()
  if (how === 'skipped') await skip()
  else await tv.evaluate(() => window.__end())
  const first = await plays('Harbour')
  check(`the video ${how}: the next song comes on by itself`, first === true, {
    first,
  })
  // It plays to its own end, and the one after it comes on as well.
  const second = await plays('Lantern', 40000)
  check(`the video ${how}: and so does the one after it`, second === true, {
    second,
  })
}

/** The phone can't reach the TV. */
async function withoutAWay(browser) {
  const { tv, ana, plays, start, skip } = await evening(browser, 'Mia', {
    videoFirst: false,
    blocked: true,
  })
  const shot = async (page, name) => {
    if (OUT) await page.screenshot({ path: `${OUT}/next-song-${name}.png` })
  }
  await start()
  check('the video plays while the songs are on the phone', true)
  await skip()
  await waitScreen(tv, 'waiting')
  await tv.waitForFunction(
    () =>
      document.getElementById('waiting-line').textContent ===
      'This TV can’t reach Mia’s phone',
    null,
    { timeout: 40000 },
  )
  const card = {
    singer: await text(tv, 'waiting-singer'),
    title: await text(tv, 'waiting-title'),
    help: await text(tv, 'waiting-help'),
    next: await text(tv, 'next'),
    controls: await text(tv, 'controls'),
  }
  check(
    'then the TV calls up the next singer and says why there is no song',
    card.singer === 'Mia' &&
      card.title === 'Harbour' &&
      /same Wi-Fi, without a VPN/.test(card.help) &&
      /Lantern/.test(card.next) &&
      !/Harbour/.test(card.next) &&
      /Try now/.test(card.controls) &&
      /Skip/.test(card.controls),
    card,
  )
  const layout = await tv.evaluate(() => {
    const box = (id) => document.getElementById(id).getBoundingClientRect()
    const [line, help, side, hint] = [
      box('waiting-line'),
      box('waiting-help'),
      document.querySelector('.side').getBoundingClientRect(),
      box('hint'),
    ]
    return {
      inOrder: line.bottom <= help.top && help.bottom <= hint.top,
      besideTheQueue: help.right <= side.left && line.right <= side.left,
      joinCode: box('qr-side').width > 0,
    }
  })
  check(
    'with the code to join beside it, and nothing over anything',
    Object.values(layout).every(Boolean),
    layout,
  )
  await shot(tv, '1-cant-reach')
  const row = await text(ana, 'queue')
  check(
    'the phone says it too',
    /can’t reach this phone\. Put both on the same Wi-Fi/.test(row),
    row,
  )
  await shot(ana, '2-phone')
  await tv.keyboard.press('Enter')
  await tv.waitForFunction(
    () =>
      document.getElementById('waiting-line').textContent ===
      'Coming from Mia’s phone',
    null,
    { timeout: 5000 },
  )
  check('OK on the TV tries again', true)
  await shot(tv, '3-trying')

  // The VPN is off now. Nobody presses anything any more.
  await ana.evaluate(() => (window.linksBlocked = false))
  const isOn = await plays('Harbour', 60000)
  check(
    'once there is a way, the song comes and starts by itself',
    isOn === true,
    {
      isOn,
    },
  )
  const phone = await text(ana, 'queue')
  check(
    'and the phone no longer complains',
    !/reach|different networks/.test(phone),
    phone,
  )
}

/** A song that won't come can be taken off from the TV. */
async function skipped(browser) {
  const { tv, start, skip } = await evening(browser, 'Ivo', {
    videoFirst: false,
    blocked: true,
  })
  await start()
  await skip()
  await waitScreen(tv, 'waiting')
  await skip()
  await tv.waitForFunction(
    () => document.getElementById('waiting-title').textContent === 'Lantern',
    null,
    { timeout: 5000 },
  )
  await skip()
  await waitScreen(tv, 'idle')
  check('a song that won’t come can be skipped, to the empty stage', true)
}

const browser = await launch()
const parts = [
  () => throughTheQueue(browser, 'Ana', 'skipped'),
  () => throughTheQueue(browser, 'Ben', 'played to its end'),
  () => withoutAWay(browser),
  () => skipped(browser),
]
for (const outcome of await Promise.allSettled(parts.map((part) => part())))
  if (outcome.status === 'rejected')
    fails.push(`threw ${String(outcome.reason).split('\n')[0]}`)
await browser.close()
done()
