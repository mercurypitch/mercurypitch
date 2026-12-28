// Party song check: a song of ours from a phone to the TV's own stage. It
// checks that the stage loads only when it is needed, that the lane moves with
// the sound, pause from both sides, full screen and the queue beside it, a
// YouTube song after it, a browser that refuses to start the sound, a song
// whose sound never comes, and a TV that is refused a party at first.
//
// Start the party server first (pnpm dev:party), then:
//   node workers/party-worker/scripts/tv-song-check.mjs <out-dir> [width] [height] [noshots]
// Prints one line per check and ends with ALL OK or FAILED; exits 1 on a failure.
//
// The sound is a tone made here: Playwright's Chromium has no AAC decoder.

import { BASE, joinPhone, launch, openTv, results, tone, waitScreen, } from './check-kit.mjs'

const [OUT, w = '1920', h = '1080', shots] = process.argv.slice(2)
const [W, H] = [Number(w), Number(h)]
const { check, done, fails } = results(`song ${W}x${H}`)

/** A TV whose first try gets no party. It asks again by itself. */
async function refusedTv() {
  const context = await browser.newContext({
    viewport: { width: W, height: H },
  })
  let refused = false
  await context.route('**/api/party', (route) => {
    if (refused) return route.continue()
    refused = true
    return route.fulfill({ status: 429, body: '{}' })
  })
  await context.route('**/iframe_api', (route) => route.abort())
  const page = await context.newPage()
  await page.goto(`${BASE}/tv`)
  await waitScreen(page, 'error')
  await waitScreen(page, 'welcome')
  await context.close()
}

const browser = await launch()
const second = refusedTv().then(
  () => null,
  (error) => String(error.message).split('\n')[0],
)
try {
  const {
    page: tv,
    context,
    session,
  } = await openTv(browser, {
    width: W,
    height: H,
    fails,
  })
  const sound = tone(40)
  let noSound = false
  // With ranges, or the browser could not seek in it.
  await context.route('**/instrumental.m4a', (route) => {
    if (noSound) return route.fulfill({ status: 404, body: '' })
    const range = /bytes=(\d+)-(\d*)/.exec(
      route.request().headers().range ?? '',
    )
    const from = Number(range?.[1] ?? 0)
    const to = Number(range?.[2] || sound.length - 1)
    return route.fulfill({
      status: 206,
      headers: {
        'Content-Type': 'audio/wav',
        'Accept-Ranges': 'bytes',
        'Content-Range': `bytes ${from}-${to}/${sound.length}`,
      },
      body: sound.subarray(from, to + 1),
    })
  })
  const asked = []
  tv.on('request', (request) => asked.push(new URL(request.url()).pathname))
  const { page: ana } = await joinPhone(browser, session.code, 'Ana', { fails })
  const shot = async (page, name) => {
    if (shots !== 'noshots' && OUT)
      await page.screenshot({ path: `${OUT}/song-${W}-${name}.png` })
  }
  const added = (phone) =>
    phone.waitForFunction(
      () => /^Added/.test(document.getElementById('add-status').textContent),
      null,
      { timeout: 15000 },
    )

  check(
    'the TV loads no stage before a song needs it',
    !asked.includes('/party/build/stage.js'),
  )

  // The phone: three songs with their credits, one tap each.
  await ana.click('#tab-ours')
  const offered = await ana.evaluate(() =>
    [...document.querySelectorAll('#examples .item')].map((row) => ({
      who: row.querySelector('.who').textContent,
      license: row.querySelector('.license').textContent,
      link: Math.round(row.querySelector('a').getBoundingClientRect().height),
      tap: Math.round(
        row.querySelector('button').getBoundingClientRect().height,
      ),
      fits:
        document.documentElement.scrollWidth <= window.innerWidth &&
        row.getBoundingClientRect().right <= window.innerWidth,
    })),
  )
  check(
    'phone: three songs with artist and licence',
    offered.length === 3 &&
      offered.every(
        (song) =>
          /^Josh Woodward · \d:\d\d$/.test(song.who) &&
          song.license === 'CC BY 4.0' &&
          song.tap >= 44 &&
          song.link >= 44 &&
          song.fits,
      ),
    offered,
  )
  await ana.click('[data-song="josephine"]')
  await added(ana)
  await shot(ana, 'phone')
  const taken = await ana.evaluate(() => {
    const button = document.querySelector('[data-song="josephine"]')
    return { off: button.disabled, label: button.textContent }
  })
  check('phone: a song in the party can’t be added twice', taken.off, taken)
  await ana.click('[data-song="nothing-in-the-dark"]')
  await ana.waitForFunction(
    () => document.querySelectorAll('#queue .item:not(.empty)').length === 1,
  )
  await ana.click('#tab-youtube')
  await ana.fill('#add-input', 'https://youtu.be/jNQXAC9IVRw')
  await ana.click('#add-button')
  await added(ana)

  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'intro')
  const intro = await tv.evaluate(() => ({
    singer: document.getElementById('intro-singer').textContent,
    title: document.getElementById('intro-title').textContent,
    by: document.getElementById('intro-by').textContent,
  }))
  check(
    'intro: singer, song and credit',
    intro.singer === 'Ana' &&
      /Josephine$/.test(intro.title) &&
      intro.by === 'Josh Woodward · CC BY 4.0',
    intro,
  )
  await shot(tv, '1-intro')
  await tv.waitForTimeout(800)
  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'playing')

  /** What the TV shows and plays, with a print of the stage's picture. */
  const look = () =>
    tv.evaluate(() => {
      const box = (id) => {
        const r = document.getElementById(id).getBoundingClientRect()
        return [r.left, r.top, r.right, r.bottom].map(Math.round)
      }
      const canvas = document.getElementById('song-stage')
      const small = document.createElement('canvas')
      small.width = 96
      small.height = 54
      const ctx = small.getContext('2d')
      if (canvas.width > 0) ctx.drawImage(canvas, 0, 0, 96, 54)
      const audio = document.getElementById('song-audio')
      return {
        body: document.body.className,
        stage: box('song-stage'),
        video: box('player'),
        controls: box('controls'),
        ok: document.getElementById('pill-ok-label').textContent,
        time: audio.currentTime,
        paused: audio.paused,
        print: [...ctx.getImageData(0, 0, 96, 54).data],
        // The middle dot of the count-in (stage/party-paint.ts).
        dot:
          canvas.width > 0
            ? [
                ...canvas
                  .getContext('2d')
                  .getImageData(
                    Math.round(canvas.width / 2),
                    Math.round(canvas.height * 0.6738),
                    1,
                    1,
                  ).data,
              ].slice(0, 3)
            : [],
      }
    })
  const brief = ({ print, ...rest }) => rest
  const moved = (a, b) =>
    a.print.filter((value, n) => Math.abs(value - b.print[n]) > 12).length
  await tv.waitForFunction(
    () => document.getElementById('song-audio').currentTime > 0.2,
    null,
    { timeout: 8000 },
  )
  const first = await look()
  check(
    'our stage opens over the whole screen, YouTube’s player is away',
    first.body.includes('is-song is-wide') &&
      first.stage.slice(0, 3).join() === `0,0,${W}` &&
      first.stage[3] >= H * 0.93 &&
      first.video.join() === '0,0,0,0' &&
      asked.includes('/party/build/stage.js') &&
      asked.includes('/party/build/songs/josephine.json'),
    brief(first),
  )
  // The stage keeps 5% free at its own foot, and so does the page.
  check(
    'the buttons lie below the lyrics, inside the safe area',
    first.controls[1] >= first.stage[3] * 0.95 &&
      first.controls[3] <= H * 0.951,
    { stage: first.stage, controls: first.controls },
  )
  await shot(tv, '2-opening')

  // Two dots are lit 1.6 seconds before the first line, one just before it.
  const dotAt = async (time) => {
    await tv.evaluate((to) => {
      document.getElementById('song-audio').currentTime = to
    }, time)
    await tv.waitForTimeout(350)
    return (await look()).dot
  }
  const two = await dotAt(9.8)
  await shot(tv, '2-count-in')
  const one = await dotAt(10.9)
  check('three dots count the first line in', two[0] > 200 && one[0] < 120, {
    two,
    one,
  })

  // Into the first line, sung from 0:11.7.
  await tv.evaluate(() => {
    document.getElementById('song-audio').currentTime = 12.5
  })
  await tv.waitForTimeout(600)
  const early = await look()
  await shot(tv, '3-singing')
  await tv.waitForTimeout(900)
  const later = await look()
  check('the lane moves with the sound', moved(early, later) > 100, {
    moved: moved(early, later),
    from: early.time,
    to: later.time,
  })
  await tv.waitForTimeout(3200)
  const bare = await look()
  check(
    'the buttons go once the remote rests, and the stage stays where it is',
    bare.stage.join() === first.stage.join() && bare.controls[3] === 0,
    brief(bare),
  )
  await shot(tv, '4-bare')

  // Pause from the remote, resume from the phone, and the other way round.
  await tv.keyboard.press('Enter')
  await ana.waitForSelector('[data-act="resume"]', { timeout: 5000 })
  await tv.waitForTimeout(500)
  const still = await look()
  await tv.waitForTimeout(400)
  const stillToo = await look()
  check(
    'OK pauses: the sound and the lane stand still',
    still.paused && still.ok === 'Play' && moved(still, stillToo) === 0,
    brief(still),
  )
  await shot(tv, '5-paused')
  await ana.click('[data-act="resume"]')
  await tv.waitForFunction(
    () => !document.getElementById('song-audio').paused,
    null,
    { timeout: 5000 },
  )
  await ana.click('[data-act="pause"]')
  await tv.waitForFunction(
    () => document.getElementById('song-audio').paused,
    null,
    { timeout: 5000 },
  )
  check('the phone resumes and pauses it', true)
  await tv.keyboard.press('Enter')

  // The queue beside the stage.
  await tv.keyboard.press('ArrowUp')
  await tv.waitForTimeout(300)
  const beside = await look()
  check(
    '↑ brings the queue beside the stage, the buttons under it',
    !beside.body.includes('is-wide') &&
      beside.stage[2] <= W * 0.7 &&
      beside.controls[1] >= beside.stage[3],
    brief(beside),
  )
  await shot(tv, '6-queue')

  // The song ends, and YouTube's player takes the stage for the next one.
  await tv.evaluate(() => {
    document.getElementById('song-audio').currentTime = 39
  })
  await waitScreen(tv, 'score')
  await tv.keyboard.press('Enter')
  await tv.waitForFunction(
    () =>
      document.body.className.includes('screen-score') &&
      document.getElementById('score-act-label')?.textContent === 'Continue',
    null,
    { timeout: 5000 },
  )
  await tv.waitForTimeout(800)
  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'intro')
  await tv.waitForTimeout(800)
  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'playing')
  await tv.waitForTimeout(300)
  const next = await look()
  check(
    'the next song of ours keeps the queue where the remote left it',
    next.body.includes('is-song') && !next.body.includes('is-wide'),
    brief(next),
  )

  // A browser that wants a press before it makes a sound.
  await tv.keyboard.press('ArrowRight')
  await tv.keyboard.press('ArrowRight')
  await waitScreen(tv, 'intro')
  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'playing')
  await tv.waitForTimeout(300)
  const video = await look()
  check(
    'a YouTube song after it shows YouTube’s player alone',
    !video.body.includes('is-song') &&
      video.stage.join() === '0,0,0,0' &&
      video.video[2] - video.video[0] > W * 0.5 &&
      video.paused,
    brief(video),
  )
  await tv.evaluate(() => {
    const audio = document.getElementById('song-audio')
    const play = audio.play
    audio.play = () => {
      audio.play = play
      return Promise.reject(new DOMException('No press', 'NotAllowedError'))
    }
  })
  await ana.click('#tab-ours')
  await ana.click('[data-song="goodbye-to-spring"]')
  await added(ana)
  await tv.keyboard.press('ArrowRight')
  await tv.keyboard.press('ArrowRight')
  await waitScreen(tv, 'intro')
  await tv.keyboard.press('Enter')
  await tv.waitForFunction(
    () => document.getElementById('pill-ok').className.includes('is-primary'),
    null,
    { timeout: 3000 },
  )
  await tv.waitForTimeout(800)
  await tv.keyboard.press('Enter')
  await tv.waitForFunction(
    () => document.getElementById('song-audio').currentTime > 0.1,
    null,
    { timeout: 5000 },
  )
  check('a refused start asks for one press, and the press plays it', true)

  // The sound never comes: the party moves on and says so.
  noSound = true
  await ana.click('[data-song="josephine"]')
  await added(ana)
  await tv.keyboard.press('ArrowRight')
  await tv.keyboard.press('ArrowRight')
  await waitScreen(tv, 'intro')
  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'idle')
  const told = await tv.evaluate(
    () => document.getElementById('hint-text').textContent,
  )
  check(
    'a song whose sound is missing is skipped with a reason',
    /^Skipped “.*Josephine”: its sound didn’t load/.test(told),
    told,
  )
  const stayed = await second
  check(
    'a TV refused at first gets its party by itself',
    stayed === null,
    stayed,
  )
} catch (error) {
  fails.push(`threw ${String(error?.message ?? error).split('\n')[0]}`)
} finally {
  await browser.close()
}
done()
