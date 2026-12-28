// Party singer check: a singer's phone as the microphone. A stand-in voice
// sings the song's real notes, a known delay behind the TV, and the check looks
// at the way from the tap to the score: who gets the button, that only pitch
// leaves the phone and none of it through the room, the score while singing and
// after the song, a voice off key, a TV that reloads, and a closed microphone.
//
// Start the party server first (pnpm dev:party), then:
//   node workers/party-worker/scripts/singer-check.mjs [out-dir]
// Prints one line per check and ends with ALL OK or FAILED; exits 1 on a failure.

import { joinPhone, launch, micOn, openTv, results, standInMic, tone, waitScreen, } from './check-kit.mjs'

const [OUT] = process.argv.slice(2)
const { check, done, fails } = results('singer')
/** How far the stand-in voices run behind the TV, in seconds. */
const BEHIND = 0.3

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
  const sound = tone(60)
  await context.route('**/instrumental.m4a', (route) => {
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
  const shot = (page, name) =>
    OUT ? page.screenshot({ path: `${OUT}/singer-${name}.png` }) : undefined

  const join = (name) =>
    joinPhone(browser, session.code, name, { fails, prepare: standInMic })
  const { page: ana } = await join('Ana')
  const { page: ben } = await join('Ben')
  // What the app leaves on a phone whose owner has made a voiceprint.
  await ana.evaluate(() =>
    localStorage.setItem(
      'mercurypitch.voiceprints.v1',
      JSON.stringify([
        { id: '1', takenAt: '2026-12-20T20:00:00.000Z', twin: 'Adele' },
      ]),
    ),
  )
  await ana.evaluate(() => {
    window.sent = []
    const send = WebSocket.prototype.send
    WebSocket.prototype.send = function (frame) {
      window.sent.push(String(frame))
      return send.call(this, frame)
    }
  })
  const add = async (phone, song) => {
    await phone.click('#tab-ours')
    await phone.click(`[data-song="${song}"]`)
    await phone.waitForFunction(() =>
      /^Added/.test(document.getElementById('add-status').textContent),
    )
  }
  await add(ana, 'josephine')
  await add(ben, 'nothing-in-the-dark')
  await ben.click('#tab-youtube')
  await ben.fill('#add-input', 'https://youtu.be/jNQXAC9IVRw')
  await ben.click('#add-button')
  await ben.waitForFunction(
    () => document.querySelectorAll('#queue .item.is-mine').length === 2,
  )

  const songPlays = async () => {
    await waitScreen(tv, 'playing')
    await tv.waitForFunction(
      () => document.getElementById('song-audio').currentTime > 0.1,
      null,
      { timeout: 8000 },
    )
  }
  const startSong = async () => {
    await waitScreen(tv, 'intro')
    await tv.waitForTimeout(800)
    await tv.keyboard.press('Enter')
    await songPlays()
  }
  const jump = (to) =>
    tv.evaluate((time) => {
      document.getElementById('song-audio').currentTime = time
    }, to)
  const micButton = (phone) =>
    phone.evaluate(() => {
      const button = document.querySelector('[data-act="mic"]')
      return button === null
        ? null
        : {
            text: button.textContent.trim(),
            height: Math.round(button.getBoundingClientRect().height),
          }
    })
  /** Turns the phone into the microphone and sings from `from` seconds on. */
  const sing = async (phone, song, { from, off }) => {
    await phone.click('[data-act="mic"]')
    await micOn(phone)
    await jump(from)
    await tv.waitForTimeout(250)
    const now = await tv.evaluate(async (id) => {
      const answer = await fetch(`/party/build/songs/${id}.json`)
      const { notes } = await answer.json()
      return {
        notes,
        position: document.getElementById('song-audio').currentTime,
        at: Date.now(),
      }
    }, song)
    await phone.evaluate((song) => window.sing(song), {
      ...now,
      behind: BEHIND,
      off,
    })
  }
  /** What is in the sky round an orb: portraits that arrived, whether the
   * voice is drawn (some of its canvas is not clear), and what still burns. */
  const skyOf = (page, id) =>
    page.evaluate((id) => {
      const sky = document.getElementById(id)
      const voice = sky.querySelector('.sky-corona')
      const lit = (canvas) => {
        const { width, height } = canvas
        const { data } = canvas
          .getContext('2d')
          .getImageData(0, 0, width, height)
        let count = 0
        for (let at = 3; at < data.length; at += 4)
          if (data[at] > 40) count += 1
        return count / (width * height)
      }
      return {
        faces: [...sky.querySelectorAll('.sky-face')]
          .filter((face) => face.naturalWidth > 0)
          .map((face) => face.src.split('/').pop()),
        voice: voice === null ? 0 : Number(lit(voice).toFixed(3)),
        burning: sky.querySelector('.sky-sparks') !== null,
      }
    }, id)
  /** The last thing the TV's log said about a voice. */
  const voiceLog = () =>
    ana.evaluate(
      () =>
        /voice (\d+)%, ([\d.]+) s behind/.exec(
          document.getElementById('tvlog-lines').textContent,
        ) ?? [],
    )

  await tv.keyboard.press('Enter')
  await startSong()
  await ana.waitForSelector('[data-act="mic"]')
  const [mine, others] = [await micButton(ana), await micButton(ben)]
  check(
    'only the phone of the one on stage offers its microphone',
    mine?.text === 'Sing into this phone' &&
      mine.height >= 44 &&
      others === null,
    { mine, others },
  )
  await shot(ana, 'phone-off')
  await sing(ana, 'josephine', { from: 11, off: 0 })
  await tv.waitForTimeout(9000)
  await shot(tv, '1-singing')
  await shot(ana, 'phone-on')
  await tv.keyboard.press('ArrowUp')
  await tv.waitForTimeout(9000)
  await shot(tv, '2-beside-queue')
  const [, live, behind] = await voiceLog()
  // The phone takes a tenth of a second of its own.
  check(
    'a voice on the notes scores high while it sings, its delay found',
    Number(live) >= 90 &&
      Number(behind) >= BEHIND - 0.04 &&
      Number(behind) <= BEHIND + 0.2,
    { live, behind, sung: BEHIND },
  )
  const sent = await ana.evaluate(() =>
    window.sent
      .filter((frame) => frame !== 'ping')
      .map((frame) => JSON.parse(frame).t),
  )
  check(
    'the room hears one offer and no pitch',
    sent.join() === 'addExample,voice',
    sent,
  )

  // The song ends: the score, then the next singer.
  for (let n = 0; n < 3; n += 1) await ben.tap('#cheer')
  await ben.waitForTimeout(700)
  await jump(59.3)
  await waitScreen(tv, 'score')
  await tv.waitForTimeout(2300)
  const card = await tv.evaluate(() => ({
    value: document.querySelector('#score .orb-value').textContent,
    singer: document.getElementById('score-singer').textContent,
    title: document.getElementById('score-title').textContent,
    fill: document.querySelector('#score .orb-fill').style.transform,
    orb: document.querySelector('.orb').getBoundingClientRect().toJSON(),
  }))
  const score = Number.parseInt(card.value, 10)
  check(
    'the TV shows the score: the orb, the number, the singer and the song',
    score >= 90 &&
      card.singer === 'Ana' &&
      /Josephine$/.test(card.title) &&
      // The liquid stands as high as the number says, its crest in view.
      Math.abs(
        Number.parseFloat(card.fill.slice('translateY('.length)) -
          (100 - 6 - 0.9 * score),
      ) < 0.1 &&
      Math.round(card.orb.width) === Math.round(card.orb.height),
    card,
  )
  await shot(tv, '3-score')
  const sky = await skyOf(tv, 'sky')
  check(
    // The jump to the end leaves half of the circle empty here.
    'her voice is drawn round it, and four portraits wait for their fireworks',
    sky.voice > 0.01 && sky.burning && new Set(sky.faces).size === 4,
    sky,
  )
  check(
    'the first of them her own, which her phone knows from the app',
    sky.faces[0] === 'adele.webp',
    sky.faces,
  )
  const cheersFor = () =>
    tv.evaluate(() => {
      const [line, title, orb] = ['#score-fans', '#score-title', '.orb'].map(
        (one) => document.querySelector(one).getBoundingClientRect(),
      )
      return {
        text: document
          .getElementById('score-fans')
          .textContent.replace(/\s/g, ' '),
        isBelow: line.top >= title.bottom,
        inView: line.bottom <= 0.95 * window.innerHeight,
        orb: Math.round(orb.top),
      }
    })
  const during = await cheersFor()
  await ben.tap('#cheer')
  await tv.waitForTimeout(500)
  const after = await cheersFor()
  check(
    'Ben’s cheers stand below the song, and one more moves nothing',
    during.text === '3 cheers from Ben' &&
      after.text === '4 cheers from Ben' &&
      after.isBelow &&
      after.inView &&
      after.orb === during.orb,
    { during, after },
  )
  await ana.waitForSelector('#played .item')
  const inPlayed = `You · ${score}% of the notes, 4\u00a0cheers`
  const played = await ana
    .waitForFunction(
      (text) => document.querySelector('#played .who').textContent === text,
      inPlayed,
      { timeout: 5000 },
    )
    .then(
      () => inPlayed,
      () => ana.textContent('#played .who'),
    )
  check('the Played list has it too', played === inPlayed, played)
  const scored = await ana.evaluate(() => ({
    value: document.querySelector('#scored .orb-value')?.textContent,
    title: document.getElementById('scored-title').textContent,
    height: document.getElementById('scored').offsetHeight,
    // The voice and the sparks round the orb reach past the card.
    wide: document.documentElement.scrollWidth - window.innerWidth,
  }))
  check(
    'and Ana’s phone tells her how it went',
    scored.value === `${score}%` &&
      /Josephine$/.test(scored.title) &&
      scored.height > 0 &&
      scored.wide <= 0,
    scored,
  )
  const own = await skyOf(ana, 'scored-sky')
  check(
    'with her voice round it there too, and her own portrait beside it',
    own.voice > 0.01 && own.faces.join() === 'adele.webp',
    own,
  )
  await shot(ana, 'phone-played')
  const stays = ana
    .waitForFunction(
      () => {
        const sky = document.getElementById('scored-sky')
        if (sky.querySelector('.sky-sparks') !== null) return false
        return [...sky.querySelectorAll('img')].map((face) => ({
          face: face.src.split('/').pop(),
          light: Number(face.style.opacity),
        }))
      },
      null,
      { timeout: 15_000 },
    )
    .then((found) => found.jsonValue())
    .catch((error) => [String(error)])
  await ana.waitForFunction(
    () => window.tracks.length === 1 && window.tracks[0].readyState === 'ended',
    null,
    { timeout: 5000 },
  )
  check('Ana’s microphone closes by itself', (await micButton(ana)) === null)
  await tv.keyboard.press('Enter')
  await tv.waitForFunction(
    () =>
      document.body.className.includes('screen-score') &&
      document.getElementById('score-act-label')?.textContent === 'Continue' &&
      document.getElementById('score-next-box')?.textContent.includes('Held'),
    null,
    { timeout: 5000 },
  )
  check('first OK holds the score card (Stay here)', true)
  await tv.waitForTimeout(800)
  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'intro')
  const next = await tv.evaluate(() => ({
    singer: document.getElementById('intro-singer').textContent,
    count: document.getElementById('intro-count').textContent,
  }))
  check(
    'second OK moves on to the next singer (Continue), with their whole countdown',
    next.singer === 'Ben' && Number(next.count) >= 5,
    next,
  )
  check(
    'and takes the fireworks down',
    (await tv.evaluate(
      () => document.getElementById('sky').childElementCount,
    )) === 0,
  )

  // Ben is four semitones off, and the TV reloads in the middle. He turns the
  // microphone on while the TV still counts down to him.
  await ben.waitForSelector('[data-act="mic"]')
  await ben.click('[data-act="mic"]')
  await micOn(ben)
  await tv.waitForFunction(
    () => document.getElementById('intro-mic').textContent === 'Mic on',
    null,
    { timeout: 5000 },
  )
  check('the TV says when the singer’s phone is the microphone', true)
  await shot(tv, '3b-called-up')
  await ben.click('[data-act="mic"]')
  await tv.waitForFunction(
    () => document.getElementById('intro-mic').textContent === '',
    null,
    { timeout: 5000 },
  )
  await startSong()
  await ben.waitForSelector('[data-act="mic"]')
  await sing(ben, 'nothing-in-the-dark', { from: 41, off: 4 })
  await tv.waitForTimeout(2500)
  await tv.reload()
  await waitScreen(tv, 'welcome')
  await ben.waitForFunction(
    () =>
      document
        .querySelector('[data-act="mic"]')
        ?.textContent.includes('Connecting'),
    null,
    { timeout: 10000 },
  )
  await micOn(ben)
  check('a TV that reloads gets the singer’s phone back by itself', true)
  const [left, ...more] = await stays
  check(
    'when Ana’s fireworks are out, her portrait is still there',
    left.face === 'adele.webp' && left.light > 0.3 && more.length === 0,
    left,
  )
  await tv.keyboard.press('Enter')
  await songPlays()
  check('and one OK takes his song up again', true)
  await jump(41)
  await tv.waitForTimeout(250)
  await ben.evaluate(
    (song) => window.sing(song),
    await tv.evaluate(async () => {
      const answer = await fetch('/party/build/songs/nothing-in-the-dark.json')
      const { notes } = await answer.json()
      const position = document.getElementById('song-audio').currentTime
      return { notes, position, at: Date.now(), behind: 0.3, off: 4 }
    }),
  )
  await tv.waitForTimeout(14000)
  await shot(tv, '4-off-key')
  await jump(59.3)
  await waitScreen(tv, 'score')
  await tv.waitForTimeout(2300)
  const low = await tv.evaluate(
    () => document.querySelector('#score .orb-value').textContent,
  )
  check(
    'a voice four semitones off scores low',
    Number.parseInt(low, 10) <= 30,
    low,
  )
  await shot(tv, '5-low-score')

  // Nothing of ours over YouTube.
  await startSongOnYouTube()
  check(
    'a YouTube song has no microphone',
    (await micButton(ben)) === null &&
      (
        await ben.evaluate(() => document.querySelector('#now').className)
      ).includes('is-mine'),
  )

  // Good night, with the scores.
  await ana.click('[data-act="end"]')
  await ana.click('[data-act="end"]')
  await waitScreen(tv, 'ended')
  const night = await tv.evaluate(() =>
    [...document.querySelectorAll('#set-list li')].map((row) => ({
      who: row.querySelector('.who').textContent,
      hit: row.querySelector('.hit').textContent,
    })),
  )
  check(
    'the set list ends the night with the scores',
    // Nobody heard a voice in the YouTube song, and what Ben missed is between
    // him and his phone.
    night.map((song) => song.hit).join() === `${score}%,,`,
    night,
  )
  // Out of the party the TV has no connection to keep, and none to report.
  await tv.waitForTimeout(3500)
  const over = await tv.evaluate(() => ({
    best: document.querySelector('#best .orb-value')?.textContent,
    singer: document.getElementById('best-singer').textContent,
    pill: document.querySelector('.status').getClientRects().length,
  }))
  check(
    'with the best of them on top, and nothing about a connection',
    over.best === `${score}%` && over.singer === 'Ana' && over.pill === 0,
    over,
  )
  await shot(tv, '6-good-night')
  // This page has heard only Ben: it was reloaded after Ana's song.
  const last = await skyOf(tv, 'sky')
  check(
    'fireworks and portraits over the night’s songs',
    last.burning && last.faces.length === 3,
    last,
  )
  const farewell = await ana.evaluate(() => ({
    title: document.getElementById('gone-title').textContent,
    text: document.getElementById('gone-text').textContent,
    best: document.querySelector('#my-best .orb-value')?.textContent,
    wide: document.documentElement.scrollWidth - window.innerWidth,
  }))
  check(
    'and each phone with its own best',
    farewell.title === 'Good night' &&
      farewell.text === '' &&
      farewell.best === `${score}%` &&
      farewell.wide <= 0,
    farewell,
  )
  const kept = await skyOf(ana, 'night-sky')
  check('her voice is round that one too', kept.voice > 0.01, kept)
  await shot(ana, 'phone-good-night')
  await tv.waitForTimeout(12_000)
  check(
    'the last fireworks go out, and nothing is left running',
    !(await skyOf(tv, 'sky')).burning &&
      !(await skyOf(ana, 'night-sky')).burning,
  )

  async function startSongOnYouTube() {
    await waitScreen(tv, 'intro', 25000)
    await tv.waitForTimeout(800)
    await tv.keyboard.press('Enter')
    await waitScreen(tv, 'playing')
    await tv.waitForTimeout(400)
  }
} catch (error) {
  fails.push(`threw ${String(error?.message ?? error).split('\n')[0]}`)
} finally {
  await browser.close()
}
done()
