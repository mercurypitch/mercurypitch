// Party original-singer check: the artist's voice under the guest's, from a
// phone's song and an example song, by pointer, by a remote's arrows and from
// the host's phone. It checks that the button comes with the voice and only
// with it, that a press and the slider do what they show, that the voice keeps
// to the backing, and that the next song starts the same way.
// It needs the installed Chrome: Playwright's own Chromium can't decode AAC.
//
// Start the party server first (pnpm dev:party), then:
//   node workers/party-worker/scripts/original-check.mjs [out-dir]
// Prints one line per check and ends with ALL OK or FAILED; exits 1 on a failure.

import { readFileSync } from 'node:fs'
import { lineUp, joinPhone, launch, openTv, results, tone, waitScreen, writeLibrary, } from './check-kit.mjs'

const [OUT] = process.argv.slice(2)
const { check, done, fails } = results('original singer')
const SECONDS = 20
const wav = tone(SECONDS, 44100).toString('base64')
const clip = readFileSync(new URL('../public/party/tone.m4a', import.meta.url))

const browser = await launch('chrome')

const shot = async (page, name) => {
  if (OUT) await page.screenshot({ path: `${OUT}/original-${name}.png` })
}

/** What the TV shows of the original singer. */
const onTv = (tv) =>
  tv.evaluate(() => {
    const isShown = (id) => document.getElementById(id).offsetWidth > 0
    return {
      button: isShown('pill-original'),
      lit: document
        .getElementById('pill-original')
        .className.includes('is-lit'),
      slider: isShown('original-slider'),
      knob: document.getElementById('original-knob').style.left,
      arrows: document.body.className.includes('is-sliding'),
    }
  })
/** And the phone. */
const onPhone = (phone) =>
  phone.evaluate(() => {
    const button = document.querySelector('[data-act="original"]')
    const slider = document.getElementById('original-level')
    return {
      button: button === null ? null : button.getAttribute('aria-pressed'),
      slider: slider === null ? null : Number(slider.value),
    }
  })

async function party({ voice, guests = 0 }) {
  const { page: tv, session } = await openTv(browser, {
    width: 1920,
    height: 1080,
    query: '?debug=1',
    fails,
  })
  await tv.route('**/demo/*/instrumental.m4a', (route) =>
    route.fulfill({ contentType: 'audio/wav', body: tone(SECONDS, 44100) }),
  )
  await tv.route('**/demo/*/vocal.m4a', (route) =>
    route.fulfill({
      contentType: 'audio/mp4',
      headers: { 'access-control-allow-origin': '*' },
      body: clip,
    }),
  )
  const { page: ana } = await joinPhone(browser, session.code, 'Ana', { fails })
  await ana.setViewportSize({ width: 390, height: 844 })
  const others = []
  for (let n = 0; n < guests; n += 1)
    others.push(
      (await joinPhone(browser, session.code, `Ben${n}`, { fails })).page,
    )
  if (voice !== undefined) {
    await ana.evaluate(writeLibrary, {
      titles: ['Harbour', 'Lantern'],
      seconds: SECONDS,
      wav,
      voice: voice ? wav : undefined,
    })
    await ana.reload()
  }
  await ana.click('#tab-ours')
  const log = () =>
    ana.evaluate(() => document.getElementById('tvlog-lines').textContent)
  /** Adds a song of Ana's own, and waits until the TV has it. */
  const add = async (n) => {
    await ana.click(`[data-mine="made-up-fingerprint-${n}"]`)
    await ana.waitForFunction(
      (count) =>
        (
          document
            .getElementById('tvlog-lines')
            .textContent.match(/phone song here/g) ?? []
        ).length === count,
      n + 1,
      { timeout: 20000 },
    )
  }
  return { tv, ana, others, log, add }
}

const until = async (read, test, ms = 8000) => {
  const end = Date.now() + ms
  let last = await read()
  while (!test(last) && Date.now() < end) {
    await new Promise((resolve) => setTimeout(resolve, 100))
    last = await read()
  }
  return last
}

/** Pointer on the TV, the host's phone, and the next song. */
async function byPointer() {
  const { tv, ana, others, log, add } = await party({ voice: true, guests: 1 })
  await add(0)
  await add(1)
  await tv.keyboard.press('Enter')
  // The pointer keeps the buttons on show: they hide 4 s after a key, and the
  // card before the song can take longer.
  const rest = await until(
    async () => {
      await tv.mouse.move(960, 600 + (Date.now() % 9))
      return onTv(tv)
    },
    (is) => is.button,
  )
  check(
    'a phone’s song: the button is there, and the voice is off',
    rest.button && !rest.slider,
    rest,
  )
  const off = await until(
    () => onPhone(ana),
    (is) => is.button !== null,
  )
  check(
    'and on the host’s phone',
    off.button === 'false' && off.slider === null,
    off,
  )
  check('and on no other phone', (await onPhone(others[0])).button === null)
  await tv.waitForTimeout(1500)
  await tv.mouse.move(960, 600)
  await shot(tv, 'tv-1-at-rest')
  await shot(ana, 'phone-1-off')

  await tv.click('#pill-original')
  const on = await until(
    () => onTv(tv),
    (is) => is.slider,
  )
  check(
    'one press turns it on, with the slider in the middle',
    on.slider && on.knob === '50%',
    on,
  )
  const sings = await until(log, (text) =>
    /original singer 50, off by/.test(text),
  )
  check(
    'it is heard',
    /original singer 50, off by/.test(sings),
    sings.match(/original singer on[^\n]*/)?.[0],
  )
  await tv.click('[data-action="level-30"]')
  await until(
    () => onPhone(ana),
    (is) => is.slider === 30,
  )
  check(
    'one press on the slider moves it, on the phone too',
    (await onPhone(ana)).slider === 30,
    await onPhone(ana),
  )
  await tv.mouse.move(960, 600)
  await shot(tv, 'tv-2-slider')
  await shot(ana, 'phone-2-on')

  const box = await ana.locator('#original-level').boundingBox()
  const button = await ana.locator('[data-act="original"]').boundingBox()
  check(
    'a finger’s size on the phone',
    Math.min(box.height, button.height, button.width) >= 44,
    [box, button],
  )
  await ana.locator('#original-level').fill('80')
  const moved = await until(
    () => onTv(tv),
    (is) => parseFloat(is.knob) > 80,
  )
  check(
    'the phone moves the TV’s',
    Math.abs(parseFloat(moved.knob) - 83.3) < 0.1,
    moved,
  )

  await ana.click('[data-act="pause"]')
  await ana.waitForSelector('[data-act="resume"]')
  await tv.waitForTimeout(700)
  await ana.click('[data-act="resume"]')
  await ana.waitForSelector('[data-act="pause"]')
  await tv.waitForFunction(
    () =>
      /Lantern/.test(
        document.querySelector('[data-at="stage"] .q-song')?.textContent,
      ),
    null,
    { timeout: 40000 },
  )
  const next = await until(
    () => onTv(tv),
    (is) => is.button && is.lit,
    15000,
  )
  check(
    'the next song starts with it on, as loud, and the slider closed',
    next.lit && !next.slider && Math.abs(parseFloat(next.knob) - 83.3) < 0.1,
    next,
  )
  await until(
    log,
    (text) => (text.match(/original singer on/g) ?? []).length === 2,
  )
  await tv.waitForTimeout(2500)
  const lines = await log()
  const off_by = [...lines.matchAll(/off by (-?\d+) ms, moved (\d+)x/g)].map(
    (found) => [Number(found[1]), Number(found[2])],
  )
  check(
    'and it kept to the backing',
    off_by.length > 5 &&
      off_by.every(([ms, moves]) => Math.abs(ms) <= 30 && moves === 0),
    off_by,
  )
  await ana.click('[data-act="original"]')
  const last = await until(
    () => onTv(tv),
    (is) => !is.lit,
  )
  check(
    'the phone turns it off',
    last.button && !last.lit && !last.slider,
    last,
  )
  await ana.click('[data-act="original"]')
  const fromPhone = await until(
    () => onTv(tv),
    (is) => is.lit,
  )
  check(
    'the phone turning it on leaves the TV’s slider closed',
    fromPhone.lit && !fromPhone.slider,
    fromPhone,
  )
}

/** A remote that only has keys. */
async function byArrows() {
  const { tv, ana, add } = await party({ voice: true })
  await add(0)
  await tv.keyboard.press('Enter')
  await until(
    () => onTv(tv),
    (is) => is.button,
  )
  await tv.waitForTimeout(700)
  await tv.keyboard.press('ArrowLeft')
  const on = await until(
    () => onTv(tv),
    (is) => is.slider,
  )
  check(
    'the left arrow turns it on and has the slider',
    on.slider && on.arrows,
    on,
  )
  for (const key of ['ArrowRight', 'ArrowRight', 'ArrowLeft', 'ArrowRight'])
    await tv.keyboard.press(key)
  const level = await onTv(tv)
  check(
    'the arrows move it, and skip nothing',
    Math.abs(parseFloat(level.knob) - 72.2) < 0.1 &&
      /Harbour/.test((await lineUp(tv)).at.stage?.song),
    level,
  )
  await shot(tv, 'tv-3-arrows')
  await tv.keyboard.press('ArrowUp')
  check(
    'across, they leave it',
    !(await onTv(tv)).arrows &&
      (await tv.evaluate(() => document.body.className.includes('is-wide'))),
  )
  await tv.keyboard.press('ArrowUp')
  await tv.waitForTimeout(300)
  await shot(tv, 'tv-4-beside-queue')
  await tv.keyboard.press('ArrowLeft')
  const besideQr = await tv.evaluate(() => {
    const qr = document.querySelector('.side-join').getBoundingClientRect()
    const items = [
      ...document.querySelectorAll(
        '#controls .pill, #original-slider, .slider-keys-pill',
      ),
    ]
      .filter((el) => el.offsetWidth > 0)
      .map((el) => el.getBoundingClientRect())
    return {
      maxRight: Math.round(Math.max(...items.map((r) => r.right))),
      qrLeft: Math.round(qr.left),
    }
  })
  check(
    'beside the queue, the open slider stays to the left of the QR code',
    besideQr.maxRight <= besideQr.qrLeft,
    besideQr,
  )
  await tv.keyboard.press('Enter')
  const kept = await until(
    () => onTv(tv),
    (is) => !is.slider,
  )
  check(
    'OK keeps it and closes the slider, and the song goes on',
    kept.button &&
      kept.lit &&
      !kept.slider &&
      (await ana.locator('[data-act="pause"]').count()) === 1,
    kept,
  )
  await tv.keyboard.press('Enter')
  await ana.waitForSelector('[data-act="resume"]', { timeout: 5000 })
  check('after that OK is Pause again', true)
}

/** A phone page from before, which sends the backing alone. */
async function withoutVoice() {
  const { tv, ana, log, add } = await party({ voice: false })
  await add(0)
  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'playing')
  await until(log, (text) => /it sounds, as/.test(text))
  await tv.waitForTimeout(1500)
  check(
    'a song without the voice plays as before, without a button',
    !(await onTv(tv)).button && (await onPhone(ana)).button === null,
  )
  await tv.keyboard.press('ArrowLeft')
  await tv.waitForTimeout(300)
  check(
    'and the left arrow does nothing',
    (await onPhone(ana)).button === null &&
      (await tv.evaluate(() =>
        document.body.className.includes('screen-playing'),
      )),
  )
}

/** An example song has its voice on the web, and a video has none. */
async function fromTheWeb() {
  const { tv, ana } = await party({})
  await ana.click('#examples button')
  await tv.keyboard.press('Enter')
  // The TV puts its buttons away while nobody moves the pointer.
  let aside = 0
  const song = await until(
    async () => {
      aside = 10 - aside
      await tv.mouse.move(960 + aside, 600)
      return onTv(tv)
    },
    (is) => is.button,
    15000,
  )
  check('an example song has the button too', song.button, song)
  await ana.click('#tab-youtube')
  await ana.fill('#add-input', 'https://youtu.be/dQw4w9WgXcQ')
  await ana.click('#add-button')
  await ana.waitForFunction(
    () => document.querySelectorAll('#queue .item').length === 1,
  )
  await ana.click('[data-act="skip"]')
  await ana.click('[data-act="skip"]')
  await tv.waitForFunction(
    () =>
      document.body.className.includes('screen-playing') &&
      !document.body.className.includes('is-song'),
    null,
    { timeout: 20000 },
  )
  await tv.waitForTimeout(500)
  check(
    'a YouTube video has none',
    !(await onTv(tv)).button && (await onPhone(ana)).button === null,
  )
}

try {
  const all = await Promise.allSettled([
    byPointer(),
    byArrows(),
    withoutVoice(),
    fromTheWeb(),
  ])
  for (const { reason } of all)
    if (reason !== undefined)
      fails.push(
        `threw ${String(reason.message).split('\n').slice(0, 2).join(' ')}`,
      )
} finally {
  await browser.close()
  done()
}
