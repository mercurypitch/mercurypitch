// Party next-song check: two songs from a phone and a YouTube video. When the
// video is skipped, or has played to its end, the next song comes on by itself.
// When the phone can't reach the TV, or sleeps, the TV calls the next singer up
// all the same, says why the song isn't there, and starts it once it is. With
// the TV's page open twice, the party is in one of them, and behind another
// page nothing starts.
//
// Start the party server first (pnpm dev:party), then:
//   node workers/party-worker/scripts/next-song-check.mjs [out-dir]
// Prints one line per check and ends with ALL OK or FAILED; exits 1 on a failure.

import { lineUp, BASE, joinPhone, launch, openTv, results, songFile, turnPage, waitScreen, } from './check-kit.mjs'

const [OUT] = process.argv.slice(2)
const { check, done, fails } = results('next song')
const VIDEO = 'https://youtu.be/dQw4w9WgXcQ'

/** In a phone's page, before its own scripts: while window.linksBlocked is
 * set, it finds no way to the TV, as behind a VPN. */
function blockableLinks() {
  const Native = window.RTCPeerConnection
  const NativeSocket = window.WebSocket
  window.WebSocket = class extends NativeSocket {
    constructor(url) {
      super(url)
      window.socket = this
    }
  }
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

/** Locked, a phone's page stands still while its connection stays open. */
const sleep = (page, ms) =>
  page.evaluate((time) => {
    setTimeout(() => {
      const end = Date.now() + time
      while (Date.now() < end);
    }, 0)
  }, ms)

/** Notes every word of the waiting screen from now on, in window.cards. */
const watchCards = (tv) =>
  tv.evaluate(() => {
    window.cards = []
    setInterval(() => {
      if (!document.body.className.includes('screen-waiting')) return
      const card = ['title', 'line', 'help']
        .map((part) => document.getElementById(`waiting-${part}`).textContent)
        .join(' / ')
      if (window.cards.at(-1) !== card) window.cards.push(card)
    }, 50)
  })

const text = (page, id) =>
  page.evaluate(
    (of) => document.getElementById(of).innerText.replace(/\s+/g, ' ').trim(),
    id,
  )

/** The first in line there, and what stands over them. */
const nextInLine = async (tv) => {
  const { at, next } = await lineUp(tv)
  return `${next} ${at[1]?.name} ${at[1]?.song}`
}

/** What someone at the TV does, and sees. */
function remoteOf(tv) {
  return {
    async start() {
      await tv.keyboard.press('Enter')
      await waitScreen(tv, 'intro')
      await tv.waitForTimeout(800)
      await tv.keyboard.press('Enter')
      await waitScreen(tv, 'playing')
    },
    async skip() {
      await tv.keyboard.press('ArrowRight')
      await tv.waitForTimeout(150)
      await tv.keyboard.press('ArrowRight')
    },
    /** True, or what the TV shows instead. */
    plays: (title, timeout = 20000) =>
      tv
        .waitForFunction(
          (what) =>
            document.body.className.includes('screen-playing') &&
            document
              .querySelector('[data-at="stage"] .q-song')
              ?.textContent.includes(what),
          title,
          { timeout },
        )
        .then(
          () => true,
          () => tv.evaluate(() => document.body.innerText),
        ),
    says: (line, timeout) =>
      tv.waitForFunction(
        (what) => document.getElementById('waiting-line').textContent === what,
        line,
        { timeout },
      ),
  }
}

/** A TV, and a phone that adds two songs of its own and a video. */
async function evening(browser, name, { videoFirst, blocked }) {
  const size = { width: 1920, height: 1080 }
  const {
    context,
    page: tv,
    session,
  } = await openTv(browser, {
    ...size,
    fails,
  })
  const { page: ana } = await joinPhone(browser, session.code, name, {
    fails,
    prepare: blockableLinks,
  })
  await ana.evaluate((set) => (window.linksBlocked = set), blocked)
  const added = (title) =>
    ana
      .waitForFunction(
        (what) =>
          document.getElementById('add-status').textContent.includes(what),
        `Added “${title}`,
        { timeout: 15000 },
      )
      .catch(async () => {
        throw new Error(
          `${name}, adding ${title}: ${await text(ana, 'add-status')}`,
        )
      })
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
  return { context, tv, ana, ...remoteOf(tv) }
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
  const first = await plays('Harbour', how === 'skipped' ? 20000 : 35000)
  check(`the video ${how}: the next song comes on by itself`, first === true, {
    first,
  })
  // It plays to its own end, and the one after it comes on as well.
  const second = await plays('Lantern', 40000)
  check(`the video ${how}: and so does the one after it`, second === true, {
    second,
  })
}

/** The TV's page is behind another one when a song is called up. */
async function behind(browser) {
  const { tv, ana, plays, start } = await evening(browser, 'Eva', {
    videoFirst: true,
    blocked: false,
  })
  const turn = (state) => turnPage(tv, state)
  await start()
  await turn('hidden')
  /** True, or what stands on the phone's stage card instead. */
  const phoneSays = (words) =>
    ana
      .waitForFunction(
        (source) => {
          const parts = ['now-main', 'now-video-lyrics']
            .map((id) => document.getElementById(id))
            .filter((el) => el !== null && !el.hidden)
            .map((el) => el.innerText)
          return new RegExp(source).test(
            parts.join(' ').replace(/\s+/g, ' ').trim(),
          )
        },
        words.source,
        { timeout: 5000 },
      )
      .then(
        () => true,
        () => text(ana, 'now-main'),
      )
  const shot = async (name) => {
    if (OUT) await ana.screenshot({ path: `${OUT}/next-song-${name}.png` })
  }
  // Whoever wants the video to go on would press the only button there is.
  const stopped =
    /^Paused .* You( You (are next|in about \d+ min|in under a minute))? The TV is showing something else\. Go back to the party there\.$/
  const paused = await phoneSays(stopped)
  check(
    'the phone says why the video stopped, and offers no button',
    paused === true,
    paused,
  )
  await shot('5-phone-background')
  // An older page of the phone may still offer it.
  await ana.evaluate(() => window.socket.send('{"t":"resume"}'))
  await tv.waitForTimeout(1500)
  const still = await phoneSays(stopped)
  check('and nothing starts there if it is pressed', still === true, still)
  await turn('visible')
  const goesOn = await phoneSays(
    /^You’re on .* You( You (are next|in about \d+ min|in under a minute))? Pause Skip( Lyrics on the TV Off Beside Below)?$/,
  )
  check('in front again, the video goes on by itself', goesOn === true, goesOn)

  /** A browser that calls the page hidden while somebody uses the remote. */
  const pressed = async () => {
    await turn('hidden')
    await phoneSays(
      /^Paused .* You( You (are next|in about \d+ min|in under a minute))? The TV is showing something else/,
    )
    await tv.keyboard.press('Enter')
    await tv.waitForTimeout(1500)
    return phoneSays(
      /^You’re on .* You .*Pause Skip( (On|Lyrics on) the TV .*)?$/,
    )
  }
  const video = await pressed()
  check('whoever presses OK there sees the video', video === true, video)
  // YouTube's own buttons, under a TV's pointer.
  await tv.evaluate(() => window.__press('pause'))
  const byHand = await phoneSays(
    /^Paused .* You( You (are next|in about \d+ min|in under a minute))? Resume Skip( Lyrics on the TV Off Beside Below)?$/,
  )
  // As slow as a hand.
  await tv.waitForTimeout(400)
  await tv.evaluate(() => window.__press('play'))
  const andOn = await phoneSays(
    /^You’re on .* You( You (are next|in about \d+ min|in under a minute))? Pause Skip( Lyrics on the TV Off Beside Below)?$/,
  )
  check(
    'the phones hear of a press on YouTube’s own buttons',
    byHand === true && andOn === true,
    { byHand, andOn },
  )

  const itemId = await ana.getAttribute('#now [data-act="pause"]', 'data-id')
  await turn('hidden')
  // From an older page of a phone: whoever has the remote in hand sees the TV.
  await ana.evaluate(
    (skip) => window.socket.send(skip),
    JSON.stringify({ t: 'skip', itemId }),
  )
  await waitScreen(tv, 'intro')
  const upNow = await phoneSays(
    /^You’re up Harbour You The TV is showing something else/,
  )
  check('the phone says that its song waits, and why', upNow === true, upNow)
  await shot('6-phone-waits')
  await tv.waitForTimeout(7500)
  const screen = await tv.evaluate(() => document.body.className)
  check(
    'a song called up where nobody sees it waits',
    /screen-intro/.test(screen),
    screen,
  )
  await turn('visible')
  const isOn = await plays('Harbour')
  check('and starts once the page is in front', isOn === true, { isOn })

  const song = await pressed()
  check('whoever presses OK there hears the song', song === true, song)
}

/** The phone can't reach the TV. */
async function withoutAWay(browser) {
  const { tv, ana, plays, says, start, skip } = await evening(browser, 'Mia', {
    videoFirst: false,
    blocked: true,
  })
  const shot = async (page, name) => {
    if (OUT) await page.screenshot({ path: `${OUT}/next-song-${name}.png` })
  }
  await start()
  check('the video plays while the songs are on the phone', true)
  await watchCards(tv)
  await skip()
  await waitScreen(tv, 'waiting')
  await says('This TV can’t reach Mia’s phone', 20000)
  const card = {
    singer: await text(tv, 'waiting-singer'),
    title: await text(tv, 'waiting-title'),
    help: await text(tv, 'waiting-help'),
    next: await nextInLine(tv),
    controls: await text(tv, 'controls'),
  }
  check(
    'then the TV calls up the next singer and says why there is no song',
    card.singer === 'Mia' &&
      card.title === 'Harbour' &&
      /^Put Mia’s phone on this TV’s Wi-Fi/.test(card.help) &&
      /^Then Mia Lantern/i.test(card.next) &&
      /Try again/.test(card.controls) &&
      /Skip/.test(card.controls),
    card,
  )
  const layout = await tv.evaluate(() => {
    const box = (id) => document.getElementById(id).getBoundingClientRect()
    const [line, help, side, hint] = [
      box('waiting-line'),
      box('waiting-help'),
      document.querySelector('.q-flight.is-song').getBoundingClientRect(),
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
  // At the top, which even the smallest phone shows at once.
  await ana.setViewportSize({ width: 320, height: 568 })
  const words =
    /^The TV can’t reach this phone Put both on the same network.* Try again$/
  const row = await ana
    .waitForFunction(
      (source) =>
        new RegExp(source).test(
          document
            .getElementById('my-next')
            .innerText.replace(/\s+/g, ' ')
            .trim(),
        ),
      words.source,
      { timeout: 3000 },
    )
    .then(
      () => true,
      () => text(ana, 'my-next'),
    )
  const bottom = await ana.evaluate(
    () =>
      document.getElementById('my-next').getBoundingClientRect().bottom +
      window.scrollY,
  )
  check(
    'the phone says it too, at the top of its page',
    row === true && bottom < 568,
    { row, bottom },
  )
  await shot(ana, '2-phone-small')
  await ana.setViewportSize({ width: 390, height: 800 })
  await shot(ana, '2-phone')
  await tv.keyboard.press('Enter')
  await says('Coming from Mia’s phone', 5000)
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
  const cards = await tv.evaluate(() => window.cards)
  check(
    'the song the TV called up, all along',
    cards.length > 0 && cards.every((card) => card.startsWith('Harbour / ')),
    cards,
  )
  const phone = await text(ana, 'party')
  check(
    'and the phone no longer complains',
    !/reach|different networks/.test(phone),
    phone,
  )
}

/** A phone sleeps in a pocket, and the TV was reloaded: it has no song. */
async function asleep(browser) {
  const { tv, ana, plays, says, start, skip } = await evening(browser, 'Zoe', {
    videoFirst: true,
    blocked: false,
  })
  await sleep(ana, 26000)
  await tv.reload()
  await waitScreen(tv, 'welcome')
  await start()
  await skip()
  await says('Zoe’s phone isn’t answering', 20000)
  const help = await text(tv, 'waiting-help')
  check(
    'a phone that sleeps is said to, with no word about its Wi-Fi',
    help === 'Open the party page on it.',
    help,
  )
  const isOn = await plays('Harbour', 40000)
  check('and its song starts once it is awake', isOn === true, { isOn })
}

/** A song that won't come can be skipped from the TV. */
async function skipped(browser) {
  const { tv, ana, plays, says, start, skip } = await evening(browser, 'Ivo', {
    videoFirst: false,
    blocked: true,
  })
  const isUp = (title) =>
    tv.waitForFunction(
      (what) =>
        document.body.className.includes('screen-waiting') &&
        document.getElementById('waiting-title').textContent === what,
      title,
      { timeout: 5000 },
    )
  await start()
  await skip()
  await isUp('Harbour')
  await skip()
  await isUp('Lantern')
  await skip()
  await waitScreen(tv, 'idle')
  check('a song that won’t come can be skipped, to the empty stage', true)
  const played = await text(ana, 'played')
  check(
    'and is in the Played list, to be sung again',
    /Lantern.*Skipped.*Harbour.*Skipped/.test(played),
    played,
  )
  await tv.keyboard.press('Enter')
  await isUp('Lantern')
  await says('This TV can’t reach Ivo’s phone', 20000)
  check('OK on the empty stage brings it back', true)

  // The VPN goes off while a try hangs that knows only the old way.
  const unblock = () => ana.evaluate(() => (window.linksBlocked = false))
  await tv.waitForTimeout(5000)
  await unblock()
  await tv.keyboard.press('Enter')
  const soon = await tv
    .waitForFunction(
      () => document.body.className.includes('screen-intro'),
      null,
      { timeout: 7000 },
    )
    .then(
      () => true,
      () => text(tv, 'waiting'),
    )
  check('and OK brings the song as soon as there is a way', soon === true, soon)

  // Off with the VPN goes the phone's connection to the party, too.
  await ana.evaluate(() => (window.linksBlocked = true))
  await ana.click('[aria-label="Sing Harbour again"]')
  await ana.waitForFunction(() =>
    /Sending|Waiting/.test(document.getElementById('my-next').textContent),
  )
  await tv.waitForTimeout(5000)
  await unblock()
  await ana.evaluate(() => window.socket.close())
  const row = await ana
    .waitForFunction(
      () =>
        /^\s*1\s+Harbour\s+You\s*$/.test(
          document.getElementById('queue').innerText,
        ),
      null,
      { timeout: 7000 },
    )
    .then(
      () => true,
      () => text(ana, 'queue'),
    )
  check('and a phone that comes back sends it unasked', row === true, row)
  const isOn = await plays('Lantern')
  check('while the other one is sung', isOn === true, { isOn })
}

/** The TV's page once more, in another tab of the same browser. */
async function openTwice(browser) {
  const first = await evening(browser, 'Noa', {
    videoFirst: true,
    blocked: false,
  })
  await first.start()
  // A tab that opens lies in front of the older one, which pauses the party.
  await turnPage(first.tv, 'hidden')
  const page = await first.context.newPage()
  page.on('pageerror', (error) => fails.push(`tab error: ${error.message}`))
  await page.goto(`${BASE}/tv`)
  await waitScreen(first.tv, 'moved')
  const says = await text(first.tv, 'moved')
  check(
    'with the TV’s page open twice, the older one says where the party is',
    says === 'The party moved to another tab Bring it back here',
    says,
  )
  if (OUT) await first.tv.screenshot({ path: `${OUT}/next-song-4-moved.png` })
  const second = remoteOf(page)
  await waitScreen(page, 'welcome')
  await page.keyboard.press('Enter')
  const goesOn = await second.plays('')
  check('one OK, and the song goes on in the newer one', goesOn === true, {
    goesOn,
  })
  await second.skip()
  const isOn = await second.plays('Harbour')
  check('the songs come to the newer one', isOn === true, { isOn })

  await turnPage(page, 'hidden')
  await turnPage(first.tv, 'visible')
  await first.tv.keyboard.press('Enter')
  await waitScreen(page, 'moved')
  const isBack = await first.plays('Harbour')
  check('and one OK on the older one brings the party back', isBack === true, {
    isBack,
  })

  // The browser tells a page that goes that nobody sees it any more.
  await turnPage(first.tv, 'hidden')
  await first.tv.waitForTimeout(500)
  await first.tv.reload()
  await waitScreen(first.tv, 'welcome')
  await first.tv.keyboard.press('Enter')
  const isOnAgain = await first.plays('Harbour')
  check('after a reload one OK is enough too', isOnAgain === true, {
    isOnAgain,
  })
}

const browser = await launch()
const parts = [
  () => throughTheQueue(browser, 'Ana', 'skipped'),
  () => throughTheQueue(browser, 'Ben', 'played to its end'),
  () => behind(browser),
  () => withoutAWay(browser),
  () => asleep(browser),
  () => skipped(browser),
  () => openTwice(browser),
]
for (const outcome of await Promise.allSettled(parts.map((part) => part())))
  if (outcome.status === 'rejected')
    fails.push(`threw ${String(outcome.reason).split('\n')[0]}`)
await browser.close()
done()
