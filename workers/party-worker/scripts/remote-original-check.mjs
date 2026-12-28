// Party TV remote check for the original singer slider: drives the slider with
// remote keys only at 1280x720 and 1920x1080, checking Left open at last level,
// Left/Right stepping and held-arrow repeat, Off left of 10 with SVG icon and
// word, OK keeping and closing without pausing, Up/Down/auto-hide keeping and
// closing, Back restoring the prior setting, "OK keeps it" key hint, pointer
// clicks on Off and the toggle button, and readable safe-area layout with no
// clipping or overlap.
// It needs the installed Chrome: Playwright's own Chromium can't decode AAC.
//
// Start the party server first (pnpm dev:party), then:
//   node workers/party-worker/scripts/remote-original-check.mjs [out-dir] [width] [height]
// Prints one line per check and ends with ALL OK or FAILED; exits 1 on a failure.

import { readFileSync } from 'node:fs'
import { BASE, joinPhone, launch, openTv, results, tone, waitScreen, } from './check-kit.mjs'

const OUT = process.argv[2]
const W = Number(process.argv[3] || 1920)
const H = Number(process.argv[4] || 1080)
const { check, done, fails } = results(`remote-original ${W}x${H}`)

/** Repeats the AAC frames of the 3 s fixture so the song plays through the check. */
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
const backing = tone(65)

const browser = await launch('chrome')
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
  // Put a real page before /tv in history so unguarded history.back() leaves /tv.
  await tv.goto(`${BASE}/party/terms`)
  await tv.goto(`${BASE}/tv`)
  await tv.waitForFunction(
    () => document.getElementById('top').className.includes('is-online'),
    null,
    { timeout: 15000 },
  )
  await context.route('**/instrumental.m4a', (route) =>
    route.fulfill({ contentType: 'audio/wav', body: backing }),
  )
  await context.route('**/vocal.m4a', (route) =>
    route.fulfill({
      contentType: 'audio/mp4',
      headers: { 'access-control-allow-origin': '*' },
      body: clip,
    }),
  )
  const shot = (name) =>
    OUT ? tv.screenshot({ path: `${OUT}/remote-${W}-${name}.png` }) : undefined

  const { page: ana } = await joinPhone(browser, session.code, 'Ana', { fails })
  await ana.click('#tab-ours')
  await ana.click('[data-song="josephine"]')
  await ana.waitForFunction(() =>
    /^Added/.test(document.getElementById('add-status').textContent),
  )

  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'intro')
  await tv.waitForTimeout(800)
  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'playing')
  await tv.waitForFunction(
    () => document.getElementById('pill-original').offsetWidth > 0,
    null,
    { timeout: 10000 },
  )

  const readTv = () =>
    tv.evaluate(() => {
      const shown = (id) => document.getElementById(id).offsetWidth > 0
      const slider = document.getElementById('original-slider')
      const offBtn = document.getElementById('original-off')
      const keys = document.getElementById('original-keys')
      const knob = document.getElementById('original-knob')
      const knobShown = getComputedStyle(knob).display !== 'none'
      const small = []
      for (const el of document.querySelectorAll('#controls *')) {
        const own = [...el.childNodes].some(
          (n) => n.nodeType === 3 && n.textContent.trim() !== '',
        )
        const box = el.getBoundingClientRect()
        const style = getComputedStyle(el)
        if (!own || box.width === 0 || style.visibility === 'hidden') continue
        const size = parseFloat(style.fontSize)
        if (size < innerWidth * 0.0125 - 0.05)
          small.push(`${el.textContent.trim()} ${size.toFixed(1)}`)
      }
      const boxes = [
        ...document.querySelectorAll(
          '#controls .pill, #original-slider, .slider-keys-pill',
        ),
      ]
        .filter((el) => el.offsetWidth > 0)
        .map((el) => {
          const r = el.getBoundingClientRect()
          return {
            id: el.id || el.className,
            l: Math.round(r.left),
            t: Math.round(r.top),
            r: Math.round(r.right),
            b: Math.round(r.bottom),
          }
        })
      let overlap = false
      for (let i = 0; i < boxes.length; i += 1) {
        for (let j = i + 1; j < boxes.length; j += 1) {
          const a = boxes[i]
          const b = boxes[j]
          if (a.l < b.r - 1 && a.r > b.l + 1 && a.t < b.b - 1 && a.b > b.t + 1)
            overlap = true
        }
      }
      const inSafe = boxes.every(
        (b) =>
          b.l >= Math.round(innerWidth * 0.05) - 2 &&
          b.r <= Math.round(innerWidth * 0.95) + 2 &&
          b.t >= 0 &&
          b.b <= Math.round(innerHeight * 0.95) + 2,
      )
      const qr = document.querySelector('.side-join')
      const qrVisible = qr !== null && qr.offsetWidth > 0
      const clearOfQr =
        !qrVisible ||
        boxes.every((b) => b.r <= Math.round(qr.getBoundingClientRect().left))
      const knobPct = parseFloat(knob.style.left)
      const level = Math.round(((knobPct / 100) * 90 + 5) / 10) * 10
      return {
        wide: document.body.className.includes('is-wide'),
        sliding: document.body.className.includes('is-sliding'),
        lit: document
          .getElementById('pill-original')
          .className.includes('is-lit'),
        slider: shown('original-slider'),
        isOff: slider.className.includes('is-off'),
        offText: offBtn.textContent.trim(),
        offHasSvg: offBtn.querySelector('svg') !== null,
        offPressed: offBtn.getAttribute('aria-pressed'),
        knobShown,
        level,
        keysShown: shown('original-keys'),
        keysText: keys.textContent.replace(/\s+/g, ' ').trim(),
        inSafe,
        overlap,
        clearOfQr,
        small,
      }
    })

  const onPhone = () =>
    ana.evaluate(() => {
      const btn = document.querySelector('[data-act="original"]')
      const range = document.getElementById('original-level')
      return {
        on: btn?.getAttribute('aria-pressed') ?? null,
        level: range === null ? null : Number(range.value),
        paused: document.querySelector('[data-act="resume"]') !== null,
      }
    })

  const waitPhone = async (pred) => {
    const end = Date.now() + 5000
    let last = await onPhone()
    while (!pred(last) && Date.now() < end) {
      await tv.waitForTimeout(80)
      last = await onPhone()
    }
    return last
  }

  // 1. Left opens the slider at the last level (50), with the key hint.
  await tv.keyboard.press('ArrowLeft')
  await tv.waitForTimeout(200)
  const opened = await readTv()
  check(
    'Left opens slider at 50 with OK keeps it hint and clean layout',
    opened.sliding &&
      opened.slider &&
      opened.lit &&
      !opened.isOff &&
      opened.level === 50 &&
      opened.knobShown &&
      opened.keysShown &&
      opened.keysText === 'OK keeps it' &&
      opened.offText === 'Off' &&
      opened.offHasSvg &&
      opened.inSafe &&
      !opened.overlap &&
      opened.small.length === 0,
    opened,
  )
  await shot('1-open')

  const holdKey = async (key, ms) => {
    await tv.keyboard.down(key)
    const end = Date.now() + ms
    while (Date.now() < end) {
      await tv.waitForTimeout(50)
      await tv.keyboard.down(key)
    }
    await tv.keyboard.up(key)
  }

  // 2. Right steps once; holding Right keeps moving across stops.
  await tv.keyboard.press('ArrowRight')
  await tv.waitForTimeout(100)
  const stepped = await readTv()
  await holdKey('ArrowRight', 550)
  const heldRight = await readTv()
  check(
    'Right steps and held Right keeps moving along the slider',
    stepped.level === 60 && heldRight.level >= 80,
    { stepped: stepped.level, heldRight: heldRight.level },
  )

  // Held Left walks back down all the way to Off.
  await holdKey('ArrowLeft', 1650)
  await tv.waitForTimeout(150)
  const atOff = await readTv()
  const phoneOff = await waitPhone((p) => p.on === 'false')
  check(
    'held Left reaches Off left of 10, stays open with Off lit and knob hidden',
    atOff.sliding &&
      atOff.slider &&
      atOff.isOff &&
      !atOff.lit &&
      !atOff.knobShown &&
      atOff.offPressed === 'true' &&
      atOff.inSafe &&
      !atOff.overlap &&
      atOff.small.length === 0 &&
      phoneOff.on === 'false',
    { atOff, phoneOff },
  )
  await shot('2-off')

  // Right from Off returns to 10; Left at 10 goes back to Off.
  await tv.keyboard.press('ArrowRight')
  await tv.waitForTimeout(120)
  const atTen = await readTv()
  await tv.keyboard.press('ArrowLeft')
  await tv.waitForTimeout(120)
  const backOff = await readTv()
  check(
    'Right from Off goes to 10 and one Left at 10 returns to Off',
    !atTen.isOff &&
      atTen.level === 10 &&
      atTen.knobShown &&
      backOff.isOff &&
      backOff.sliding,
    { atTen: atTen.level, backOff: backOff.isOff },
  )

  // Move to 70 and confirm with OK: keeps 70, closes slider, does not pause.
  await tv.keyboard.press('ArrowRight') // 10
  for (let n = 0; n < 6; n += 1) await tv.keyboard.press('ArrowRight') // 70
  await tv.waitForTimeout(100)
  await tv.keyboard.press('Enter')
  await tv.waitForTimeout(200)
  const kept = await readTv()
  const phoneKept = await waitPhone((p) => p.on === 'true' && p.level === 70)
  check(
    'OK keeps the setting (70) and closes the slider without pausing',
    !kept.sliding &&
      !kept.slider &&
      !kept.keysShown &&
      kept.lit &&
      kept.level === 70 &&
      kept.inSafe &&
      !kept.overlap &&
      phoneKept.on === 'true' &&
      phoneKept.level === 70 &&
      !phoneKept.paused,
    { kept, phoneKept },
  )
  await shot('3-closed')

  // Back (Escape) restores prior setting (on@70) after moving to Off.
  await tv.keyboard.press('ArrowLeft')
  for (let n = 0; n < 7; n += 1) await tv.keyboard.press('ArrowLeft')
  await tv.waitForTimeout(100)
  const beforeEsc = await readTv()
  await tv.keyboard.press('Escape')
  await tv.waitForTimeout(200)
  const afterEsc = await readTv()
  const phoneRestored = await waitPhone(
    (p) => p.on === 'true' && p.level === 70,
  )
  check(
    'Back (Escape) closes the slider and restores on@70 from before opening',
    beforeEsc.isOff &&
      !afterEsc.sliding &&
      !afterEsc.slider &&
      afterEsc.lit &&
      afterEsc.level === 70 &&
      phoneRestored.on === 'true' &&
      phoneRestored.level === 70,
    { beforeEsc: beforeEsc.isOff, afterEsc, phoneRestored },
  )

  // LG webOS Back: keydown 461 followed immediately by history.back().
  const tvBack461 = async () => {
    await tv.evaluate(() => {
      const ev = new KeyboardEvent('keydown', { cancelable: true })
      Object.defineProperty(ev, 'keyCode', { value: 461 })
      Object.defineProperty(ev, 'which', { value: 461 })
      document.dispatchEvent(ev)
      window.history.back()
    })
    await tv.waitForTimeout(250)
  }

  // Full screen + slider open -> Back cancels slider only, stays full screen on /tv.
  await tv.keyboard.press('ArrowLeft')
  await tv.keyboard.press('ArrowRight') // 80
  await tv.waitForTimeout(150)
  await tvBack461()
  const afterBackOpenWide = await readTv()
  check(
    'webOS Back (461 + history.back) in full screen cancels open slider only',
    /\/tv/.test(tv.url()) &&
      afterBackOpenWide.wide &&
      !afterBackOpenWide.sliding &&
      afterBackOpenWide.lit &&
      afterBackOpenWide.level === 70,
    { url: tv.url(), ...afterBackOpenWide },
  )

  // Full screen + slider closed -> Back leaves full screen only, stays on /tv.
  await tvBack461()
  const afterBackClosedWide = await readTv()
  check(
    'webOS Back (461 + history.back) in full screen leaves full screen only',
    /\/tv/.test(tv.url()) &&
      !afterBackClosedWide.wide &&
      !afterBackClosedWide.sliding &&
      afterBackClosedWide.lit &&
      afterBackClosedWide.level === 70,
    { url: tv.url(), ...afterBackClosedWide },
  )

  // Not full screen + slider open -> Back cancels slider only, stays on /tv.
  await tv.keyboard.press('ArrowLeft')
  await tv.keyboard.press('ArrowRight') // 80
  await tv.waitForTimeout(150)
  await tvBack461()
  const afterBackOpenSplit = await readTv()
  check(
    'webOS Back (461 + history.back) beside queue cancels open slider and stays on /tv',
    /\/tv/.test(tv.url()) &&
      !afterBackOpenSplit.wide &&
      !afterBackOpenSplit.sliding &&
      afterBackOpenSplit.lit &&
      afterBackOpenSplit.level === 70,
    { url: tv.url(), ...afterBackOpenSplit },
  )

  // Samsung Tizen Back (10009, no browser history.back): cancels slider, leaves
  // full screen, and leaves the key un-prevented when plain.
  const tvBack10009 = async () => {
    const prevented = await tv.evaluate(() => {
      const ev = new KeyboardEvent('keydown', { cancelable: true })
      Object.defineProperty(ev, 'keyCode', { value: 10009 })
      Object.defineProperty(ev, 'which', { value: 10009 })
      document.dispatchEvent(ev)
      const up = new KeyboardEvent('keyup', { cancelable: true })
      Object.defineProperty(up, 'keyCode', { value: 10009 })
      Object.defineProperty(up, 'which', { value: 10009 })
      document.dispatchEvent(up)
      return ev.defaultPrevented
    })
    await tv.waitForTimeout(250)
    return prevented
  }

  await tv.keyboard.press('ArrowUp') // back to full screen
  await tv.waitForTimeout(150)
  await tv.keyboard.press('ArrowLeft') // open at 70
  await tv.keyboard.press('ArrowRight') // 80
  await tv.waitForTimeout(150)
  const s1Prev = await tvBack10009()
  const s1State = await readTv()
  const s2Prev = await tvBack10009()
  const s2State = await readTv()
  const s3Prev = await tvBack10009()
  await tv.keyboard.press('ArrowLeft') // open beside queue at 70
  await tv.keyboard.press('ArrowRight') // 80
  await tv.waitForTimeout(150)
  const s4Prev = await tvBack10009()
  const s4State = await readTv()
  check(
    'Samsung Back (10009) cancels slider, leaves full screen, and passes through when plain',
    /\/tv/.test(tv.url()) &&
      s1Prev &&
      s1State.wide &&
      !s1State.sliding &&
      s1State.level === 70 &&
      s2Prev &&
      !s2State.wide &&
      !s2State.sliding &&
      !s3Prev &&
      s4Prev &&
      !s4State.wide &&
      !s4State.sliding &&
      s4State.level === 70,
    { s1Prev, s1State, s2Prev, s2State, s3Prev, s4Prev, s4State },
  )

  // Guest moves slider on phone while TV slider is open -> Back returns to guest's level.
  await tv.keyboard.press('ArrowUp') // back to full screen
  await tv.waitForTimeout(150)
  await tv.keyboard.press('ArrowLeft') // open at 70
  await tv.waitForTimeout(200)
  await ana.evaluate(() => {
    const range = document.getElementById('original-level')
    range.value = '40'
    range.dispatchEvent(new Event('input', { bubbles: true }))
    range.dispatchEvent(new Event('change', { bubbles: true }))
  })
  await tv.waitForTimeout(350)
  await tv.keyboard.press('ArrowRight') // 50
  await tv.waitForTimeout(150)
  await tvBack461()
  const afterGuestBack = await readTv()
  const phoneAfterGuestBack = await waitPhone(
    (p) => p.on === 'true' && p.level === 40,
  )
  check(
    'guest phone change while TV slider is open becomes what Back returns to',
    afterGuestBack.wide &&
      !afterGuestBack.sliding &&
      afterGuestBack.lit &&
      afterGuestBack.level === 40 &&
      phoneAfterGuestBack.on === 'true' &&
      phoneAfterGuestBack.level === 40,
    { afterGuestBack, phoneAfterGuestBack },
  )

  // Restore to 70 so subsequent steps keep their baseline.
  await tv.keyboard.press('ArrowLeft')
  for (let n = 0; n < 3; n += 1) await tv.keyboard.press('ArrowRight') // 70
  await tv.keyboard.press('Enter')
  await tv.waitForTimeout(200)

  // Keep Off with OK; later Left opens at last kept level (70), and Back restores Off.
  await tv.keyboard.press('ArrowLeft')
  for (let n = 0; n < 7; n += 1) await tv.keyboard.press('ArrowLeft')
  await tv.keyboard.press('Enter')
  await tv.waitForTimeout(150)
  const keptOff = await readTv()
  await tv.keyboard.press('ArrowLeft')
  await tv.waitForTimeout(150)
  const reopened = await readTv()
  await tv.keyboard.press('ArrowRight') // 80
  await tv.keyboard.press('Escape')
  await tv.waitForTimeout(150)
  const restoredOff = await readTv()
  check(
    'OK keeps Off, later Left reopens at last level (70), and Back restores Off',
    !keptOff.sliding &&
      !keptOff.lit &&
      reopened.sliding &&
      reopened.lit &&
      reopened.level === 70 &&
      !restoredOff.sliding &&
      !restoredOff.lit,
    {
      keptOff: keptOff.lit,
      reopened: reopened.level,
      restoredOff: restoredOff.lit,
    },
  )

  // Up closes and keeps; split view beside the queue stays clear of QR code.
  await tv.keyboard.press('ArrowLeft')
  await tv.keyboard.press('ArrowLeft') // 60
  await tv.keyboard.press('ArrowUp')
  await tv.waitForTimeout(150)
  const afterUp = await readTv()
  check(
    'Up closes the slider and keeps the setting (60)',
    !afterUp.sliding && afterUp.lit && afterUp.level === 60 && afterUp.wide,
    afterUp,
  )
  // Enter split view (beside queue) and open slider there.
  await tv.keyboard.press('ArrowUp')
  await tv.waitForTimeout(200)
  await tv.keyboard.press('ArrowLeft')
  await tv.waitForTimeout(200)
  const splitOpen = await readTv()
  check(
    'beside the queue, open slider and key hint stay clear of QR code and in safe area',
    !splitOpen.wide &&
      splitOpen.sliding &&
      splitOpen.keysShown &&
      splitOpen.clearOfQr &&
      splitOpen.inSafe &&
      !splitOpen.overlap &&
      splitOpen.small.length === 0,
    splitOpen,
  )
  await shot('4-split-open')

  // Down closes and keeps; auto-hide after 5 s closes and keeps.
  await tv.keyboard.press('ArrowDown')
  await tv.waitForTimeout(150)
  const afterDown = await readTv()
  await tv.keyboard.press('ArrowLeft')
  await tv.keyboard.press('ArrowLeft') // 50
  await tv.waitForTimeout(5400)
  const afterAuto = await readTv()
  check(
    'Down and 5 s auto-hide both close the slider and keep the setting',
    !afterDown.sliding &&
      afterDown.lit &&
      !afterAuto.sliding &&
      afterAuto.lit &&
      afterAuto.level === 50,
    { afterDown: afterDown.sliding, afterAuto },
  )

  // Pointer clicks: clicking Off works, clicking button toggles on and off.
  await tv.click('#pill-original')
  await tv.waitForTimeout(150)
  await tv.click('#original-off')
  await tv.waitForTimeout(150)
  const clickedOff = await readTv()
  await tv.click('#pill-original')
  await tv.waitForTimeout(150)
  const clickedOn = await readTv()
  await tv.click('#pill-original')
  await tv.waitForTimeout(150)
  const clickedToggleOff = await readTv()
  check(
    'pointer click on Off turns it off, and clicking the button still toggles on and off',
    clickedOff.sliding &&
      clickedOff.isOff &&
      !clickedOff.lit &&
      clickedOn.sliding &&
      clickedOn.lit &&
      !clickedToggleOff.sliding &&
      !clickedToggleOff.lit,
    {
      clickedOff: clickedOff.isOff,
      clickedOn: clickedOn.lit,
      clickedToggleOff: clickedToggleOff.lit,
    },
  )
} catch (error) {
  fails.push(`threw ${String(error?.message ?? error).split('\n')[0]}`)
} finally {
  await browser.close()
}
done()
