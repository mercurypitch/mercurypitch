// End-screen check: a singer's phone on our own songs, verifying
// all three end screens (a score number, "Not scored" with "The original singer
// was on" after a short quiet stretch, and "Not scored" with "Too few notes to
// count"), the end-of-song TV log line, the phone's Played list, and readable
// layout without overlap or clipping.
// It needs the installed Chrome: Playwright's own Chromium can't decode AAC.
//
// Start the party server first (pnpm dev:party), then:
//   node workers/party-worker/scripts/score-card-check.mjs <out-dir> [width] [height]
// Prints one line per check and ends with ALL OK or FAILED; exits 1 on a failure.

import { readFileSync } from 'node:fs'
import { joinPhone, launch, micOn, openTv, results, standInMic, tone, waitScreen, } from './check-kit.mjs'

const OUT = process.argv[2]
const W = Number(process.argv[3] || 1920)
const H = Number(process.argv[4] || 1080)
const { check, done, fails } = results(`score-card ${W}x${H}`)
const BEHIND = 0.3

/** Repeats the AAC frames of an MP4 file `times` times so a 3 s fixture lasts
 * a full minute for example songs whose notes begin past 40 s. */
function repeatM4a(file, times) {
  const find = (start, end, name) => {
    for (let at = start; at + 8 <= end; ) {
      const size = file.readUInt32BE(at) || end - at
      if (file.toString('ascii', at + 4, at + 8) === name)
        return { at: at + 8, end: at + size }
      at += size
    }
    throw new Error(`missing box ${name}`)
  }
  const need = (path) =>
    path.reduce((box, name) => find(box.at, box.end, name), {
      at: 0,
      end: file.length,
    })
  const make = (name, ...parts) => {
    const body = Buffer.concat(parts)
    const head = Buffer.alloc(8)
    head.writeUInt32BE(body.length + 8, 0)
    head.write(name, 4, 'ascii')
    return Buffer.concat([head, body])
  }
  const u32 = (n) => {
    const b = Buffer.alloc(4)
    b.writeUInt32BE(n, 0)
    return b
  }
  const mdhd = need(['moov', 'trak', 'mdia', 'mdhd'])
  const stbl = need(['moov', 'trak', 'mdia', 'minf', 'stbl'])
  const stsd = find(stbl.at, stbl.end, 'stsd')
  const stsz = find(stbl.at, stbl.end, 'stsz')
  const stco = find(stbl.at, stbl.end, 'stco')
  const stsc = find(stbl.at, stbl.end, 'stsc')
  const same = file.readUInt32BE(stsz.at + 4)
  const count = file.readUInt32BE(stsz.at + 8)
  const sizes = Array.from({ length: count }, (_, n) =>
    same === 0 ? file.readUInt32BE(stsz.at + 12 + n * 4) : same,
  )
  const runs = file.readUInt32BE(stsc.at + 4)
  const frames = []
  for (
    let c = 0, run = 0, f = 0;
    c < file.readUInt32BE(stco.at + 4) && f < count;
    c += 1
  ) {
    if (
      run + 1 < runs &&
      file.readUInt32BE(stsc.at + 8 + (run + 1) * 12) === c + 1
    )
      run += 1
    let at = file.readUInt32BE(stco.at + 8 + c * 4)
    const inChunk = file.readUInt32BE(stsc.at + 12 + run * 12)
    for (let k = 0; k < inChunk && f < count; k += 1, f += 1) {
      frames.push(file.subarray(at, at + sizes[f]))
      at += sizes[f]
    }
  }
  const allSizes = Buffer.alloc(count * times * 4)
  for (let rep = 0; rep < times; rep += 1)
    for (let n = 0; n < count; n += 1)
      allSizes.writeUInt32BE(sizes[n], (rep * count + n) * 4)
  const payload = Buffer.concat(
    Array.from({ length: times }, () => Buffer.concat(frames)),
  )
  const build = (mdatOffset) =>
    Buffer.concat([
      make('ftyp', Buffer.from('M4A \0\0\0\0M4A isom', 'ascii')),
      make(
        'moov',
        make(
          'trak',
          make(
            'mdia',
            make('mdhd', file.subarray(mdhd.at, mdhd.end)),
            make(
              'minf',
              make(
                'stbl',
                make('stsd', file.subarray(stsd.at, stsd.end)),
                make('stsz', u32(0), u32(0), u32(count * times), allSizes),
                make(
                  'stsc',
                  u32(0),
                  u32(1),
                  u32(1),
                  u32(count * times),
                  u32(1),
                ),
                make('stco', u32(0), u32(1), u32(mdatOffset)),
              ),
            ),
          ),
        ),
      ),
      make('mdat', payload),
    ])
  const probe = build(0)
  return build(probe.length - payload.length)
}

const clip = repeatM4a(
  readFileSync(new URL('../public/party/tone.m4a', import.meta.url)),
  22,
)

const browser = await launch('chrome')
try {
  const {
    page: tv,
    context,
    session,
  } = await openTv(browser, {
    width: W,
    height: H,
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
  await context.route('**/vocal.m4a', (route) =>
    route.fulfill({
      contentType: 'audio/mp4',
      headers: { 'access-control-allow-origin': '*' },
      body: clip,
    }),
  )
  const shot = (name) =>
    OUT ? tv.screenshot({ path: `${OUT}/score-${W}-${name}.png` }) : undefined

  const join = (name) =>
    joinPhone(browser, session.code, name, { fails, prepare: standInMic })
  const { page: ana } = await join('Ana')
  const { page: ben } = await join('Ben')
  await ana.evaluate(() =>
    localStorage.setItem(
      'mercurypitch.voiceprints.v1',
      JSON.stringify([
        { id: '1', takenAt: '2026-12-20T20:00:00.000Z', twin: 'Adele' },
      ]),
    ),
  )

  const add = async (song) => {
    await ana.click('#tab-ours')
    await ana.click(`[data-song="${song}"]`)
    await ana.waitForFunction(() =>
      /^Added/.test(document.getElementById('add-status').textContent),
    )
    await ana.waitForTimeout(150)
  }
  await add('josephine')
  await add('nothing-in-the-dark')
  await add('goodbye-to-spring')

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
  const continueFromScore = async (label) => {
    await tv.keyboard.press('Enter')
    await tv.waitForFunction(
      () =>
        document.body.className.includes('screen-score') &&
        document.getElementById('score-act-label')?.textContent ===
          'Continue' &&
        document.getElementById('score-next-box')?.textContent.includes('Held'),
      null,
      { timeout: 5000 },
    )
    check(`${label}: first OK holds the card (Stay here)`, true)
    await tv.waitForTimeout(800)
    await tv.keyboard.press('Enter')
    await waitScreen(tv, 'intro')
    check(`${label}: second OK moves on (Continue)`, true)
  }
  const jump = (to) =>
    tv.evaluate((time) => {
      document.getElementById('song-audio').currentTime = time
    }, to)

  const singNotes = async (song, { from, limitSec }) => {
    await ana.click('[data-act="mic"]')
    await micOn(ana)
    await jump(from)
    await tv.waitForTimeout(250)
    const now = await tv.evaluate(
      async ({ id, maxSec }) => {
        const answer = await fetch(`/party/build/songs/${id}.json`)
        const { notes } = await answer.json()
        const picked =
          maxSec === null ? notes : notes.filter((note) => note.t0 < maxSec)
        return {
          notes: picked,
          position: document.getElementById('song-audio').currentTime,
          at: Date.now(),
        }
      },
      { id: song, maxSec: limitSec },
    )
    await ana.evaluate((data) => window.sing(data), {
      ...now,
      behind: BEHIND,
      off: 0,
    })
  }

  const endLogs = () =>
    ana.evaluate(() =>
      document
        .getElementById('tvlog-lines')
        .textContent.split('\n')
        .filter((line) => line.includes('voice end:')),
    )

  const inspectEnd = () =>
    tv.evaluate(() => {
      const orb = document.querySelector('#score .orb')
      const glass = orb?.querySelector('.orb-glass')?.getBoundingClientRect()
      const value = orb?.querySelector('.orb-value')
      const unit = orb?.querySelector('.orb-unit')
      const singer = document.getElementById('score-singer')
      const title = document.getElementById('score-title')
      const sky = document.getElementById('sky')
      const corona = sky.querySelector('.sky-corona')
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
      const small = []
      for (const el of document.querySelectorAll('#score *')) {
        const own = [...el.childNodes].some(
          (node) => node.nodeType === 3 && node.textContent.trim() !== '',
        )
        const box = el.getBoundingClientRect()
        const style = getComputedStyle(el)
        if (!own || box.width === 0 || style.visibility === 'hidden') continue
        const size = parseFloat(style.fontSize)
        if (size < innerWidth * 0.0125 - 0.05)
          small.push(`${el.textContent.trim()} ${size.toFixed(1)}`)
      }
      const orbRect = orb?.getBoundingClientRect()
      const singerRect = singer.getBoundingClientRect()
      const titleRect = title.getBoundingClientRect()
      const textRect = (el) => {
        if (!el || el.textContent.trim() === '') return null
        const range = document.createRange()
        range.selectNodeContents(el)
        return range.getBoundingClientRect()
      }
      const valueRect = textRect(value)
      const unitRect = textRect(unit)
      const insideGlass = (rect) => {
        if (rect === null) return true
        if (glass === undefined) return false
        const cx = glass.left + glass.width / 2
        const cy = glass.top + glass.height / 2
        const r = glass.width / 2 - 4
        return [
          [rect.left, rect.top],
          [rect.right, rect.top],
          [rect.left, rect.bottom],
          [rect.right, rect.bottom],
        ].every(([x, y]) => Math.hypot(x - cx, y - cy) <= r)
      }
      return {
        scoreClass: document.getElementById('score').className,
        orbClass: orb?.className ?? '',
        value: value?.textContent ?? '',
        unit: unit?.textContent ?? '',
        voice: corona === null ? 0 : Number(lit(corona).toFixed(3)),
        faces: [...sky.querySelectorAll('.sky-face')].filter(
          (face) => face.naturalWidth > 0,
        ).length,
        inView:
          orbRect !== undefined &&
          orbRect.top >= 0 &&
          titleRect.bottom <= innerHeight * 0.96,
        clearOfOrb: orbRect !== undefined && singerRect.top >= orbRect.bottom,
        textInGlass: insideGlass(valueRect) && insideGlass(unitRect),
        small,
      }
    })

  // Start party.
  await tv.keyboard.press('Enter')

  // 1. End screen with a score number.
  await startSong()
  await singNotes('josephine', { from: 11, limitSec: null })
  await tv.waitForTimeout(14000)
  await ben.tap('#cheer')
  await jump(59.8)
  await waitScreen(tv, 'score')
  await tv.waitForTimeout(3200)
  const numbered = await inspectEnd()
  const score = Number.parseInt(numbered.value, 10)
  check(
    'scored end screen shows number, voiceprint, portraits and readable layout',
    score >= 90 &&
      numbered.unit === 'of the notes' &&
      numbered.voice > 0.01 &&
      numbered.faces >= 2 &&
      numbered.inView &&
      numbered.clearOfOrb &&
      numbered.textInGlass &&
      numbered.small.length === 0,
    numbered,
  )
  const logs1 = await endLogs()
  check(
    'TV log ends scored song with counts, 0.0 s original and no song name',
    logs1.length === 1 &&
      /voice end: \d+ passed, \d+ counted, \d+ hit, 0\.0 s original, \d+\.\d\d s delay/.test(
        logs1[0],
      ) &&
      !/Josephine/i.test(logs1[0]),
    logs1[0],
  )
  await shot('1-number')
  await continueFromScore('scored card')

  // 2. End screen with "Not scored" (original on while singing, off for quiet tail).
  await startSong()
  await tv.waitForFunction(
    () => document.getElementById('pill-original').offsetWidth > 0,
    null,
    { timeout: 10000 },
  )
  await tv.keyboard.press('ArrowLeft')
  await ana.waitForFunction(
    () =>
      /original singer 50, off by/.test(
        document.getElementById('tvlog-lines').textContent,
      ),
    null,
    { timeout: 10000 },
  )
  await singNotes('nothing-in-the-dark', { from: 41, limitSec: 55.2 })
  await tv.waitForTimeout(14200)
  // Turn original off while guest rests for the tail (~4 s, < 1/3 of notes): must not score 0%.
  await ana.click('[data-act="original"]')
  await tv.waitForTimeout(4200)
  await jump(59.8)
  await waitScreen(tv, 'score')
  await tv.waitForTimeout(3200)
  const unscored = await inspectEnd()
  const playedUnscored = await ana.evaluate(
    () => document.querySelector('#played .item .who')?.textContent ?? '',
  )
  check(
    'original-on end screen shows Not scored, reason, voiceprint, portraits and no false 0%',
    unscored.orbClass.includes('is-unscored') &&
      unscored.value === 'Not scored' &&
      unscored.unit === 'The original singer was on' &&
      unscored.voice >= 0.005 &&
      unscored.faces >= 2 &&
      unscored.inView &&
      unscored.clearOfOrb &&
      unscored.textInGlass &&
      unscored.small.length === 0,
    unscored,
  )
  check(
    'phone Played list says Not scored and has no percentage',
    /Not scored/.test(playedUnscored) && !/%/.test(playedUnscored),
    playedUnscored,
  )
  const logs2 = await endLogs()
  check(
    'TV log records original seconds and no song name for unscored',
    logs2.length === 2 &&
      /voice end: \d+ passed, \d+ counted, \d+ hit, [1-9]\d*\.\d s original, \d+\.\d\d s delay/.test(
        logs2[0],
      ) &&
      !/Nothing/i.test(logs2[0]),
    logs2[0],
  )
  await shot('2-unscored')
  await continueFromScore('original-on card')

  // 3. End screen with a voice only (original off, < 5 notes sung).
  await startSong()
  await singNotes('goodbye-to-spring', { from: 15, limitSec: 18 })
  await tv.waitForTimeout(3000)
  await jump(59.8)
  await waitScreen(tv, 'score')
  await tv.waitForTimeout(3200)
  const voiceOnly = await inspectEnd()
  const playedVoice = await ana.evaluate(
    () => document.querySelector('#played .item .who')?.textContent ?? '',
  )
  check(
    'too-few-notes end screen shows Not scored, reason, voiceprint, portraits and readable layout',
    voiceOnly.orbClass.includes('is-unscored') &&
      voiceOnly.value === 'Not scored' &&
      voiceOnly.unit === 'Too few notes to count' &&
      voiceOnly.voice > 0.001 &&
      voiceOnly.faces >= 2 &&
      voiceOnly.inView &&
      voiceOnly.clearOfOrb &&
      voiceOnly.textInGlass &&
      voiceOnly.small.length === 0,
    voiceOnly,
  )
  check(
    'phone Played list says Not scored for too-few-notes song',
    /Not scored/.test(playedVoice) && !/%/.test(playedVoice),
    playedVoice,
  )
  const logs3 = await endLogs()
  check(
    'TV log ends voice-only song with 0.0 s original and no song name',
    logs3.length === 3 &&
      /voice end: \d+ passed, \d+ counted, \d+ hit, 0\.0 s original, \d+\.\d\d s delay/.test(
        logs3[0],
      ) &&
      !/Spring|Goodbye/i.test(logs3[0]),
    logs3[0],
  )
  await shot('3-voice')
} catch (error) {
  fails.push(`threw ${String(error?.message ?? error).split('\n')[0]}`)
} finally {
  await browser.close()
}
done()
