// The films and pictures of /karaoke-on-tv (karaoke-on-tv.html), taken at a
// real party: a TV, three phones with made-up guests, and a stand-in voice
// that sings the example song's own notes. Nothing in them is drawn by hand
// but what no page can show: the address being typed into the TV's browser, a
// phone's camera on the code, and the finger on the phone.
//
// After a change to the party's look, run it again and commit what it writes.
// Names and sizes stay, so the page needs no change.
//
//   cd workers/party-worker
//   npx wrangler dev --ip 127.0.0.1 --port 8799
//   PARTY_BASE=http://mercurypitch.com node scripts/page-films.mjs <work-dir>
//
// PARTY_BASE puts the real address on the TV: the browser here is told that
// mercurypitch.com is the local party, so nothing reaches the live site. Needs
// ffmpeg. Frames go to <work-dir>, the results to src/assets/karaoke-on-tv.

import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync, } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { renderSVG } from 'uqr'
import { launch, micOn, openTv, results, standInMic, tone, waitScreen, } from './check-kit.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const TO = resolve(HERE, '../../../src/assets/karaoke-on-tv')
const WORK = resolve(process.argv[2] ?? '')
if (process.argv[2] === undefined) throw new Error('Name a work directory.')
if (process.env.PARTY_BASE !== 'http://mercurypitch.com')
  throw new Error('Set PARTY_BASE as above, or the films show a local address.')
const LOCAL = process.env.PARTY_LOCAL ?? 'http://127.0.0.1:8799'
const SONG = 'goodbye-to-spring'
/** Where in the song the two films of the singing start, in seconds. */
const HERO_FROM = 20
const LAST_FROM = 62
const FPS = 30
const TV = { width: 1600, height: 900 }
const PHONE = { width: 390, height: 844 }

const { check, done, fails } = results('films')
const ffmpeg = (...args) =>
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args])

/** A folder of its own for one scene's frames. */
function scene(name) {
  const dir = join(WORK, `${name}-${Date.now()}`)
  mkdirSync(dir, { recursive: true })
  return dir
}

/** Every clip and film in the colors of a video. Left in a picture's own, black
 *  comes out darker in Chromium than in the picture under the film. */
const COLORS =
  '-color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709'.split(
    ' ',
  )
const LOSSLESS = ['-c:v', 'libx264', '-qp', '0', '-preset', 'ultrafast']

/** Takes one picture after the other until `during` is over. Slower than a
 *  screencast, but with all of a phone's pixels. */
async function pictures(page, during) {
  const frames = []
  let on = true
  const taking = (async () => {
    while (on) {
      const at = Date.now() / 1000
      const shot = { type: 'jpeg', quality: 95, caret: 'initial' }
      const data = (await page.screenshot(shot)).toString('base64')
      frames.push({ data, at })
    }
  })()
  await during().finally(() => (on = false))
  await taking
  return frames
}

/** Takes a frame whenever something changed, for `seconds`. */
async function screencast(page, seconds, during) {
  const client = await page.context().newCDPSession(page)
  const frames = []
  client.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    frames.push({ data, at: metadata.timestamp })
    // The last frame can come after the film has ended.
    client.send('Page.screencastFrameAck', { sessionId }).catch(() => undefined)
  })
  await client.send('Page.startScreencast', { format: 'jpeg', quality: 95 })
  await Promise.all([page.waitForTimeout(seconds * 1000), during?.()])
  await client.send('Page.stopScreencast')
  await client.detach()
  return frames
}

/** Films a page as it runs and gives a clip without loss: for `seconds`, or
 *  without them for as long as `during` lasts. */
async function film(page, name, seconds, during) {
  const dir = scene(name)
  const from = Date.now() / 1000
  const frames =
    seconds === 0
      ? await pictures(page, during)
      : await screencast(page, seconds, during)
  const until = seconds === 0 ? Date.now() / 1000 : from + seconds
  // A frame comes only when something changed, so each lasts until the next,
  // the first from the start and the last to the end.
  const list = frames.map(({ data, at }, n) => {
    const file = join(dir, `${String(n).padStart(5, '0')}.jpg`)
    writeFileSync(file, Buffer.from(data, 'base64'))
    const lasts = (frames[n + 1]?.at ?? until) - (n === 0 ? from : at)
    return `file '${file}'\nduration ${Math.max(lasts, 0.001).toFixed(4)}`
  })
  // The list's last duration counts only with its file named once more.
  list.push(list.at(-1)?.split('\n')[0] ?? '')
  writeFileSync(join(dir, 'list.txt'), `${list.join('\n')}\n`)
  const clip = join(dir, 'clip.mkv')
  ffmpeg(
    '-f',
    'concat',
    '-safe',
    '0',
    '-i',
    join(dir, 'list.txt'),
    '-vf',
    `fps=${FPS},scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv444p`,
    ...LOSSLESS,
    ...COLORS,
    clip,
  )
  const length = lengthOf(clip)
  // A window smaller than the page gives a cut piece of it, in its own shape.
  const [width, height] = probe(clip, 'stream=width,height')
  const view = page.viewportSize()
  check(
    `${name}: ${frames.length} frames, ${length.toFixed(1)} s, ${width} x ${height}`,
    length > seconds * 0.9 &&
      Math.abs(width / height - view.width / view.height) < 0.01,
  )
  return clip
}

/** Draws a scene frame by frame: `window.at(seconds)` sets it. */
async function draw(browser, name, size, scale, seconds, html) {
  const dir = scene(name)
  const context = await browser.newContext({
    viewport: size,
    deviceScaleFactor: scale,
  })
  const page = await context.newPage()
  await page.setContent(html)
  await page.evaluate(() => document.fonts.ready)
  for (let n = 0; n < seconds * FPS; n += 1) {
    await page.evaluate((t) => window.at(t), n / FPS)
    await page.screenshot({
      path: join(dir, `${String(n).padStart(5, '0')}.png`),
    })
  }
  await context.close()
  const clip = join(dir, 'clip.mkv')
  ffmpeg(
    '-framerate',
    String(FPS),
    '-i',
    join(dir, '%05d.png'),
    '-vf',
    'scale=out_color_matrix=bt709:out_range=tv,format=yuv444p',
    ...LOSSLESS,
    ...COLORS,
    clip,
  )
  return clip
}

const probe = (clip, entries) =>
  execFileSync('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    entries,
    '-of',
    'csv=p=0',
    clip,
  ])
    .toString()
    .trim()
    .split(',')
    .map(Number)
const lengthOf = (clip) => probe(clip, 'format=duration')[0]

/** Makes a film that goes round. One clip melts into itself. Several follow
 *  each other as on a real screen, and the round ends in the dark. The film
 *  begins at its moment `still`, which is its picture as well, so nothing jumps
 *  when it starts. */
function cut(name, clips, { width, height }, still) {
  const MELT = 0.4
  const DARK = 0.25
  const length = clips.reduce((sum, clip) => sum + lengthOf(clip), 0)
  const size = `fps=${FPS},scale=${width}:${height}:flags=lanczos,setsar=1,settb=1/${FPS}`
  const dark = `d=${DARK}:color=0x0a0c10`
  const round = join(scene(name), 'round.mkv')
  ffmpeg(
    ...(clips.length === 1 ? [clips[0], clips[0]] : clips).flatMap((clip) => [
      '-i',
      clip,
    ]),
    '-filter_complex',
    clips.length === 1
      ? `[0:v]trim=start=${MELT},setpts=PTS-STARTPTS,${size}[a];[1:v]trim=0:${MELT},setpts=PTS-STARTPTS,${size}[b];[a][b]xfade=transition=fade:duration=${MELT}:offset=${(length - 2 * MELT).toFixed(3)}[all]`
      : `${clips.map((_, n) => `[${n}:v]${size}[c${n}]`).join(';')};${clips.map((_, n) => `[c${n}]`).join('')}concat=n=${clips.length},fade=t=in:st=0:${dark},fade=t=out:st=${(length - DARK).toFixed(3)}:${dark}[all]`,
    '-map',
    '[all]',
    ...LOSSLESS,
    ...COLORS,
    round,
  )
  const out = join(TO, `${name}.mp4`)
  ffmpeg(
    '-ss',
    String(still),
    '-i',
    round,
    '-t',
    String(still),
    '-i',
    round,
    '-filter_complex',
    '[0:v]setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[a][b]concat=n=2,format=yuv420p[all]',
    '-map',
    '[all]',
    '-an',
    '-c:v',
    'libx264',
    '-profile:v',
    'high',
    '-preset',
    'veryslow',
    '-crf',
    '25',
    // Left to itself this preset asks for a level some TVs can't play.
    '-level',
    '4.0',
    '-refs',
    '4',
    ...COLORS,
    '-movflags',
    '+faststart',
    out,
  )
  ffmpeg(
    '-i',
    out,
    '-vf',
    'scale=in_color_matrix=bt709:in_range=tv,format=bgra',
    '-frames:v',
    '1',
    '-c:v',
    'libwebp',
    '-quality',
    '84',
    join(TO, `${name}.webp`),
  )
}

/** The light a screen throws on the wall: its picture, soft before it gets to
 *  the page, where a blur this wide would cost every frame. */
function glow(name) {
  ffmpeg(
    '-i',
    join(TO, `${name}.webp`),
    '-vf',
    'scale=160:90,colorbalance=rm=.04:bs=.12:bm=.14,eq=saturation=2.2:gamma=1.45:brightness=0.04,format=rgba,pad=240:170:40:40:color=black@0,gblur=sigma=13:planes=15',
    '-c:v',
    'libwebp',
    '-quality',
    '70',
    join(TO, `${name}-glow.webp`),
  )
}

const face = (family, file) =>
  `@font-face{font-family:${family};font-weight:100 900;src:url(data:font/woff2;base64,${readFileSync(
    resolve(HERE, '../../../node_modules/@fontsource-variable', file),
  ).toString('base64')}) format("woff2")}`
const FACES = `${face('Outfit', 'outfit/files/outfit-latin-wght-normal.woff2')}${face('Inter', 'inter/files/inter-latin-wght-normal.woff2')}`

/** The TV's browser: somebody types the address with the remote. */
const typing = `<style>${FACES}
body{margin:0;height:100vh;background:radial-gradient(70rem 40rem at 50% 30%,#1a2030,#0a0c10);display:grid;place-items:center;font:400 30px Inter}
div{width:1020px;height:112px;box-sizing:border-box;padding:0 44px;border-radius:56px;background:#f4f7fb;color:#0a0c10;display:flex;align-items:center;gap:26px;font:500 50px Inter;letter-spacing:-.02em}
svg{width:46px;height:46px;flex:none}i{width:4px;height:58px;background:#2b6fdb;margin-left:-18px}</style>
<div><svg viewBox="0 0 24 24" fill="none" stroke="#5b6679" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg><span></span><i></i></div>
<script>const word='mercurypitch.com/tv';window.at=(t)=>{const n=Math.max(0,Math.min(word.length,Math.floor((t-.35)*13)));document.querySelector('span').textContent=word.slice(0,n);document.querySelector('i').style.opacity=t>1.9&&t%1>.5?0:1}</script>`

/** A phone's camera on the TV's code, until the link comes up. */
const camera = (still) => `<style>${FACES}
body{margin:0;height:100vh;overflow:hidden;background:#07080b;position:relative;font:500 17px Inter}
img{position:absolute;width:1120px;left:50%;top:44%;filter:brightness(.94)}
b{position:absolute;left:50%;top:44%;width:300px;height:300px;margin:-128px 0 0 -154px;border:4px solid #ffd60a;border-radius:26px;box-sizing:border-box;clip-path:polygon(0 0,26% 0,26% 100%,74% 100%,74% 0,100% 0,100% 26%,0 26%,0 74%,100% 74%,100% 100%,0 100%)}
p{position:absolute;left:50%;top:640px;margin:0;transform:translateX(-50%);padding:12px 20px;border-radius:999px;background:#ffd60a;color:#15120a;font:600 18px Inter;white-space:nowrap}
u{position:absolute;left:50%;bottom:44px;width:72px;height:72px;margin-left:-40px;border-radius:50%;border:4px solid #fff;box-shadow:inset 0 0 0 4px #07080b,inset 0 0 0 40px #fff}</style>
<img src="data:image/png;base64,${still}"><b></b><p>mercurypitch.com</p><u></u>
<script>const ease=(x)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};window.at=(t)=>{const near=ease(t/1.1);const s=.62+.3*near;
document.querySelector('img').style.transform='translate('+(-31.4+6*(1-near))+'%,'+(-46.5+5*(1-near))+'%) scale('+s+') rotate('+(-3*(1-near))+'deg)';document.querySelector('img').style.transformOrigin='31.4% 46.5%';
const seen=ease((t-1.1)/.25);document.querySelector('b').style.opacity=seen;document.querySelector('b').style.transform='scale('+(1.25-.25*seen)+')';document.querySelector('p').style.opacity=ease((t-1.35)/.2);document.querySelector('p').style.scale=t>2.1&&t<2.3?'.94':'1'}</script>`

/** A finger's tap that one can see: a dot lands, and goes with the press, so
 *  that it never lies on the next screen. */
async function tap(page, what) {
  const box = await page.locator(what).boundingBox()
  await page.evaluate(
    ([x, y]) => {
      const dot = document.createElement('i')
      dot.id = 'finger'
      dot.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:50px;height:50px;margin:-25px;border-radius:50%;background:rgb(255 255 255/.4);box-shadow:0 0 0 2px rgb(255 255 255/.85);z-index:2147483647;pointer-events:none`
      document.body.append(dot)
      dot.animate(
        [
          { transform: 'scale(1.6)', opacity: 0 },
          { transform: 'scale(1)', opacity: 1 },
        ],
        { duration: 300, easing: 'ease-out' },
      )
    },
    [box.x + box.width / 2, box.y + box.height / 2],
  )
  await page.waitForTimeout(550)
  await page.evaluate(() => document.getElementById('finger').remove())
  await page.click(what)
}

/** A person's singing, not a machine's: some notes a little under, one over. */
const DRIFT = [0, -0.3, 0.2, 0, 0.9, -0.2, 0.1]

const browser = await launch(undefined, [
  '--disable-features=LocalNetworkAccessChecks,HttpsUpgrades,HttpsFirstBalancedModeAutoEnable',
  `--host-resolver-rules=MAP mercurypitch.com:80 ${new URL(LOCAL).host}`,
  '--unsafely-treat-insecure-origin-as-secure=http://mercurypitch.com',
  '--autoplay-policy=no-user-gesture-required',
  // A film shows no more of a page than the window holds.
  `--window-size=${TV.width},${TV.height}`,
])
/** The films to write once the party is over. Encoding keeps this script busy,
 *  and the party would go on without it. */
const films = []
try {
  const { page: tv, context, session } = await openTv(browser, { ...TV, fails })
  // Silence for the song: a film without sound needs its clock alone.
  const sound = tone(250)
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
  // Somebody will scan the code on the page, and this party is long over: in
  // the films it leads to the TV's address. No singer's portrait either.
  const code = renderSVG('https://mercurypitch.com/tv', { ecc: 'M', border: 2 })
  await tv.evaluate((svg) => {
    for (const id of ['qr-big', 'qr-side'])
      document.getElementById(id).innerHTML = svg
  }, code)
  await tv.addStyleTag({ content: '.sky-face{display:none!important}' })

  // On 127.0.0.1 a browser gives a page the microphone without https.
  const phone = async (name, typed) => {
    const own = await browser.newContext({
      viewport: PHONE,
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
    })
    await own.addInitScript(standInMic)
    const page = await own.newPage()
    page.on('pageerror', (e) => fails.push(`${name} error: ${e.message}`))
    await page.goto(`${LOCAL}/P/${session.code}`)
    const join = async () => {
      await page.waitForTimeout(typed ? 500 : 0)
      await page.click('#name-input')
      await page.keyboard.type(name, { delay: typed ? 170 : 0 })
      await page.waitForTimeout(typed ? 200 : 0)
      if (typed) await tap(page, 'form:has(#name-input) [type=submit]')
      else await page.press('#name-input', 'Enter')
      await page.waitForFunction(
        () => document.getElementById('conn-text').textContent === 'Connected',
        null,
        { timeout: 10000 },
      )
    }
    return { page, join }
  }
  const add = async (page, song) => {
    await page.click('#tab-ours')
    await page.click(`[data-song="${song}"]`)
    await page.waitForFunction(() =>
      /^Added/.test(document.getElementById('add-status').textContent),
    )
  }

  // 1. Open it on the TV.
  await tv.waitForTimeout(1500)
  const start = await film(tv, 'start', 3)
  const still = (await tv.screenshot()).toString('base64')
  const typed = await draw(browser, 'typing', TV, 1, 2.4, typing)
  films.push(() =>
    cut('open', [typed, start], { width: 1280, height: 720 }, 3.5),
  )

  // 2. Scan the code.
  const singing = await phone('Grace', true)
  const joined = await film(singing.page, 'join', 0, async () => {
    await singing.join()
    await singing.page.click('#tab-ours')
    await singing.page.waitForTimeout(1300)
    await tap(singing.page, `[data-song="${SONG}"]`)
    const mic = '[data-act="mic"]'
    await singing.page.waitForSelector(mic)
    await singing.page.evaluate(() => scrollTo(0, 0))
    await singing.page.waitForTimeout(1000)
    await tap(singing.page, mic)
    await micOn(singing.page)
    // One note after the other, so that the phone shows that it hears somebody.
    await singing.page.evaluate(() => {
      const notes = [0, 1, 2, 3, 4, 5].map((n) => ({
        t0: n * 0.4,
        t1: n * 0.4 + 0.32,
        midi: 57 + n,
      }))
      window.sing({ notes, position: 0, at: Date.now(), behind: 0, off: 0 })
    })
    await singing.page.waitForTimeout(2000)
  })
  const scanned = await draw(browser, 'camera', PHONE, 2, 2.5, camera(still))
  films.push(() =>
    cut('scan', [scanned, joined], { width: 720, height: 1558 }, 1.8),
  )

  const next = await phone('Jack', false)
  const after = await phone('Emily', false)
  for (const { join } of [next, after]) await join()
  await add(next.page, 'nothing-in-the-dark')
  await add(after.page, 'josephine')

  // 3. Sing.
  const singer = singing.page
  // The party starts its first song by itself after a while, so each Enter
  // is only for a TV that still waits for one.
  const isOn = (screen) =>
    tv.evaluate(
      (name) => document.body.className.includes(`screen-${name}`),
      screen,
    )
  if (!(await isOn('intro')) && !(await isOn('playing')))
    await tv.keyboard.press('Enter')
  await tv.waitForTimeout(1500)
  if (await isOn('intro')) await tv.keyboard.press('Enter')
  await waitScreen(tv, 'playing', 20000)
  await tv.waitForFunction(
    () => document.getElementById('song-audio').currentTime > 0.1,
    null,
    { timeout: 8000 },
  )
  await singer.waitForSelector('[data-act="mic"]')
  if ((await singer.locator('.mic.is-on').count()) === 0)
    await singer.click('[data-act="mic"]')
  await micOn(singer)
  const singFrom = async (seconds) => {
    await tv.evaluate((t) => {
      document.getElementById('song-audio').currentTime = t
    }, seconds)
    await tv.waitForTimeout(250)
    const now = await tv.evaluate(async (song) => {
      const { notes } = await (
        await fetch(`/party/build/songs/${song}.json`)
      ).json()
      return {
        notes,
        position: document.getElementById('song-audio').currentTime,
        at: Date.now(),
      }
    }, SONG)
    const notes = now.notes.map((note, n) => ({
      ...note,
      midi: note.midi + DRIFT[n % DRIFT.length],
    }))
    await singer.evaluate((s) => window.sing(s), {
      ...now,
      notes,
      behind: 0.15,
      off: 0,
    })
  }
  await singFrom(HERO_FROM)
  await tv.waitForTimeout(7500)
  for (const { page } of [singing, next, after]) {
    await page.evaluate(() => scrollTo(0, 0))
  }
  for (const [name, { page }] of Object.entries({ singing, next, after })) {
    const shot = join(WORK, `${name}.png`)
    await page.screenshot({ path: shot })
    ffmpeg(
      '-i',
      shot,
      '-vf',
      'scale=480:1038:flags=lanczos',
      '-c:v',
      'libwebp',
      '-quality',
      '86',
      join(TO, `phone-${name}.webp`),
    )
  }
  await tv.keyboard.press('ArrowUp')
  // One line of the song from its start, so the words stay when the film goes
  // round and only their gold begins again.
  const line = await tv.evaluate(
    async ([song, after]) => {
      const { lyrics } = await (
        await fetch(`/party/build/songs/${song}.json`)
      ).json()
      const n = lyrics.findIndex(({ at }) => at > after)
      return { from: lyrics[n].at + 0.35, to: lyrics[n + 1].at - 0.5 }
    },
    [SONG, HERO_FROM + 9],
  )
  await tv.waitForFunction(
    (from) => document.getElementById('song-audio').currentTime >= from,
    line.from,
    { timeout: 12000 },
  )
  const hero = await film(tv, 'party', line.to - line.from)
  films.push(() => cut('party', [hero], TV, 2))

  await singFrom(LAST_FROM)
  await tv.waitForTimeout(3500)
  const sung = await film(tv, 'sung', 3.6)
  for (let n = 0; n < 3; n += 1) await next.page.tap('#cheer')
  await tv.evaluate(() => {
    const song = document.getElementById('song-audio')
    song.currentTime = song.duration - 0.6
  })
  await waitScreen(tv, 'score')
  // Its first second is the empty orb.
  await tv.waitForTimeout(700)
  const score = await film(tv, 'score', 5)
  films.push(() =>
    cut('sing', [sung, score], { width: 1280, height: 720 }, 1.5),
  )

  for (const write of films) write()
  for (const name of ['party', 'open', 'sing']) glow(name)
  for (const name of readdirSync(TO).sort())
    check(name, true, `${Math.round(statSync(join(TO, name)).size / 1024)} KB`)
} catch (error) {
  check(String(error.stack).slice(0, 700), false)
  for (const [n, page] of browser
    .contexts()
    .flatMap((context) => context.pages())
    .entries())
    await page
      .screenshot({ path: join(WORK, `failed-${n}.png`) })
      .catch(() => undefined)
} finally {
  await browser.close()
  done()
}
