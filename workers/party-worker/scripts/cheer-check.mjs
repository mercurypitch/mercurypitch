// Party check for cheering: while somebody sings, everybody else has a button
// for it under the thumb. Each tap comes up on the TV as a light in that
// guest's colour (never over a video), the count shows when the song is over,
// with who it was, and climbs with the clapping, and it stays with the song to
// the last screen of the evening.
//
// Start the party server first (pnpm dev:party), then:
//   node workers/party-worker/scripts/cheer-check.mjs [out-dir]
// Prints one line per check and ends with ALL OK or FAILED; exits 1 on a failure.

import { lineUp, joinPhone, launch, openTv, results, waitScreen, } from './check-kit.mjs'

const [OUT] = process.argv.slice(2)
const { check, done, fails } = results('cheers')
const ZOO = 'jNQXAC9IVRw'

const shot = (page, name) =>
  OUT === undefined
    ? undefined
    : page.screenshot({ path: `${OUT}/cheer-${name}.png` })

const added = (phone) =>
  phone.waitForFunction(
    () => /^Added/.test(document.getElementById('add-status').textContent),
    null,
    { timeout: 15000 },
  )

/** The button to cheer with, or null when there is none. */
const cheerButton = (phone) =>
  phone.evaluate(() => {
    const button = document.getElementById('cheer')
    if (button.offsetHeight === 0) return null
    const box = button.getBoundingClientRect()
    return {
      label: document.getElementById('cheer-label').innerText.trim(),
      color: getComputedStyle(button).backgroundColor,
      height: Math.round(box.height),
      toBottom: Math.round(window.innerHeight - box.bottom),
      aside: Math.round(document.documentElement.scrollWidth - innerWidth),
    }
  })

const saysCheer = (phone, name) =>
  phone
    .waitForFunction(
      (words) => {
        const button = document.getElementById('cheer')
        const label = document.getElementById('cheer-label')
        return button.offsetHeight > 0 && label.innerText.trim() === words
      },
      `Cheer for ${name}`,
      { timeout: 25000 },
    )
    .then(
      () => true,
      () => false,
    )

async function cheer(phone, times) {
  for (let tap = 0; tap < times; tap += 1) {
    await phone.tap('#cheer')
    await phone.waitForTimeout(60)
  }
}

/** In a page: which guest a light belongs to, by the order they came in
 * (client/guest-light.ts). */
const whose = () => {
  /** Where words stand on the page. */
  window.wordBoxes = () =>
    [...document.querySelectorAll('#app *')]
      .filter((el) => getComputedStyle(el).visibility !== 'hidden')
      .reduce((all, el) => all.concat([...el.childNodes]), [])
      .filter((node) => node.nodeType === 3 && node.data.trim() !== '')
      .map((node) => {
        const range = document.createRange()
        range.selectNodeContents(node)
        return range.getBoundingClientRect()
      })
      .filter(({ width, height }) => width > 0 && height > 0)
  window.whose = (r, g, b) => {
    if (r > g + 60 && b > g + 25) return 'ana'
    if (g > r + 60 && b > r + 50) return 'ben'
    return g > b + 70 && r > b + 50 ? 'cy' : null
  }
}

/** The lights on the page now: where their canvas is, whether any of them is
 * cut off at its edge, how much of it is lit in each guest's colour, and how
 * much of that behind words. Null where they have no place. */
const lights = (tv) =>
  tv.evaluate(() => {
    const canvas = document.getElementById('lights')
    if (canvas.offsetWidth === 0) return null
    const { width, height } = canvas
    const { data } = canvas.getContext('2d').getImageData(0, 0, width, height)
    const lit = { ana: 0, ben: 0, cy: 0 }
    // From below they may come: off the screen, or from behind the card.
    let edge = 0
    for (let y = 0; y < height; y += 1)
      for (let x = 0; x < width; x += 1) {
        const at = 4 * (y * width + x)
        const alpha = data[at + 3]
        if (x === 0 || y === 0 || x === width - 1) edge = Math.max(edge, alpha)
        if (alpha < 60) continue
        const name = window.whose(data[at], data[at + 1], data[at + 2])
        if (name !== null) lit[name] += 1
      }
    const box = canvas.getBoundingClientRect()
    const scale = width / box.width
    let behindWords = 0
    for (const { left, top, right, bottom } of window.wordBoxes()) {
      const [x1, y1] = [left - box.left, top - box.top].map((v) =>
        Math.max(0, Math.round(v * scale)),
      )
      const x2 = Math.min(width, Math.round((right - box.left) * scale))
      const y2 = Math.min(height, Math.round((bottom - box.top) * scale))
      for (let y = y1; y < y2; y += 1)
        for (let x = x1; x < x2; x += 1)
          if (data[4 * (y * width + x) + 3] > 60) behindWords += 1
    }
    const player = document.getElementById('player-box')
    const film = player.getBoundingClientRect()
    const hasVideo =
      getComputedStyle(player).visibility !== 'hidden' &&
      !document.body.className.includes('is-song')
    return {
      ...lit,
      edge,
      behindWords,
      left: Math.round(box.left),
      overVideo:
        hasVideo &&
        box.bottom >
          document.getElementById('player-wrap').getBoundingClientRect().top +
            1 &&
        box.left < film.right - 1 &&
        box.right > film.left + 1 &&
        box.top < film.bottom - 1 &&
        box.bottom > film.top + 1,
    }
  })

/** What they show over a while: lights come and go. */
async function watch(tv, seconds) {
  const seen = []
  for (let n = 0; n < seconds * 10; n += 1) {
    const now = await lights(tv)
    if (now !== null) seen.push(now)
    await tv.waitForTimeout(200)
  }
  const most = (key) => Math.max(0, ...seen.map((now) => now[key]))
  return {
    ana: most('ana'),
    ben: most('ben'),
    cy: most('cy'),
    edge: most('edge'),
    behindWords: most('behindWords'),
    left: Math.min(...seen.map(({ left }) => left)),
    overVideo: seen.some(({ overVideo }) => overVideo),
  }
}

/** The most of our own stage that was lit in Ana's colour: down in the corners,
 * and in the rest of it. */
async function corners(tv, seconds) {
  const seen = []
  for (let n = 0; n < seconds * 10; n += 1) {
    seen.push(
      await tv.evaluate(() => {
        const canvas = document.getElementById('song-stage')
        const { width, height } = canvas
        const { data } = canvas
          .getContext('2d')
          .getImageData(0, 0, width, height)
        const lit = { left: 0, right: 0, rest: 0 }
        for (let at = 0; at < data.length; at += 4) {
          const [r, g, b] = [data[at], data[at + 1], data[at + 2]]
          if (r < 170 || window.whose(r, g, b) !== 'ana') continue
          const x = (at / 4) % width
          const y = Math.floor(at / 4 / width)
          if (y < 0.635 * height) lit.rest += 1
          else if (x < 0.27 * width) lit.left += 1
          else if (x > 0.73 * width) lit.right += 1
          else lit.rest += 1
        }
        return lit
      }),
    )
    await tv.waitForTimeout(60)
  }
  const most = (key) => Math.max(...seen.map((now) => now[key]))
  return { left: most('left'), right: most('right'), rest: most('rest') }
}

const card = (tv) =>
  tv.evaluate(() => {
    const seen = (id) => {
      const el = document.getElementById(id)
      return el.offsetHeight === 0
        ? ''
        : el.innerText.replace(/\s+/g, ' ').trim()
    }
    return {
      cheers: seen('score-count'),
      singer: seen('score-singer'),
      title: seen('score-title'),
      fans: [...document.querySelectorAll('#score-fans .fan')].map((fan) =>
        [...fan.children].map((part) => part.textContent).join(' '),
      ),
      orb: document.getElementById('score-orb').offsetHeight,
    }
  })

/** A guest's colour, where their name stands. */
const inkIn = (page, selector) =>
  page.evaluate(
    (one) => getComputedStyle(document.querySelector(one)).color,
    selector,
  )
const PINK = 'rgb(255, 107, 176)'
const AQUA = 'rgb(99, 242, 220)'
const LIME = 'rgb(184, 240, 74)'

const cheerCount = (phone) =>
  phone.evaluate(() => document.getElementById('cheer-count').innerText)

const browser = await launch()
try {
  const { page: tv, session } = await openTv(browser, {
    width: 1920,
    height: 1080,
    fails,
    prepare: whose,
  })
  const phones = {}
  for (const name of ['Ana', 'Ben', 'Cy'])
    phones[name] = (
      await joinPhone(browser, session.code, name, { fails })
    ).page
  const { Ana: ana, Ben: ben, Cy: cy } = phones
  await ana.fill('#add-input', `https://youtu.be/${ZOO}`)
  await ana.click('#add-button')
  await added(ana)
  await ben.click('#tab-ours')
  await ben.click('[data-song="josephine"]')
  await added(ben)
  check(
    'nobody to cheer for before the party starts',
    (await cheerButton(ben)) === null,
  )
  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'intro')
  await tv.waitForTimeout(800)
  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'playing')

  // A video, the queue beside it.
  const hasButtons =
    (await saysCheer(ben, 'Ana')) && (await saysCheer(cy, 'Ana'))
  const button = await cheerButton(ben)
  check(
    'everybody but the singer has the button, under the thumb',
    hasButtons &&
      button.height >= 56 &&
      button.toBottom <= 40 &&
      button.aside <= 0 &&
      (await cheerButton(ana)) === null,
    { button, ana: await cheerButton(ana) },
  )
  const colours = {
    button: button.color,
    cy: (await cheerButton(cy)).color,
    tv: await inkIn(tv, '[data-at="stage"] .q-name'),
    phone: await inkIn(ben, '.now-who'),
    me: await inkIn(ben, '#me-name'),
    next: await inkIn(tv, '[data-at="1"] .q-name'),
  }
  check(
    'everybody has a colour of their own, the same on all screens',
    colours.button === AQUA &&
      colours.cy === LIME &&
      colours.tv === PINK &&
      colours.phone === PINK &&
      colours.me === AQUA &&
      colours.next === AQUA,
    colours,
  )
  const foot = await ben.evaluate(async () => {
    window.scrollTo(0, document.documentElement.scrollHeight)
    await new Promise((resolve) => setTimeout(resolve, 200))
    const last = document.querySelector('.foot').getBoundingClientRect().bottom
    const bar = document.getElementById('cheer').getBoundingClientRect().top
    window.scrollTo(0, 0)
    return { last: Math.round(last), bar: Math.round(bar) }
  })
  check('it hides nothing at the end of the page', foot.last <= foot.bar, foot)
  await shot(ben, 'phone-1-button')
  await ben.click('#tab-youtube')
  await ben.focus('#add-input')
  const typing = await ben.isVisible('#cheer')
  await ben.evaluate(() => document.activeElement.blur())
  check(
    'a keyboard has the room to itself',
    !typing && (await ben.isVisible('#cheer')),
  )

  await cheer(ben, 1)
  await ben.waitForTimeout(150)
  await shot(ben, 'phone-2-tap')
  await cheer(ben, 2)
  await cheer(cy, 2)
  const watching = watch(tv, 2.6)
  await tv.waitForTimeout(700)
  await shot(tv, '1-beside-a-video')
  await tv.waitForTimeout(500)
  await shot(tv, '1b-beside-a-video')
  const rail = await watching
  check(
    'lights in Ben’s and Cy’s colours go up beside the video, never over it',
    rail.ben > 100 && rail.cy > 100 && rail.ana === 0 && !rail.overVideo,
    rail,
  )
  check('and none of them is cut off', rail.edge < 25, rail.edge)
  const own = [await cheerCount(ben), await cheerCount(cy)]
  check('each phone tells its own count', own.join() === '3,2', own)
  await tv.keyboard.press('ArrowUp')
  await tv.waitForTimeout(400)
  await cheer(cy, 1)
  await tv.waitForTimeout(500)
  const full = await lights(tv)
  check('a video on the whole screen stays untouched', full === null, full)

  // It ends: the count, and the clapping.
  await tv.evaluate(() => window.__end())
  await waitScreen(tv, 'score')
  const over = await card(tv)
  check(
    'when it ends Ana gets a card with the count, and who it was',
    over.cheers === '6 cheers' &&
      over.singer === 'Ana' &&
      over.fans.join() === 'Ben 3,Cy 3' &&
      over.orb === 0,
    over,
  )
  await tv.waitForTimeout(900)
  await shot(tv, '2-card')
  check(
    'the others still cheer for her',
    (await saysCheer(cy, 'Ana')) && (await saysCheer(ben, 'Ana')),
  )
  await cheer(cy, 3)
  const applause = watch(tv, 2)
  await tv.waitForTimeout(1100)
  await shot(tv, '3-card-clapping')
  const more = await card(tv)
  const behind = await applause
  check(
    'the count climbs with every cheer, and so does Cy’s',
    more.cheers === '9 cheers' && more.fans.join() === 'Cy 6,Ben 3',
    more,
  )
  check(
    'and the lights open on both sides of it, behind no word',
    behind.cy > 1000 && behind.left === 0 && behind.behindWords < 50,
    behind,
  )
  await ana.waitForFunction(
    () => /^9\scheers/.test(document.getElementById('scored-cheers').innerText),
    null,
    { timeout: 6000 },
  )
  const scored = await ana.evaluate(() => ({
    text: document.getElementById('scored').innerText.replace(/\s+/g, ' '),
    orb: document.getElementById('scored-orb').offsetHeight,
  }))
  check(
    'Ana’s phone tells her, too',
    /You sang .* 9 cheers from Cy and Ben/.test(scored.text) &&
      scored.orb === 0,
    scored,
  )
  await ana.evaluate(() => window.scrollTo(0, 0))
  await shot(ana, 'phone-3-singer')
  await waitScreen(tv, 'intro', 20000)
  const intro = {
    singer: await tv.innerText('#intro-singer'),
    count: (await lineUp(tv)).left,
  }
  check(
    'then Ben is called up, with the whole count',
    intro.singer === 'Ben' && intro.count >= 4,
    intro,
  )

  // One of our own songs has the whole screen.
  await waitScreen(tv, 'playing')
  check('Ana can cheer for Ben', await saysCheer(ana, 'Ben'))
  check('and he can’t', (await cheerButton(ben)) === null)
  const before = await corners(tv, 1)
  await cheer(ana, 3)
  const ours = corners(tv, 2.4)
  await tv.waitForTimeout(1100)
  await shot(tv, '4-our-stage')
  const during = await ours
  check(
    'on our own stage they open down in its corners, beside the words',
    before.left + before.right < 20 &&
      during.left > 120 &&
      during.right > 120 &&
      during.rest <= before.rest + 20 &&
      (await lights(tv)) === null,
    { before, during },
  )
  await tv.evaluate(() => {
    const audio = document.getElementById('song-audio')
    audio.currentTime = audio.duration - 0.6
  })
  await waitScreen(tv, 'score')
  const second = await card(tv)
  check(
    'nobody listened to him, so it’s the cheers that count',
    second.cheers === '3 cheers' && second.singer === 'Ben' && second.orb === 0,
    second,
  )

  // Good night.
  await ana.click('#end')
  await ana.click('#end')
  await waitScreen(tv, 'ended')
  const encore = await watch(tv, 4)
  check(
    'the last screen has everybody’s lights once more',
    encore.ana > 300 &&
      encore.ben > 300 &&
      encore.cy > 300 &&
      encore.behindWords < 50,
    encore,
  )
  const night = await tv.evaluate(() => {
    const words = (el) => el.innerText.replace(/\s+/g, ' ').trim()
    const [line, label, count, singer] = [
      'ended-count',
      'best-label',
      'best-cheers',
      'best-singer',
    ].map((id) => words(document.getElementById(id)))
    const cells = [...document.querySelectorAll('#set-list .cheers')]
    const rows = [...document.querySelectorAll('#set-list li')]
    return {
      line,
      label,
      count,
      singer,
      rows: cells.map(words),
      // Each in the row of its song, and none on another.
      inRow: cells.map((cell) => {
        const [box, row] = [cell, cell.closest('li')].map((el) =>
          el.getBoundingClientRect(),
        )
        return box.top >= row.top - 1 && box.bottom <= row.bottom + 1
      }),
      songs: rows.length,
    }
  })
  check(
    'the evening ends with the song that had the most, and all counts in the list',
    night.line === '2 songs, 2 singers, 12 cheers' &&
      night.label === 'Most cheers' &&
      night.count === '9 cheers' &&
      night.singer === 'Ana' &&
      night.rows.join() === '9 cheers,3 cheers' &&
      night.inRow.join() === 'true,true',
    night,
  )
  await tv.waitForTimeout(3500)
  const dark = await watch(tv, 1)
  check('once', dark.ana + dark.ben + dark.cy === 0, dark)
  await shot(tv, '5-good-night')
  await ben.waitForSelector('#set-list li')
  check('nobody to cheer for any more', (await cheerButton(ben)) === null)
  await shot(ben, 'phone-4-good-night')
} catch (error) {
  fails.push(String(error))
  console.log('FAIL', String(error).slice(0, 400))
} finally {
  await browser.close()
}
done()
