// Party sound-ways check: a phone's song on TVs whose browser refuses more and
// more. The first plays the file from memory, the second takes only a stream,
// the third only what the page decodes itself, and the last takes nothing. It
// checks that the song plays, pauses, goes on and ends on each, that the next
// song starts the way that worked, and what the party reads when none did.
// It needs the installed Chrome: Playwright's own Chromium can't decode AAC.
//
// Start the party server first (pnpm dev:party), then:
//   node workers/party-worker/scripts/sound-ways-check.mjs [out-dir]
// Prints one line per check and ends with ALL OK or FAILED; exits 1 on a failure.

import { joinPhone, launch, openTv, results, tone, writeLibrary, } from './check-kit.mjs'

const [OUT] = process.argv.slice(2)
const { check, done, fails } = results('sound ways')
const SECONDS = 24

/** Runs in the TV's page before its own scripts. `takes`: the ways it has. */
function refuse(takes) {
  const media = HTMLMediaElement.prototype
  const { set, get } = Object.getOwnPropertyDescriptor(media, 'src')
  const streams = new Set()
  const makeUrl = URL.createObjectURL
  URL.createObjectURL = (thing) => {
    const url = makeUrl.call(URL, thing)
    if (thing instanceof MediaSource) streams.add(url)
    return url
  }
  Object.defineProperty(media, 'src', {
    get,
    set(url) {
      const isFile = String(url).startsWith('blob:') && !streams.has(url)
      // What isn't there gives the same error 4 as the Philips TV did.
      set.call(this, isFile && !takes.includes('file') ? '/party/none' : url)
    },
  })
  if (!takes.includes('stream')) MediaSource.isTypeSupported = () => false
  if (!takes.includes('pieces'))
    BaseAudioContext.prototype.decodeAudioData = (_bytes, _done, failed) => {
      failed(new DOMException('Unable to decode audio data', 'EncodingError'))
      return undefined
    }
}

const browser = await launch('chrome')

async function partyOn(name, takes) {
  const {
    page: tv,
    session,
    context,
  } = await openTv(browser, {
    width: 1920,
    height: 1080,
    query: '?debug=1',
    fails,
    prepare: `(${refuse})(${JSON.stringify(takes)})`,
  })
  const phone = await joinPhone(browser, session.code, 'Ana', { fails })
  const ana = phone.page
  const wav = tone(SECONDS, 44100).toString('base64')
  await ana.evaluate(writeLibrary, {
    titles: ['Harbour', 'Lantern'],
    seconds: SECONDS,
    wav,
  })
  await ana.reload()
  await ana.click('#tab-ours')
  for (const n of [0, 1]) {
    await ana.click(`[data-mine="made-up-fingerprint-${n}"]`, {
      timeout: 15000,
    })
    await ana.waitForFunction(
      (count) => document.querySelectorAll('.trip').length === 0 && count >= 0,
      n,
      { timeout: 40000 },
    )
  }
  await ana.waitForFunction(
    () => /up first/i.test(document.getElementById('now').innerText),
    null,
    { timeout: 40000 },
  )
  const log = () =>
    ana.evaluate(() => document.getElementById('tvlog-lines').textContent)
  /** The newest thing the TV said about its song: way, position, length. */
  const now = async () => {
    const found = /song (\w+) t=([\d.]+)\/(\d+)s/.exec(await log())
    return found === null
      ? { way: '', at: 0, of: 0 }
      : { way: found[1], at: Number(found[2]), of: Number(found[3]) }
  }
  const until = async (test, ms) => {
    const end = Date.now() + ms
    let last = await now()
    while (!test(last) && Date.now() < end) {
      await tv.waitForTimeout(300)
      last = await now()
    }
    return last
  }
  const shot = async (what) => {
    if (OUT) await tv.screenshot({ path: `${OUT}/ways-${name}-${what}.png` })
  }
  const close = () => Promise.all([context.close(), phone.context.close()])
  return { tv, ana, log, now, until, shot, close }
}

try {
  for (const takes of [
    ['file', 'stream', 'pieces'],
    ['stream', 'pieces'],
    ['pieces'],
  ]) {
    const [way] = takes
    const { tv, ana, log, now, until, shot, close } = await partyOn(way, takes)
    await tv.keyboard.press('Enter')
    const pressed = Date.now()
    const first = await until((is) => is.at > 2, 30000)
    check(
      `a TV that takes ${takes.join(', ')} plays it as: ${way}`,
      first.way === way && Math.abs(first.of - SECONDS) <= 1,
      { ...first, ms: Date.now() - pressed },
    )
    await shot('1-singing')

    const pause = () =>
      ana.evaluate(() => document.querySelector('[data-act="pause"]').click())
    await pause()
    await tv.waitForTimeout(2500)
    const held = await now()
    await tv.waitForTimeout(3000)
    const still = await now()
    await ana.evaluate(() =>
      document.querySelector('[data-act="resume"], [data-act="pause"]').click(),
    )
    const on = await until((is) => is.at > still.at + 2, 10000)
    check(
      'it stands still while the party is paused, then goes on from there',
      still.at === held.at && on.at > still.at && on.at < still.at + 6,
      [held.at, still.at, on.at],
    )

    await ana.waitForFunction(
      () => /Harbour/.test(document.getElementById('played')?.innerText ?? ''),
      null,
      { timeout: 60000 },
    )
    const second = await until((is) => is.at > 0.5 && is.at < 8, 40000)
    const tries = (await log()).match(/no sound \([^)]*\): .*/g) ?? []
    check(
      'it ends by itself, and the next song starts that way at once',
      second.way === way && tries.length === 3 - takes.length,
      { second, tries },
    )
    await close()
  }

  const { tv, ana, log, shot, close } = await partyOn('none', [])
  await tv.keyboard.press('Enter')
  await tv.waitForFunction(
    () => /Skipped/.test(document.body.innerText),
    null,
    { timeout: 40000 },
  )
  const notice = await tv.evaluate(
    () => /Skipped[^\n]*/.exec(document.body.innerText)[0],
  )
  check('a TV that takes none of them says so in words', true, notice)
  await shot('1-skipped')
  const lines = (await log())
    .split('\n')
    .filter((line) => /no sound|browser:/.test(line))
  check('and the host’s phone has the exact words', lines.length >= 4, lines)
  if (OUT) await ana.screenshot({ path: `${OUT}/ways-none-2-phone.png` })
  await close()
} catch (error) {
  fails.push(`threw ${String(error.message).split('\n')[0]}`)
} finally {
  await browser.close()
  done()
}
