// Party phone-song check: a MercuryPitch song file from a phone, straight to
// the TV over a real connection between the two pages. It checks that the TV
// plays it with its own lyrics, that a reloaded TV gets it again, that a phone
// whose page was reloaded can pick the file once more, and what a wrong file
// says.
//
// Start the party server first (pnpm dev:party), then:
//   node workers/party-worker/scripts/phone-song-check.mjs [out-dir]
// Prints one line per check and ends with ALL OK or FAILED; exits 1 on a failure.

import { joinPhone, launch, openTv, results, songFile, waitScreen, } from './check-kit.mjs'

const [OUT] = process.argv.slice(2)
const { check, done, fails } = results('phone song')

const browser = await launch()
try {
  const {
    page: tv,
    context,
    session,
  } = await openTv(browser, {
    width: 1920,
    height: 1080,
    query: '?debug=1',
    fails,
  })
  const { page: ana } = await joinPhone(browser, session.code, 'Ana', { fails })
  const { page: ben } = await joinPhone(browser, session.code, 'Ben', { fails })
  const shot = async (page, name) => {
    if (OUT) await page.screenshot({ path: `${OUT}/phone-song-${name}.png` })
  }
  const status = (phone, pattern, timeout = 15000) =>
    phone.waitForFunction(
      (source) =>
        new RegExp(source).test(
          document.getElementById('add-status').textContent,
        ),
      pattern,
      { timeout },
    )
  const pick = (phone, file) => phone.setInputFiles('#song-file', file)
  const queueText = (page) =>
    page.evaluate(() =>
      document.getElementById('queue').innerText.replace(/\s+/g, ' '),
    )
  const singing = (page) =>
    page.waitForFunction(
      () => {
        const audio = document.getElementById('song-audio')
        return !audio.paused && audio.currentTime > 0.3
      },
      null,
      { timeout: 25000 },
    )
  const log = () =>
    ana.evaluate(() => document.getElementById('tvlog-lines').textContent)

  // A wrong file says so, and costs the party nothing.
  await ana.click('#tab-ours')
  await pick(ana, {
    name: 'holiday.jpg',
    mimeType: 'image/jpeg',
    buffer: Buffer.from('not a song at all'),
  })
  await status(ana, 'isn’t a MercuryPitch song')
  check('a file that is no song is refused in words', true)
  await shot(ana, '1-wrong-file')

  // The real thing, before anyone pressed OK on the TV.
  const started = Date.now()
  await pick(ana, songFile('Harbour', 40))
  await status(ana, '^Added “Harbour”')
  await tv.waitForFunction(
    () =>
      /Harbour/.test(
        document.querySelector('[data-at="1"] .q-song')?.textContent ?? '',
      ),
    null,
    { timeout: 10000 },
  )
  await ana.waitForFunction(
    () => /up first/i.test(document.getElementById('now').innerText),
    null,
    { timeout: 25000 },
  )
  const took = Date.now() - started
  check('the TV has the song, straight from the phone', took < 20000, {
    ms: took,
    log: (await log()).split('\n').filter((line) => /phone song/.test(line)),
  })
  await tv.keyboard.press('Enter')
  await singing(tv)
  await tv.waitForTimeout(2500)
  const stage = await tv.evaluate(() => ({
    body: document.body.className,
    source: document.getElementById('song-audio').currentSrc.slice(0, 5),
    length: Math.round(document.getElementById('song-audio').duration),
  }))
  check(
    'it plays on our stage, from the TV’s own memory',
    /is-song/.test(stage.body) &&
      stage.source === 'blob:' &&
      stage.length === 40,
    stage,
  )
  await shot(tv, '2-singing')

  // A TV that loses its page asks the phone again and calls the song up again.
  await tv.reload()
  await waitScreen(tv, 'welcome')
  await ana.waitForFunction(
    () => /up first/i.test(document.getElementById('now').innerText),
    null,
    { timeout: 25000 },
  )
  await tv.keyboard.press('Enter')
  await singing(tv)
  check('a reloaded TV gets the song from the phone again', true)

  // While the TV is away, Ben adds a song and reloads his page: it is lost
  // until he picks the file again.
  await tv.goto('about:blank')
  await ben.click('#tab-ours')
  const second = songFile('Lantern', 20)
  await pick(ben, second)
  await status(ben, '^Added “Lantern”')
  await ben.waitForSelector('.trip', { timeout: 5000 })
  const waiting = await ben.evaluate(
    () => document.getElementById('my-next').innerText,
  )
  check(
    'a song waits for a TV that is away',
    /You’re next\s+Waiting for the TV|You sing the next one too\s+Waiting for the TV/.test(
      waiting,
    ),
    waiting,
  )
  await ben.reload()
  await ben.waitForFunction(
    () => document.querySelector('[data-act="pick"]') !== null,
    null,
    { timeout: 10000 },
  )
  await shot(ben, '3-pick-again')
  check(
    'everyone sees that it isn’t here yet',
    /Lantern Ben · Not here yet/.test(await queueText(ana)),
    await queueText(ana),
  )
  await pick(ben, second)
  await status(ben, 'on its way to the TV')
  await tv.goto(`${session.base ?? new URL(ben.url()).origin}/tv?debug=1`)
  await waitScreen(tv, 'welcome')
  await tv.keyboard.press('Enter')
  await singing(tv)
  await ben.waitForFunction(
    () => document.querySelector('.trip') === null,
    null,
    { timeout: 25000 },
  )
  check('picked again, it arrives', true, await queueText(ben))
  await tv.keyboard.press('ArrowUp')
  await tv.waitForTimeout(600)
  await shot(tv, '4-queue')
  await shot(ben, '5-after')

  // Skipping goes on with the song that arrived, on the same audio element.
  await tv.keyboard.press('ArrowRight')
  await tv.waitForTimeout(200)
  await tv.keyboard.press('ArrowRight')
  await tv.waitForFunction(
    () => /Lantern/.test(document.getElementById('intro-title').textContent),
    null,
    { timeout: 8000 },
  )
  await singing(tv)
  check('the next phone song follows', true)
  await context.close()
} catch (error) {
  fails.push(`threw ${String(error.message).split('\n')[0]}`)
} finally {
  await browser.close()
  done()
}
