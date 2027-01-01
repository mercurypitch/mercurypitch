// Party scoreboard check, the TV's half (the phones' is scoreboard-check.mjs):
// fourteen made-up singers, then the real TV page. The scoreboard's files are
// fetched when it comes up first and not before; the remote's left arrow puts
// it up between two songs and not during one; everybody is on it in order, with
// no percentage where there is none; nothing is cut off or lies on anything
// else; its pages turn by themselves; the portraits are there and change; cheers
// count up in place; the right arrow, OK and Back take it down, and a hasty
// second press does no more; a TV that reloads has it again; a TV that can't
// fetch it says so and has it later. At 1920x1080, at 1280x720 without WebGL, at
// 1280x720, and on a phone held upright.
//
// Start the party server first (pnpm dev:party, or wrangler dev on a port of
// your own with PARTY_BASE=http://127.0.0.1:<port>), then:
//   OUT=<dir> node workers/party-worker/scripts/scoreboard-tv-check.mjs
// Prints one line per check and ends with ALL OK or FAILED; exits 1 on a failure.

import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'
import { BASE, launch, openTv, results, waitScreen } from './check-kit.mjs'

const OUT = process.env.OUT ?? process.argv[2]
if (OUT === undefined || OUT === '') {
  console.error('Set OUT to a folder for the screenshots.')
  process.exit(2)
}
mkdirSync(OUT, { recursive: true })

/** In the order they should stand in. The names are as long as names get. */
const SINGERS = [
  { name: 'Marta', score: 96 },
  { name: 'Bartholomew F. Gilchrist', score: 91 },
  { name: 'Wolfeschlegelsteinhausen', score: 88 },
  { name: 'Jonas', score: 84 },
  { name: 'Aunt Gerda', score: 84 },
  { name: 'WWWWWWWWWWWWWWWWWWWWWWWW', score: 79 },
  { name: 'Big Ben', score: 73 },
  { name: 'Oskar', score: 70 },
  { name: 'Mia', score: 66 },
  { name: 'DJ Pancake', score: 41 },
  { name: 'Ravi', score: 12 },
  { name: 'Lin', score: 0 },
  { name: 'Grandpa Joe', score: null },
  { name: 'Zoe', score: null },
]
/** Nobody sings in order of the result. The first one sings last. */
const mixed = (singers) =>
  singers.map((_, n) => singers[(n * 5 + 5) % singers.length])

/** Who should stand where: by percentage, and equal ones as they sang. */
const standing = (singers) =>
  mixed(singers)
    .map((one, n) => ({ ...one, n }))
    .sort((a, b) => (b.score ?? -1) - (a.score ?? -1) || a.n - b.n)
    .map(({ name }) => name)

/** A party that has been going on for a while: a stand-in TV and one socket for
 * every singer, in a page of the party's address. Each sings one song. */
async function openParty(browser, fails) {
  const context = await browser.newContext()
  const page = await context.newPage()
  page.on('pageerror', (error) => fails.push(`party error: ${error.message}`))
  await page.goto(`${BASE}/party/terms`)
  const session = await page.evaluate(async () => {
    const made = await fetch('/api/party', { method: 'POST', body: '{}' })
    const party = await made.json()
    const url = `${location.origin.replace(/^http/, 'ws')}/api/party/${party.code}/ws`
    const connect = async (hello, onState) => {
      const ws = new WebSocket(url)
      await new Promise((resolve) => ws.addEventListener('open', resolve))
      ws.onmessage = (event) => {
        const message = JSON.parse(event.data)
        if (message.t === 'state') onState?.(message.s)
      }
      ws.send(JSON.stringify({ t: 'hello', ...hello }))
      return ws
    }
    const until = (test) =>
      new Promise((resolve) => {
        const look = () => (test() ? resolve() : setTimeout(look, 10))
        look()
      })
    const room = { state: null, singers: {}, until }
    const tv = await connect(
      {
        role: 'tv',
        tvToken: party.tvToken,
        ready: true,
        after: true,
        scoreboard: true,
      },
      (state) => (room.state = state),
    )
    /** Joins if they haven't, and sends this. */
    room.say = async (name, message) => {
      room.singers[name] ??= await connect({
        role: 'guest',
        secret: crypto.randomUUID(),
        name,
      })
      await until(() => room.state.guests.some((one) => one.name === name))
      room.singers[name].send(JSON.stringify(message))
    }
    room.sing = async ({ name, score }) => {
      const songId = 'josephine'
      await room.say(name, { t: 'addExample', songId, req: 1 })
      await until(() => room.state.current ?? room.state.queue[0])
      if (room.state.current === null)
        tv.send(JSON.stringify({ t: 'continue' }))
      await until(() => room.state.current !== null)
      const itemId = room.state.current.id
      tv.send(
        JSON.stringify({
          t: 'ended',
          itemId,
          ...(score !== null && { score }),
        }),
      )
      await until(() => room.state.current === null)
      room.lastSong = itemId
    }
    /** The real TV takes its place, with the state over a singer's socket. */
    room.leaveTheTv = async (name) => {
      room.singers[name].onmessage = (event) => {
        const message = JSON.parse(event.data)
        if (message.t === 'state') room.state = message.s
      }
      tv.close()
    }
    window.room = room
    return party
  })
  return {
    session,
    sing: (singers) =>
      page.evaluate(async (all) => {
        for (const one of all) await window.room.sing(one)
      }, singers),
    say: (name, message) =>
      page.evaluate((args) => window.room.say(...args), [name, message]),
    leaveTheTv: (name) =>
      page.evaluate((who) => window.room.leaveTheTv(who), name),
    cheer: (name) =>
      page.evaluate(
        (who) =>
          window.room.say(who, {
            t: 'cheer',
            itemId: window.room.lastSong,
            n: 3,
          }),
        name,
      ),
    close: () => context.close(),
  }
}

/** What stands on the scoreboard, and whether any of it is cut off. */
const read = (page) =>
  page.evaluate(() => {
    const all = (selector) => [
      ...document.querySelectorAll(`#board ${selector}`),
    ]
    const box = (el) => el.getBoundingClientRect()
    const meets = (a, b) =>
      a.left < b.right - 1 &&
      a.right > b.left + 1 &&
      a.top < b.bottom - 1 &&
      a.bottom > b.top + 1
    const words = all(
      '.board-name, [data-tally], .board-score, .board-totals, .board-pages span, .orb-text',
    ).filter((el) => el.textContent !== '')
    const button = box(document.getElementById('pill-ok'))
    return {
      names: all('.board-name').map((el) => el.textContent),
      scores: all('.orb-text, .board-score').map((el) => el.textContent),
      totals: all('.board-totals')[0]?.textContent,
      shown: all('.board-pages .is-on')[0]?.textContent ?? '',
      portraits: all('.board-portrait').length,
      outside: words
        .filter((el) => {
          const { left, top, right, bottom } = box(el)
          return (
            left < 0 || top < 0 || right > innerWidth || bottom > innerHeight
          )
        })
        .map((el) => el.textContent),
      cut: all('.board-name')
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .map((el) => el.textContent),
      underButton: words
        .filter((el) => meets(box(el), button))
        .map((el) => el.textContent),
      overlaps: words.flatMap((one, n) =>
        words
          .slice(n + 1)
          .filter((other) => meets(box(one), box(other)))
          .map((other) => `${one.textContent} / ${other.textContent}`),
      ),
    }
  })

const clean = (seen) =>
  seen.outside.length +
    seen.cut.length +
    seen.underButton.length +
    seen.overlaps.length ===
  0

/** How much light there is in a portrait's canvas, as the screen shows it. */
async function lightOf(page, n) {
  const box = await page.evaluate((at) => {
    const canvas = document.querySelectorAll('.board-portrait')[at]
    const { left, top, width, height } = canvas.getBoundingClientRect()
    const x = Math.max(0, left + width * 0.3)
    return {
      x,
      y: top + height * 0.3,
      width: width * 0.3,
      height: height * 0.3,
    }
  }, n)
  const shot = await page.screenshot({ clip: box })
  const { channels } = await sharp(shot).stats()
  return Math.round(channels[0].mean + channels[1].mean + channels[2].mean)
}

/** The scoreboard is up, its portraits are in, and the bubbles are full. */
async function settled(page) {
  await waitScreen(page, 'board')
  await page.waitForFunction(
    () => {
      const faces = [...document.querySelectorAll('.board-face')]
      return (
        faces.length > 0 && faces.every((one) => Number(one.style.opacity) > 0)
      )
    },
    null,
    { timeout: 15000 },
  )
  await page.waitForTimeout(2600)
}

const shoot = (page, name) =>
  page.screenshot({ path: join(OUT, `tv-${name}.png`) })

/** A press some time after the last one: hasty ones don't count. */
async function press(page, key) {
  await page.waitForTimeout(800)
  await page.keyboard.press(key)
}

/** The TV page takes the party over from the stand-in. */
const takeOver = (browser, party, options) =>
  openTv(browser, {
    ...options,
    prepare: {
      content: `localStorage.setItem('mp-party-tv', ${JSON.stringify(JSON.stringify(party.session))});${options.before ?? ''}`,
    },
  })

async function largeTv(browser, r) {
  const party = await openParty(browser, r.fails)
  await party.sing(mixed(SINGERS))
  await party.leaveTheTv('Marta')
  const tv = await takeOver(browser, party, {
    width: 1920,
    height: 1080,
    fails: r.fails,
  })
  const { page } = tv
  const files = []
  page.on('request', (request) => files.push(new URL(request.url()).pathname))
  const boardFiles = () => files.filter((path) => /board/.test(path)).length

  await waitScreen(page, 'score')
  r.check(
    'the end card offers it, and nothing of it is loaded',
    (await page.isVisible('#score-board')) && boardFiles() === 0,
    boardFiles(),
  )
  await shoot(page, '1080-end-card')
  await press(page, 'ArrowLeft')
  await page.keyboard.press('ArrowLeft')
  await settled(page)
  await shoot(page, '1080-page-1')
  const first = await read(page)
  const names = standing(SINGERS)
  r.check(
    'the left arrow puts it up: the first eight of fourteen, in order',
    JSON.stringify(first.names) ===
      JSON.stringify([...names.slice(0, 3), ...names.slice(3, 9)]),
    first.names,
  )
  r.check(
    'it counts everybody',
    first.totals.replace(/\u00a0/g, ' ').startsWith('14 singers · 14 songs'),
    first.totals,
  )
  r.check('nothing cut off, nothing on top of each other', clean(first), {
    ...first,
    names: undefined,
    scores: undefined,
  })
  r.check('three portraits', first.portraits === 3, first.portraits)
  const light = [0, 1, 2].map((n) => lightOf(page, n))
  r.check(
    'somebody is in each of them',
    (await Promise.all(light)).every((much) => much > 60),
    await Promise.all(light),
  )

  // Cheers for the last song come in while it stands.
  await page.evaluate(() => {
    document.querySelector('.board-orb').isTheSame = true
  })
  const before = first.totals
  await party.cheer('Oskar')
  await page.waitForFunction(
    (was) => document.querySelector('.board-totals').textContent !== was,
    before,
    { timeout: 8000 },
  )
  r.check(
    'cheers count up in place',
    await page.evaluate(
      () => document.querySelector('.board-orb').isTheSame === true,
    ),
  )

  await page.waitForFunction(
    () => document.querySelector('.board-pages .is-on').textContent === '2/2',
    null,
    { timeout: 12000 },
  )
  await page.waitForTimeout(700)
  await shoot(page, '1080-page-2')
  const second = await read(page)
  r.check(
    'the page turns by itself, and the rest are on it',
    JSON.stringify(second.names.slice(3)) === JSON.stringify(names.slice(9)),
    second.names.slice(3),
  )
  r.check('the second page is clean too', clean(second), {
    ...second,
    names: undefined,
    scores: undefined,
  })
  r.check(
    '0% is a score, and no percentage is "Not scored"',
    JSON.stringify(second.scores.slice(3)) ===
      JSON.stringify(['41%', '12%', '0%', 'Not scored', 'Not scored']),
    second.scores.slice(3),
  )

  await page.reload()
  await settled(page)
  const again = await read(page)
  r.check(
    'a TV that reloads has it again',
    again.names[0] === 'Marta' && again.portraits === 3,
    again.names.slice(0, 3),
  )

  await press(page, 'ArrowRight')
  await waitScreen(page, 'score')
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(500)
  r.check(
    'the right arrow takes it down, and a hasty second one starts no song',
    await page.evaluate(
      () =>
        document.getElementById('board').innerHTML === '' &&
        /screen-score/.test(document.body.className),
    ),
  )
  await party.say('Grandpa Joe', { t: 'scoreboard', open: true })
  await page.waitForTimeout(400)
  r.check(
    'a guest can’t put it up',
    !(await page.evaluate(() => /screen-board/.test(document.body.className))),
  )

  await press(page, 'ArrowLeft')
  await waitScreen(page, 'board')
  await press(page, 'Enter')
  await waitScreen(page, 'score')
  r.check('OK takes it down too', true)
  await press(page, 'ArrowLeft')
  await waitScreen(page, 'board')
  await page.waitForTimeout(800)
  await page.goBack({ timeout: 3000 }).catch(() => {})
  await waitScreen(page, 'score')
  r.check('Back takes it down and stays here', page.url().includes('/tv'))

  // The next song is on: there is no scoreboard now.
  await party.say('Marta', { t: 'addExample', songId: 'josephine', req: 2 })
  await press(page, 'ArrowRight')
  await page.waitForFunction(
    () => /screen-(intro|playing)/.test(document.body.className),
    null,
    { timeout: 20000 },
  )
  await page.keyboard.press('ArrowLeft')
  await page.waitForTimeout(400)
  r.check(
    'not during a song',
    !(await page.evaluate(() =>
      /screen-board/.test(document.body.className),
    )) && !(await page.isVisible('#pill-board')),
  )
  await tv.context.close()
  await party.close()
}

/** A smaller screen with fewer singers. */
async function smallTv(browser, r, view) {
  const { width, height, count, before, tag, isBlocked } = view
  const party = await openParty(browser, r.fails)
  await party.sing(mixed(SINGERS.slice(0, count)))
  await party.leaveTheTv('Marta')
  const tv = await takeOver(browser, party, {
    width,
    height,
    before,
    query: '?tv=1',
    fails: r.fails,
  })
  const { page } = tv
  const script = '**/party/build/scoreboard.js'
  if (isBlocked) await page.route(script, (route) => route.abort())
  await party.say(mixed(SINGERS.slice(0, count))[0].name, {
    t: 'scoreboard',
    open: true,
  })
  if (isBlocked) {
    await page.waitForSelector('#hint-text:not(:empty)', { timeout: 8000 })
    await shoot(page, `${tag}-blocked`)
    const says = await page.textContent('#hint-text')
    r.check(
      `${tag}: a TV that can’t fetch it says so, and can close it`,
      says.startsWith('The scoreboard didn’t load') &&
        (await page.isVisible('#pill-ok')),
      says,
    )
    await page.unroute(script)
  }
  await settled(page)
  await shoot(page, tag)
  const seen = await read(page)
  r.check(
    `${tag}: the host’s phone puts it up, everybody is on it`,
    JSON.stringify(seen.names) ===
      JSON.stringify(standing(SINGERS.slice(0, count))),
    seen.names,
  )
  const words = await page.textContent('#hint-text')
  r.check(`${tag}: clean`, clean(seen) && words === '', {
    ...seen,
    names: undefined,
    words,
  })
  const much = await lightOf(page, 0)
  r.check(`${tag}: a portrait beside the winner`, much > 60, much)
  await tv.context.close()
  await party.close()
}

const NO_WEBGL = `
  const real = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (kind, ...more) {
    return /webgl/.test(kind) ? null : real.call(this, kind, ...more)
  }`

const r = results('scoreboard-tv-check')
const browser = await launch(undefined, [
  '--use-angle=gl-egl',
  '--enable-gpu',
  '--ignore-gpu-blocklist',
])
try {
  await largeTv(browser, r)
  const small = { width: 1280, height: 720 }
  await smallTv(browser, r, {
    ...small,
    count: 8,
    before: NO_WEBGL,
    tag: '720-no-webgl',
  })
  await smallTv(browser, r, {
    ...small,
    count: 3,
    tag: '720-three',
    isBlocked: true,
  })
  const phone = { width: 390, height: 844 }
  await smallTv(browser, r, { ...phone, count: 9, tag: 'phone' })
} catch (error) {
  r.check('ran to the end', false, String(error))
} finally {
  await browser.close()
  r.done()
}
