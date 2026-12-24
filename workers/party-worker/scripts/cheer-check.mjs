// Party check for cheering: while somebody sings, everybody else has a button
// for it under the thumb. Each tap comes up on the TV as a light in that
// guest's colour (never over a video), the count shows when the song is over
// and climbs with the clapping, and it stays with the song to the last screen
// of the evening.
//
// Start the party server first (pnpm dev:party), then:
//   node workers/party-worker/scripts/cheer-check.mjs [out-dir]
// Prints one line per check and ends with ALL OK or FAILED; exits 1 on a failure.

import { joinPhone, launch, openTv, results, waitScreen } from './check-kit.mjs'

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
      label: button.innerText.trim(),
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
        return button.offsetHeight > 0 && button.innerText.trim() === words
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

/** The places where lights can fly now: where each is, and how many of its
 * bright spots are in each guest's colour. */
const zones = (tv) =>
  tv.evaluate(() => {
    const hues = {
      blue: ([r, , b]) => b > r + 70,
      pink: ([r, g, b]) => r > g + 40 && b > g + 20,
      gold: ([r, g, b]) => r > b + 60 && g > b + 25,
    }
    const player = document.getElementById('player-box')
    const film = player.getBoundingClientRect()
    const hasVideo =
      getComputedStyle(player).visibility !== 'hidden' &&
      !document.body.className.includes('is-song')
    return [...document.querySelectorAll('.cheer-zone')]
      .filter((zone) => zone.offsetWidth > 0)
      .map((zone) => {
        const box = zone.getBoundingClientRect()
        const canvas = zone.querySelector('canvas')
        const found = { blue: 0, pink: 0, gold: 0 }
        if (canvas !== null) {
          const { data } = canvas
            .getContext('2d')
            .getImageData(0, 0, canvas.width, canvas.height)
          for (let at = 0; at < data.length; at += 4) {
            if (data[at + 3] < 60) continue
            for (const [name, isIt] of Object.entries(hues))
              if (isIt(data.subarray(at, at + 3))) found[name] += 1
          }
        }
        return {
          place: `${Math.round(box.left)}-${Math.round(box.right)}`,
          overVideo:
            hasVideo &&
            box.left < film.right - 1 &&
            box.right > film.left + 1 &&
            box.top < film.bottom - 1 &&
            box.bottom > film.top + 1,
          ...found,
        }
      })
  })

/** What the zones show over a while: lights come and go. */
async function watch(tv, seconds) {
  const seen = []
  for (let n = 0; n < seconds * 5; n += 1) {
    seen.push(...(await zones(tv)))
    await tv.waitForTimeout(200)
  }
  return {
    blue: Math.max(0, ...seen.map(({ blue }) => blue)),
    pink: Math.max(0, ...seen.map(({ pink }) => pink)),
    gold: Math.max(0, ...seen.map(({ gold }) => gold)),
    overVideo: seen.some(({ overVideo }) => overVideo),
    places: [...new Set(seen.map(({ place }) => place))],
  }
}

/** The most that was lit in the margins of our own stage, left and right. It
 * keeps out of those itself, as a TV may cut them off. */
async function margins(tv, seconds) {
  const seen = []
  for (let n = 0; n < seconds * 5; n += 1) {
    seen.push(
      await tv.evaluate(() => {
        const canvas = document.getElementById('song-stage')
        const { width, height } = canvas
        const margin = Math.floor(width * 0.045)
        const ctx = canvas.getContext('2d')
        let lit = 0
        for (const left of [0, width - margin]) {
          const { data } = ctx.getImageData(left, 0, margin, height)
          for (let at = 0; at < data.length; at += 4)
            if (data[at] + data[at + 1] + data[at + 2] > 260) lit += 1
        }
        return lit
      }),
    )
    await tv.waitForTimeout(200)
  }
  return Math.max(...seen)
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
      cheers: seen('score-cheers'),
      singer: seen('score-singer'),
      title: seen('score-title'),
      orb: document.getElementById('score-orb').offsetHeight,
    }
  })

const browser = await launch()
try {
  const { page: tv, session } = await openTv(browser, {
    width: 1920,
    height: 1080,
    fails,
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
    rail.pink > 100 &&
      rail.gold > 100 &&
      !rail.overVideo &&
      rail.places.length === 1,
    rail,
  )
  await tv.keyboard.press('ArrowUp')
  await tv.waitForTimeout(400)
  await cheer(cy, 1)
  await tv.waitForTimeout(500)
  const full = await zones(tv)
  check('a video on the whole screen stays untouched', full.length === 0, full)

  // It ends: the count, and the clapping.
  await tv.evaluate(() => window.__end())
  await waitScreen(tv, 'score')
  const over = await card(tv)
  check(
    'when it ends Ana gets a card with the count',
    over.cheers === '6 cheers' && over.singer === 'Ana' && over.orb === 0,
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
  const sides = await applause
  check('the count climbs with every cheer', more.cheers === '9 cheers', more)
  check(
    'and the lights go up on both sides of it',
    sides.gold > 100 && sides.places.length === 2,
    sides,
  )
  await ana.waitForFunction(
    () => document.getElementById('scored-cheers').innerText === '9 cheers',
    null,
    { timeout: 6000 },
  )
  const scored = await ana.evaluate(() => ({
    text: document.getElementById('scored').innerText.replace(/\s+/g, ' '),
    orb: document.getElementById('scored-orb').offsetHeight,
  }))
  check(
    'Ana’s phone tells her, too',
    /You sang .* 9 cheers/.test(scored.text) && scored.orb === 0,
    scored,
  )
  await ana.evaluate(() => window.scrollTo(0, 0))
  await shot(ana, 'phone-3-singer')
  await waitScreen(tv, 'intro')
  const intro = await tv.evaluate(() => ({
    singer: document.getElementById('intro-singer').innerText,
    count: Number(document.getElementById('intro-count').innerText),
  }))
  check(
    'then Ben is called up, with the whole count',
    intro.singer === 'Ben' && intro.count >= 4,
    intro,
  )

  // One of our own songs has the whole screen.
  await waitScreen(tv, 'playing')
  check('Ana can cheer for Ben', await saysCheer(ana, 'Ben'))
  check('and he can’t', (await cheerButton(ben)) === null)
  const before = await margins(tv, 1)
  await cheer(ana, 3)
  const ours = margins(tv, 2.4)
  await tv.waitForTimeout(1100)
  await shot(tv, '4-our-stage')
  const edges = await ours
  check(
    'over our own stage they keep to its edges, where it draws nothing itself',
    before === 0 && edges > 100 && (await zones(tv)).length === 0,
    { before, edges },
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
  await tv.waitForTimeout(1500)
  const night = await tv.evaluate(() => ({
    line: document.getElementById('ended-count').innerText,
    label: document.getElementById('best-label').innerText,
    count: document.getElementById('best-cheers').innerText,
    singer: document.getElementById('best-singer').innerText,
    rows: [...document.querySelectorAll('#set-list .cheers')].map((cell) =>
      cell.innerText.trim(),
    ),
  }))
  check(
    'the evening ends with the loudest cheers, and all counts in the list',
    night.line === '2 songs, 2 singers, 12 cheers' &&
      night.label === 'Loudest cheers' &&
      night.count === '9' &&
      night.singer === 'Ana' &&
      night.rows.join() === '9,3',
    night,
  )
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
