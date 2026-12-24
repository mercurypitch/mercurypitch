// Party key check: a singer moves their own song to another key. The phone
// works the song out, the TV fetches it while the old version plays, and goes
// on in the new key at the same point of the song. It listens to what the TV
// got (pitch, beat, length), sings on through a change, and tries a song that
// waits, a TV and a phone that lose their pages, and a song sung again.
//
// Start the party server first (pnpm dev:party), then:
//   node workers/party-worker/scripts/key-check.mjs [out-dir]
// Prints one line per check and ends with ALL OK or FAILED; exits 1 on a failure.
// It needs the installed Chrome: the phone sends AAC.

import { joinPhone, launch, micOn, openTv, results, SONG_FILE_NOTES, songFile, standInMic, waitScreen, } from './check-kit.mjs'

const [OUT] = process.argv.slice(2)
const { check, done, fails } = results('key')
/** How far the stand-in voice runs behind the TV, in seconds. */
const BEHIND = 0.3
const TONE_HZ = 220
const SECONDS = 60

/** A tone for the first half of every second, on both sides, as a WAV. */
function beats(seconds, rate = 44100) {
  const count = rate * seconds
  const wav = Buffer.alloc(44 + count * 4)
  wav.write('RIFF', 0)
  wav.writeUInt32LE(36 + count * 4, 4)
  wav.write('WAVEfmt ', 8)
  wav.writeUInt32LE(16, 16)
  wav.writeUInt16LE(1, 20)
  wav.writeUInt16LE(2, 22)
  wav.writeUInt32LE(rate, 24)
  wav.writeUInt32LE(rate * 4, 28)
  wav.writeUInt16LE(4, 32)
  wav.writeUInt16LE(16, 34)
  wav.write('data', 36)
  wav.writeUInt32LE(count * 4, 40)
  for (let n = 0; n < count; n += 1) {
    const isOn = n % rate < rate / 2
    const level = isOn ? Math.sin((2 * Math.PI * TONE_HZ * n) / rate) : 0
    wav.writeInt16LE(Math.round(level * 12000), 44 + n * 4)
    wav.writeInt16LE(Math.round(level * 12000), 46 + n * 4)
  }
  return wav
}

/** What the TV's audio element plays now: its pitch, how far its beats are
 * from the seconds they belong to, and its length. */
const heardOn = (tv) =>
  tv.evaluate(async () => {
    const { src } = document.getElementById('song-audio')
    const bytes = await (await fetch(src)).arrayBuffer()
    const sound = await new OfflineAudioContext(2, 1, 48000).decodeAudioData(
      bytes,
    )
    const data = sound.getChannelData(1)
    const loud = (from, to) => {
      let most = 0
      for (let at = from; at < to; at += 1)
        most = Math.max(most, Math.abs(data[at]))
      return most
    }
    const half = loud(48000 * 10, 48000 * 11) / 2
    const late = []
    for (let second = 5; second < Math.floor(sound.duration) - 1; second += 5) {
      let at = Math.round((second - 0.25) * 48000)
      while (Math.abs(data[at]) < half) at += 1
      late.push(at / 48000 - second)
    }
    // The whole waves within a tone, and the time they take, ten times over.
    let waves = 0
    let time = 0
    for (let second = 10; second < 20; second += 1) {
      const ups = []
      for (let at = second * 48000 + 4800; at < second * 48000 + 19200; at += 1)
        if (data[at - 1] < 0 && data[at] >= 0)
          ups.push(at - data[at] / (data[at] - data[at - 1]))
      waves += ups.length - 1
      time += (ups[ups.length - 1] - ups[0]) / 48000
    }
    return {
      hz: Math.round((waves / time) * 10) / 10,
      late: Math.max(...late.map(Math.abs)),
      seconds: Math.round(sound.duration * 100) / 100,
    }
  })

const browser = await launch('chrome')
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
  const sound = beats(SECONDS)
  const serve = (route) => {
    const asked = /bytes=(\d+)-(\d*)/.exec(route.request().headers().range)
    const from = Number(asked?.[1] ?? 0)
    const to = Number(asked?.[2] || sound.length - 1)
    return route.fulfill({
      status: asked === null ? 200 : 206,
      headers: {
        'Content-Type': 'audio/wav',
        'Access-Control-Allow-Origin': '*',
        ...(asked === null
          ? {}
          : {
              'Accept-Ranges': 'bytes',
              'Content-Range': `bytes ${from}-${to}/${sound.length}`,
            }),
      },
      body: sound.subarray(from, to + 1),
    })
  }
  const shot = async (page, name) => {
    if (OUT) await page.screenshot({ path: `${OUT}/key-${name}.png` })
  }
  const join = async (name, width) => {
    const phone = await joinPhone(browser, session.code, name, {
      fails,
      width,
      prepare: standInMic,
    })
    await phone.context.route('**/instrumental.m4a', serve)
    return phone.page
  }
  await context.route('**/instrumental.m4a', serve)
  const ana = await join('Ana', 360)
  const ben = await join('Ben')

  const add = async (phone, song) => {
    await phone.click('#tab-ours')
    await phone.click(`[data-song="${song}"]`)
    await phone.waitForFunction(() =>
      /^Added/.test(document.getElementById('add-status').textContent),
    )
  }
  const plays = (from = 0.3) =>
    tv.waitForFunction(
      (time) => {
        const audio = document.getElementById('song-audio')
        return !audio.paused && audio.currentTime > time
      },
      from,
      { timeout: 25000 },
    )
  const keyOn = (phone, where = '#now') =>
    phone.evaluate((place) => {
      const row = document.querySelector(`${place} .key`)
      if (row === null) return null
      const sizes = [...row.querySelectorAll('button')].map((button) => {
        const { width, height } = button.getBoundingClientRect()
        return Math.round(Math.min(width, height))
      })
      return {
        key: row.querySelector('output').textContent,
        smallest: Math.min(...sizes),
        overflows: document.documentElement.scrollWidth > window.innerWidth + 1,
      }
    }, where)
  const lineOn = (phone, where) =>
    phone.evaluate(
      (place) => document.querySelector(`${place} .trip`)?.innerText ?? '',
      where,
    )
  /** Until the TV plays from this kind of address. */
  const source = (start, timeout = 40000) =>
    tv.waitForFunction(
      (text) => {
        const audio = document.getElementById('song-audio')
        return audio.src.startsWith(text) && audio.readyState > 2
      },
      start,
      { timeout },
    )
  const position = () =>
    tv.evaluate(() => ({
      at: Date.now(),
      time: document.getElementById('song-audio').currentTime,
      source: document.getElementById('song-audio').src,
    }))

  // ── On stage ──
  await add(ana, 'josephine')
  await waitScreen(tv, 'welcome')
  await tv.keyboard.press('Enter')
  await tv.keyboard.press('Enter')
  await plays()
  const stepper = await keyOn(ana)
  check(
    'the singer has a stepper of a thumb’s size on the stage card',
    stepper?.key === '0' && stepper.smallest >= 44 && !stepper.overflows,
    stepper,
  )
  check('nobody else has one', (await keyOn(ben)) === null)
  await shot(ana, '1-stepper')

  const before = await position()
  const tapped = Date.now()
  await ana.click('#now [data-act="lower"]')
  await ana.click('#now [data-act="lower"]')
  await ana.waitForFunction(() =>
    /Changing the key, \d+%/.test(
      document.querySelector('#now .trip')?.innerText ?? '',
    ),
  )
  check('it shows the new key at once, and how far it is', true, {
    key: (await keyOn(ana)).key,
    line: await lineOn(ana, '#now'),
  })
  await shot(ana, '2-changing')
  // What the TV does meanwhile, twenty times a second.
  await tv.evaluate(() => {
    window.seen = []
    const audio = document.getElementById('song-audio')
    window.watching = setInterval(
      () => window.seen.push([Date.now(), audio.currentTime, audio.src]),
      50,
    )
  })
  await source('blob:')
  const took = Date.now() - tapped
  await plays()
  await tv.waitForTimeout(1500)
  const seen = await tv.evaluate(() => {
    clearInterval(window.watching)
    return window.seen
  })
  const after = await position()
  const drift = after.time - before.time - (after.at - before.at) / 1000
  const firstNew = seen.findIndex(([, , src]) => src.startsWith('blob:'))
  const goesOn = seen.findIndex(
    ([, time], at) => at > firstNew && time > seen[firstNew - 1][1] + 0.01,
  )
  check('the TV goes on in time with the song', Math.abs(drift) < 0.15, {
    drift: Math.round(drift * 1000),
    silentMs: seen[goesOn]?.[0] - seen[firstNew - 1]?.[0],
    fromTapMs: took,
  })
  const lower = await heardOn(tv)
  const wanted = TONE_HZ * 2 ** (-2 / 12)
  check(
    'it is two semitones lower, on the beat and as long as before',
    Math.abs(lower.hz - wanted) < 1 &&
      lower.late < 0.03 &&
      Math.abs(lower.seconds - SECONDS) < 0.1,
    { ...lower, wanted: Math.round(wanted * 10) / 10 },
  )
  await ana.waitForFunction(() => document.querySelector('#now .trip') === null)
  check('and the phone is done with it', (await keyOn(ana)).key === '−2')
  await shot(tv, '3-lower')

  // Back to its own key: every TV can fetch that from the web.
  const back = Date.now()
  await ana.click('#now [data-act="higher"]')
  await ana.click('#now [data-act="higher"]')
  await source('https:')
  await plays()
  check('its own key is back at once', Date.now() - back < 5000, {
    ms: Date.now() - back,
    key: (await keyOn(ana)).key,
  })

  // Paused, it stays where it is, in the new key.
  await ana.click('#now [data-act="pause"]')
  await tv.waitForFunction(() => document.getElementById('song-audio').paused)
  await tv.waitForTimeout(500)
  const stands = (await position()).time
  await ana.click('#now [data-act="higher"]')
  await source('blob:')
  await tv.waitForTimeout(500)
  const still = await position()
  const isPaused = await tv.evaluate(
    () => document.getElementById('song-audio').paused,
  )
  check(
    'a paused song changes without a sound',
    isPaused && Math.abs(still.time - stands) < 0.05,
    { stands, now: still.time },
  )
  await ana.click('#now [data-act="resume"]')
  await plays(stands + 0.5)

  // A TV that loses its page gets the song back in the key it was in.
  await tv.reload()
  await waitScreen(tv, 'welcome')
  await ana.waitForFunction(
    () => /up first/i.test(document.getElementById('now').innerText),
    null,
    { timeout: 30000 },
  )
  await tv.keyboard.press('Enter')
  await plays()
  const reloaded = await heardOn(tv)
  check(
    'a reloaded TV gets it in the key it was in',
    Math.abs(reloaded.hz - TONE_HZ * 2 ** (1 / 12)) < 1,
    reloaded,
  )

  // ── Waiting ──
  await add(ben, 'nothing-in-the-dark')
  await ben.waitForSelector('#queue .item.is-mine')
  await ben.click('#queue .item.is-mine .row')
  const waiting = await keyOn(ben, '#queue')
  check(
    'a song that waits has the stepper among its actions',
    waiting?.key === '0' && waiting.smallest >= 44 && !waiting.overflows,
    waiting,
  )
  await shot(ben, '4-waiting')
  for (let taps = 0; taps < 3; taps += 1)
    await ben.click('#queue [data-act="higher"]')
  await ben.waitForFunction(
    () =>
      document.querySelector('#queue .key output')?.textContent === '+3' &&
      document.querySelector('.trip') === null,
    null,
    { timeout: 40000 },
  )
  await ana.click('#now [data-act="skip"]')
  await ana.click('#now [data-act="skip"]')
  await waitScreen(tv, 'intro')
  await tv.keyboard.press('Enter')
  await plays()
  const higher = await heardOn(tv)
  check(
    'and comes on in the key that was chosen',
    Math.abs(higher.hz - TONE_HZ * 2 ** (3 / 12)) < 1,
    higher,
  )

  // ── A song file, sung through a change ──
  await ana.click('#tab-ours')
  await ana.setInputFiles('#song-file', songFile('Harbour', 40))
  await ana.waitForFunction(
    () => /^Added/.test(document.getElementById('add-status').textContent),
    null,
    { timeout: 20000 },
  )
  await ana.waitForFunction(
    () =>
      document.querySelector('#queue .item.is-mine') !== null &&
      document.querySelector('.trip') === null,
    null,
    { timeout: 30000 },
  )
  await ben.click('#now [data-act="skip"]')
  await ben.click('#now [data-act="skip"]')
  await waitScreen(tv, 'intro')
  await tv.keyboard.press('Enter')
  await plays(0.1)
  await ana.click('[data-act="mic"]')
  await micOn(ana)
  const sing = async (off) => {
    const now = await position()
    await ana.evaluate((song) => window.sing(song), {
      notes: SONG_FILE_NOTES,
      position: now.time,
      at: now.at,
      behind: BEHIND,
      off,
    })
  }
  await sing(0)
  const old = (await position()).source
  await ana.click('#now [data-act="lower"]')
  await ana.click('#now [data-act="lower"]')
  await ana.click('#now [data-act="lower"]')
  await tv.waitForFunction(
    (was) => document.getElementById('song-audio').src !== was,
    old,
    { timeout: 15000 },
  )
  await plays()
  const changedAt = (await position()).time
  await sing(-3)
  await plays(18)
  await shot(tv, '5-singing')
  await tv.evaluate(() => {
    document.getElementById('song-audio').currentTime = 38.5
  })
  await ana.waitForFunction(
    () => !document.getElementById('scored').hidden,
    null,
    { timeout: 15000 },
  )
  const score = await ana.evaluate(
    () => document.querySelector('#played .who').textContent,
  )
  check(
    'the score goes on through a change of key',
    Number(/(\d+)%/.exec(score)?.[1]) >= 75,
    { score, changedAt: Math.round(changedAt * 10) / 10 },
  )

  // ── Again, from a phone that has lost its page ──
  await ana.click('#played [data-act="again"]')
  await ana.waitForSelector('#now [data-act="skip"]')
  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'intro')
  check('sung again, it is in the same key', (await keyOn(ana)).key === '−3')
  await add(ben, 'goodbye-to-spring')
  await ben.click('#queue .item.is-mine .row')
  await ben.click('#queue [data-act="lower"]')
  await ben.waitForFunction(
    () =>
      document.querySelector('#queue .key output')?.textContent === '−1' &&
      document.querySelector('.trip') === null,
    null,
    { timeout: 40000 },
  )
  const address = tv.url()
  await tv.goto('about:blank')
  await ben.reload()
  await tv.goto(address)
  await ben.waitForFunction(
    () => /Getting it ready/.test(document.getElementById('party').innerText),
    null,
    { timeout: 20000 },
  )
  await shot(ben, '6-again')
  await ben.waitForFunction(
    () => document.querySelector('.trip') === null,
    null,
    { timeout: 40000 },
  )
  check('a reloaded phone works its song out again for a reloaded TV', true)
} catch (error) {
  const line = /key-check\.mjs:(\d+)/.exec(error.stack)?.[1]
  check('the check itself', false, `${error} (line ${line})`.slice(0, 600))
} finally {
  await browser.close()
  done()
}
