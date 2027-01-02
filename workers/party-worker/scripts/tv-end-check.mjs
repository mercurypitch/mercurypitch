// End-to-end headless check for the TV & phone between-songs screen (Part A)
// and "Show on TV" (Part B), built on check-kit.mjs: 1 TV + 3 phones.
//   node workers/party-worker/scripts/tv-end-check.mjs [out-dir] [width] [height]

import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { createPartyHarness, launch, loadPartyRoom, micOn, results, standInMic, tone, waitScreen, } from './check-kit.mjs'

const [OUT = '', W = '1920', H = '1080'] = process.argv.slice(2)
const VP = { width: Number(W) || 1920, height: Number(H) || 1080 }
const TAG = `${VP.width}x${VP.height}`
if (OUT) mkdirSync(OUT, { recursive: true })

const out = results(`tv-end ${TAG}`)
const shot = (p, f) => (OUT ? p.screenshot({ path: join(OUT, f) }) : null)
const bySel = (p, s) =>
  p.waitForFunction((q) => document.querySelector(q) !== null, s)

const add = async (p, kind, id) => {
  await p.click(kind === 'ex' ? '#tab-ours' : '#tab-youtube')
  if (kind === 'ex') await p.click(`[data-song="${id}"]`)
  else {
    await p.fill('#add-input', `https://youtu.be/${id}`)
    await p.click('#add-button')
  }
  await p.waitForFunction(() =>
    /^Added/.test(document.getElementById('add-status')?.textContent ?? ''),
  )
}

const inspectTv = (tv) =>
  tv.evaluate(() => {
    const rOf = (el) => {
      const r = el?.getBoundingClientRect()
      return r && r.width > 0 && r.height > 0 ? r : null
    }
    const hit = (a, b) =>
      a.left < b.right &&
      a.right > b.left &&
      a.top < b.bottom &&
      a.bottom > b.top
    const bar = document.getElementById('score-bar')
    const barVis =
      bar !== null &&
      !bar.classList.contains('is-hidden') &&
      getComputedStyle(bar).opacity !== '0'
    const bars = barVis
      ? ['#score-next-box', '#score-act-box']
          .map((s) => rOf(document.querySelector(s)))
          .filter(Boolean)
      : []
    const main = [
      '#score-orb .orb',
      '#score-singer',
      '#score-title',
      '#score-fans',
    ]
      .map((s) => rOf(document.querySelector(s)))
      .concat(
        [...document.querySelectorAll('#sky img.sky-face')]
          .filter((f) => f.naturalWidth > 0)
          .map(rOf),
      )
      .filter(Boolean)
    const c = document.querySelector('#sky .sky-corona')
    let lit = 0
    if (c && c.width > 0) {
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
      for (let i = 3; i < d.length; i += 4) if (d[i] > 40) lit += 1
      lit = Number((lit / (c.width * c.height)).toFixed(4))
    }
    const t = (s) =>
      document.querySelector(s)?.innerText.replace(/\s+/g, ' ').trim() ?? ''
    return {
      iframes: document.querySelectorAll('iframe').length,
      barVis,
      next: `${t('#score-next-box')} ${t('[data-at="aside"] .q-name')} ${t('[data-at="aside"] .q-song')}`,
      ring: t('#score-left'),
      act: t('#score-act-label'),
      orbVal: t('#score-orb .orb-value'),
      hasOrb: document.querySelector('#score-orb .orb') !== null,
      count: t('#score-count'),
      lit,
      hits: bars.some((b) => main.some((m) => hit(b, m))),
      overflow: document.documentElement.scrollHeight - innerHeight,
    }
  })

const { openRoom, HOST_TOKEN, TV_TOKEN } = await loadPartyRoom()
const party = await openRoom()
const session = { code: 'ABCD2345', hostToken: HOST_TOKEN, tvToken: TV_TOKEN }
const harness = createPartyHarness(party, session, tone(60), {
  vid11111111: { title: 'Midnight Ferry (Karaoke)', author_name: 'Harbour' },
  vid22222222: { title: 'Lanterns by the Pier (Karaoke)', author_name: 'Bay' },
  vid33333333: { title: 'Silver Train Home (Karaoke)', author_name: 'Line' },
  vid44444444: { title: 'Paper Boats in Rain (Karaoke)', author_name: 'East' },
})
const alarmTick = setInterval(() => {
  const at = party.alarm()
  if (at !== null && Date.now() >= at) void party.fireAlarm()
}, 100)

const browser = await launch(undefined, ['--class=agent-browser'])
const mCtx = (w) => ({
  viewport: { width: w, height: w === 360 ? 780 : 844 },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 2,
})
const openPhone = (name, w, prepare) =>
  harness.open(browser, {
    label: name,
    name,
    url: 'https://party.test/P/ABCD2345',
    ctx: mCtx(w),
    prepare,
    fails: out.fails,
  })
const tvObj = await harness.open(browser, {
  label: `TV ${TAG}`,
  url: 'https://party.test/tv?awake=0&full=0',
  ctx: { viewport: VP },
  fails: out.fails,
})
const anaObj = await openPhone('Ana', VP.width === 1920 ? 390 : 360, standInMic)
const benObj = await openPhone('Ben', 390)
const claraObj = await openPhone('Clara', 360)
const [tv, ana, ben, clara] = [
  tvObj.page,
  anaObj.page,
  benObj.page,
  claraObj.page,
]

try {
  await ana.evaluate(() =>
    localStorage.setItem(
      'mercurypitch.voiceprints.v1',
      JSON.stringify([
        { id: '1', takenAt: '2026-12-20T20:00:00.000Z', twin: 'Adele' },
      ]),
    ),
  )
  await add(ana, 'ex', 'josephine')
  await add(ben, 'yt', 'vid11111111')
  await add(clara, 'yt', 'vid22222222')
  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'intro')
  await tv.waitForTimeout(800)
  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'playing')
  await tv.waitForFunction(
    () => document.getElementById('song-audio').currentTime > 0.1,
  )

  await ana.click('[data-act="mic"]')
  await micOn(ana)
  const sung = await tv.evaluate(async () => {
    const { notes } = await (
      await fetch('/party/build/songs/josephine.json')
    ).json()
    const t0 = Math.max(0, notes[0].t0 - 0.5)
    const slice = notes.slice(0, Math.min(18, notes.length))
    document.getElementById('song-audio').currentTime = t0
    return {
      notes: slice,
      ms: Math.min(14000, Math.max(9500, (slice.at(-1).t1 - t0 + 1.5) * 1000)),
    }
  })
  await tv.waitForTimeout(250)
  const pos = await tv.evaluate(() => ({
    position: document.getElementById('song-audio').currentTime,
    at: Date.now(),
  }))
  await ana.evaluate((d) => window.sing({ ...d, behind: 0.25, off: 0 }), {
    notes: sung.notes,
    ...pos,
  })
  await ben.click('#cheer')
  await ben.click('#cheer')
  await tv.waitForTimeout(sung.ms)
  await tv.evaluate(() => {
    const a = document.getElementById('song-audio')
    a.currentTime = Math.max(0, a.duration - 0.15)
  })
  await waitScreen(tv, 'score')
  await bySel(tv, '#score-orb .orb.is-landed')
  const rev = await inspectTv(tv)
  out.check(
    `${TAG} 1a: scored print hides bar during reveal`,
    rev.hasOrb && /\d+%/.test(rev.orbVal) && rev.lit > 0 && !rev.barVis,
    rev,
  )

  await tv.waitForFunction(
    () =>
      !document.getElementById('score-bar')?.classList.contains('is-hidden'),
    null,
    { timeout: 14000 },
  )
  await tv.waitForTimeout(400)
  const cnt = await inspectTv(tv)
  await ana.evaluate(
    () => (window.__h = document.querySelector('#now [data-act="hold"]')),
  )
  const alarm0 = party.alarm()
  await clara.click('#cheer')
  await tv.waitForTimeout(2200)
  const sameBtn = await ana.evaluate(
    () =>
      window.__h !== null &&
      window.__h === document.querySelector('#now [data-act="hold"]'),
  )
  out.check(
    `${TAG} 1b: counting bar, stable host buttons, cheers keep deadline`,
    cnt.barVis &&
      cnt.next.includes('Ben') &&
      Number(cnt.ring) >= 12 &&
      !cnt.hits &&
      cnt.overflow <= 0 &&
      sameBtn &&
      party.alarm() === alarm0,
    { cnt, sameBtn },
  )
  await shot(tv, `tv-${VP.width}-01-counting.png`)
  await shot(ana, `phone-${VP.width}-01-counting.png`)

  // Double-OK holds once; Pause (19) never continues.
  await tv.keyboard.press('Enter')
  await tv.waitForTimeout(150)
  await tv.keyboard.press('Enter')
  await tv.waitForFunction(
    () =>
      document.getElementById('score-act-label')?.textContent === 'Continue',
  )
  await tv.keyboard.press('Pause')
  await tv.waitForTimeout(200)
  const held = await inspectTv(tv)
  out.check(
    `${TAG} 2: double-OK holds once and Pause never continues`,
    held.next.includes('Held') && held.act === 'Continue' && !held.hits,
    held,
  )
  await shot(tv, `tv-${VP.width}-02-held.png`)

  // Ben's YT video -> Played-why shown -> 0 iframes + first cheer glides 0.6s.
  await ana.click('#now [data-act="continue"]')
  await waitScreen(tv, 'intro')
  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'playing')
  await ana.click('#played [data-act="open-played"]')
  const why = await ana.evaluate(
    () => document.querySelector('.played-why')?.textContent?.trim() ?? '',
  )
  await tv.evaluate(() => window.__end())
  await waitScreen(tv, 'score')
  await tv.waitForTimeout(300)
  const vid = await inspectTv(tv)
  await clara.click('#cheer')
  await tv.waitForTimeout(100)
  const glide = await tv.evaluate(
    () => document.getElementById('score-singer')?.style.transition ?? '',
  )
  await tv.waitForTimeout(600)
  out.check(
    `${TAG} 3: unscored video removes iframe, played-why shown, first cheer glides`,
    vid.iframes === 0 &&
      !vid.hasOrb &&
      vid.count === '' &&
      why.length > 0 &&
      glide.includes('0.6s'),
    { vid, why, glide },
  )
  await shot(tv, `tv-${VP.width}-03-unscored-video.png`)

  // Switch OFF -> Skip Clara during intro (0 iframes) -> Show on TV with print -> reload -> Back.
  await ana.click('[data-act="auto-advance"]')
  await ana.click('#now [data-act="continue"]')
  await waitScreen(tv, 'intro')
  await ana.click('#now [data-act="skip"]')
  await ana.click('#now [data-act="skip"]')
  await waitScreen(tv, 'idle')
  // A skipped video's frame waits a moment for the next one before it goes.
  await tv.waitForTimeout(2000)
  const idleIf = await tv.evaluate(
    () => document.querySelectorAll('iframe').length,
  )
  await ana.click('#played li:last-child [data-act="open-played"]')
  await ana.click('.played-actions [data-act="show-played"]')
  await waitScreen(tv, 'score')
  await bySel(tv, '#score-orb .orb.is-landed')
  await tv.waitForTimeout(1500)
  const rep = await inspectTv(tv)
  out.check(
    `${TAG} 4: skip-during-intro 0 iframes; Show on TV shows print`,
    idleIf === 0 &&
      rep.iframes === 0 &&
      rep.lit > 0 &&
      rep.next.includes('Played earlier') &&
      !rep.hits,
    { idleIf, rep },
  )
  await shot(tv, `tv-${VP.width}-04-show-on-tv.png`)

  await tv.reload()
  await waitScreen(tv, 'score')
  await bySel(tv, '#score-orb .orb.is-landed')
  await tv.waitForTimeout(500)
  const rel = await inspectTv(tv)
  const cheerAfter = await ben.evaluate(
    () => document.getElementById('cheer')?.hidden === false,
  )
  await tv.keyboard.press('Escape')
  await waitScreen(tv, 'idle')
  out.check(
    `${TAG} 5: reload clears print, guests still cheer, Back closes card`,
    rel.hasOrb && rel.lit === 0 && cheerAfter && rel.iframes === 0,
    { rel, cheerAfter },
  )
  await shot(tv, `tv-${VP.width}-05-after-back-idle.png`)

  // Switch ON + empty queue -> Waiting card with code across reload -> song added -> countdown.
  await ana.click('[data-act="auto-advance"]')
  await add(ben, 'yt', 'vid33333333')
  await waitScreen(tv, 'intro')
  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'playing')
  await tv.evaluate(() => window.__end())
  await waitScreen(tv, 'score')
  await tv.reload()
  await waitScreen(tv, 'score')
  await tv.waitForTimeout(300)
  const wCard = await inspectTv(tv)
  await add(clara, 'yt', 'vid44444444')
  await tv.waitForFunction(
    () => document.getElementById('score-left')?.textContent?.trim() !== '',
  )
  const added = await inspectTv(tv)
  out.check(
    `${TAG} 6: waiting code survives reload and counts down when song added`,
    wCard.next.includes('ABCD-2345') &&
      wCard.next.includes('Add the next song') &&
      added.next.includes('Clara') &&
      Number(added.ring) >= 12,
    { wCard, added },
  )
  await shot(tv, `tv-${VP.width}-06-waiting-countdown.png`)
} finally {
  clearInterval(alarmTick)
  await Promise.all([
    tvObj.ctx.close(),
    anaObj.ctx.close(),
    benObj.ctx.close(),
    claraObj.ctx.close(),
  ])
  await browser.close()
}
out.done()
