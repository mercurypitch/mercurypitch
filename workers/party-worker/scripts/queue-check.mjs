// Party queue check: what a phone can do with the songs that wait. A guest has
// a bin beside their own song, a host a menu. Remove takes two taps, forgets
// the first one after three seconds or a tap elsewhere, and every button is
// large enough for a finger.
//
// Start the party server first (pnpm dev:party), then:
//   node workers/party-worker/scripts/queue-check.mjs [out-dir]
// Prints one line per check and ends with ALL OK or FAILED; exits 1 on a failure.

import { joinPhone, launch, openTv, results, tone, writeLibrary, } from './check-kit.mjs'

const [OUT] = process.argv.slice(2)
const { check, done, fails } = results('queue')
const browser = await launch('chrome')
const wav = tone(20, 44100).toString('base64')
const TITLES = ['Harbour', 'Lantern', 'Tide', 'Ember', 'Willow']

/** The songs of a page's queue, its open menus and its red buttons. */
const look = (page) =>
  page.evaluate(() => ({
    songs: [...document.querySelectorAll('#queue .title')].map(
      (title) => title.textContent,
    ),
    menus: document.querySelectorAll('#queue .menu').length,
    armed: [...document.querySelectorAll('#queue .is-armed')].map((button) =>
      button.textContent.trim(),
    ),
  }))
const shot = async (page, name) => {
  if (OUT) await page.screenshot({ path: `${OUT}/queue-${name}.png` })
}
/** The smallest side of the buttons in there, and whether all are on the page. */
const sizes = (page, where) =>
  page.evaluate((selector) => {
    const all = [...document.querySelectorAll(selector)].map((button) =>
      button.getBoundingClientRect(),
    )
    return {
      least: Math.min(...all.map((box) => Math.min(box.width, box.height))),
      isOnPage: all.every((box) => box.left >= 0 && box.right <= innerWidth),
    }
  }, where)

try {
  const { session } = await openTv(browser, {
    width: 1280,
    height: 720,
    fails,
  })
  const phones = []
  for (const name of ['Ana', 'Ben']) {
    const { page } = await joinPhone(browser, session.code, name, { fails })
    await page.setViewportSize({ width: 390, height: 844 })
    await page.evaluate(writeLibrary, {
      titles: TITLES.map((title) => `${title} of ${name}`),
      seconds: 20,
      wav,
    })
    await page.reload()
    await page.click('#tab-ours')
    phones.push(page)
  }
  const [ana, ben] = phones
  const add = async (page, n) => {
    const { length } = (await look(page)).songs
    await page.click(`[data-mine="made-up-fingerprint-${n}"]`)
    await page.waitForFunction(
      (count) =>
        document.querySelectorAll('#queue .title').length > count ||
        document.querySelector('#now .title') !== null,
      length,
    )
    await page.waitForTimeout(300)
  }

  const openRow = (n) =>
    ana.click(`#queue .item:nth-child(${n}) .row`, {
      position: { x: 20, y: 30 },
    })

  await add(ana, 0)
  // It's called up as soon as the TV has it, and the queue is empty again.
  await ana.waitForFunction(
    () => document.querySelectorAll('#queue .title').length === 0,
  )
  await add(ana, 1)
  await ana.locator('#queue').scrollIntoViewIfNeeded()
  const alone = await look(ana)
  check(
    'one song waits: a bin, and no menu',
    alone.songs.length === 1 &&
      (await ana.locator('#queue [data-act="open"]').count()) === 0 &&
      (await ana.locator('#queue .bin').count()) === 1,
    alone,
  )
  const bin = await sizes(ana, '#queue .bin')
  check('the bin is a finger’s size', bin.least >= 44 && bin.isOnPage, bin)
  await shot(ana, '1-bin')
  await ana.click('#queue .bin')
  const armed = await look(ana)
  check(
    'the first tap asks',
    armed.songs.length === 1 && armed.armed.join() === 'Remove',
    armed,
  )
  await shot(ana, '2-bin-asks')
  await ana.click('#queue .title')
  check('a tap elsewhere takes it back', (await look(ana)).armed.length === 0)
  await ana.click('#queue .bin')
  await ana.waitForTimeout(3300)
  const later = await look(ana)
  check(
    'and so do three seconds',
    later.armed.length === 0 && later.songs.length === 1,
    later,
  )

  // Others than Ana's: the same song can't wait twice.
  await add(ben, 2)
  await add(ben, 3)
  await add(ana, 4)
  const own = await ben.evaluate(() =>
    [...document.querySelectorAll('#queue .item')].map((row) => [
      row.classList.contains('is-mine'),
      row.querySelectorAll('button').length,
    ]),
  )
  check(
    'a guest has one bin for each song of their own',
    own.filter(([isMine]) => isMine).length === 2 &&
      own.every(([isMine, count]) => count === (isMine ? 1 : 0)),
    own,
  )
  const removed = (await look(ben)).songs.filter((song) => /Ben/.test(song))[0]
  await ben.click('#queue .bin >> nth=0')
  await ben.click('#queue .bin >> nth=0')
  await ana.waitForFunction(
    (song) =>
      ![...document.querySelectorAll('#queue .title')].some(
        (title) => title.textContent === song,
      ),
    removed,
  )
  check('the second tap removes it', true, removed)

  await ana.locator('#queue').scrollIntoViewIfNeeded()
  await openRow(2)
  const menu = await look(ana)
  const entries = await sizes(ana, '#queue .menu button')
  check(
    'a host has a menu, a finger’s size and on the page',
    menu.menus === 1 && entries.least >= 44 && entries.isOnPage,
    { menu, entries },
  )
  await shot(ana, '3-menu')
  await ana.click('#queue .menu [data-act="remove"]')
  await shot(ana, '4-menu-asks')
  check('Remove asks there too', (await look(ana)).armed.join() === 'Remove')
  // At its left: the open menu may lie over the rest.
  await openRow(1)
  const other = await look(ana)
  check(
    'another row’s menu is a new one',
    other.menus === 1 && other.armed.length === 0,
    other,
  )
  await ana.click('h2 >> nth=0')
  check('a tap beside it closes it', (await look(ana)).menus === 0)
  const before = (await look(ana)).songs
  await openRow(3)
  await shot(ana, '5-last-menu')
  await ana.click('#queue .menu [data-act="next"]')
  await ana.waitForFunction(
    (song) => document.querySelector('#queue .title').textContent === song,
    before[2],
  )
  const last = await look(ana)
  check('Play next does, and closes it', last.menus === 0, last)
} catch (error) {
  fails.push(String(error))
  console.log('FAIL', String(error).slice(0, 400))
} finally {
  await browser.close()
  done()
}
