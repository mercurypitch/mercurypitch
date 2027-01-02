// Party check for an evening without YouTube: it refuses every video, or its
// script doesn't load. The videos then wait in their place while our own songs
// play, TV and phones say why, and either can try again.
//
// Start the party server first (pnpm dev:party), then:
//   node workers/party-worker/scripts/refused-check.mjs [out-dir]
// Prints one line per check and ends with ALL OK or FAILED; exits 1 on a failure.

import { lineUp as queueOf, joinPhone, launch, openTv, results, waitScreen, } from './check-kit.mjs'
import { FAKE_YT } from './fake-youtube.mjs'

const [OUT] = process.argv.slice(2)
const { check, done, fails } = results('refused')
const SIZE = { width: 1920, height: 1080 }
const ZOO = 'jNQXAC9IVRw'

const shot = (page, name) =>
  OUT === undefined
    ? undefined
    : page.screenshot({ path: `${OUT}/refused-${name}.png` })

const added = (phone) =>
  phone.waitForFunction(
    () => /^Added/.test(document.getElementById('add-status').textContent),
    null,
    { timeout: 15000 },
  )

async function addVideo(phone, id) {
  await phone.click('#tab-youtube')
  await phone.fill('#add-input', `https://youtu.be/${id}`)
  await phone.click('#add-button')
  await added(phone)
}

async function addOurs(phone) {
  await phone.click('#tab-ours')
  await phone.click('[data-song="josephine"]')
  await added(phone)
}

const words = (page, selector) =>
  page.evaluate(
    (of) =>
      [...document.querySelectorAll(of)].map((each) =>
        each.innerText.replace(/\s+/g, ' ').trim(),
      ),
    selector,
  )

/** True, or what the page shows instead. */
const shows = (page, selector, pattern, timeout = 20000) =>
  page
    .waitForFunction(
      ([of, source]) => {
        const el = document.querySelector(of)
        // The TV's queue is out of sight while our own song plays.
        const isQueue = of.startsWith('[data-at')
        const text = (isQueue ? el?.textContent : el?.innerText) ?? ''
        return new RegExp(source).test(text.replace(/\s+/g, ' '))
      },
      [selector, pattern.source],
      { timeout },
    )
    .then(
      () => true,
      () => words(page, selector),
    )

async function plays(tv, title) {
  await waitScreen(tv, 'playing').catch(() => undefined)
  return shows(tv, '[data-at="stage"] .q-song', title)
}

async function skip(tv) {
  await tv.keyboard.press('ArrowRight')
  await tv.waitForTimeout(150)
  await tv.keyboard.press('ArrowRight')
}

/** The names in the TV's queue and the songs under them, after what is over
 * the first. */
const lineUp = async (tv) => {
  const { at, next } = await queueOf(tv)
  const rows = []
  for (let n = 1; at[n] !== undefined; n += 1)
    rows.push(`${at[n].name} ${at[n].song}`)
  return [next, ...rows]
}

/** Every video is refused. */
async function refused(browser) {
  const {
    context,
    page: tv,
    session,
  } = await openTv(browser, {
    ...SIZE,
    fails,
    prepare: () => (window.__refuse = 150),
  })
  const { page: mia } = await joinPhone(browser, session.code, 'Mia', { fails })
  const { page: ben } = await joinPhone(browser, session.code, 'Ben', {
    width: 320,
    fails,
  })
  await addVideo(mia, 'dQw4w9WgXcQ')
  await addVideo(ben, ZOO)
  await addVideo(mia, '9bZkp7q19f0')
  await addOurs(mia)
  await tv.keyboard.press('Enter')

  const ours = await plays(tv, /Josephine/)
  check('after two refused videos our own song plays', ours === true, ours)
  const [label, first, second, ...rest] = await lineUp(tv)
  check(
    'the other videos wait in the order of the next tries',
    label === 'Waiting for YouTube' &&
      first?.startsWith('Mia PSY') &&
      second === 'Ben waiting Me at the zoo' &&
      rest.length === 0,
    [label, first, second, ...rest],
  )
  const why = await shows(tv, '#hint-text', /YouTube won’t play right now/)
  check('the TV says why', why === true, why)
  await shot(tv, '1-tv-goes-on')

  const says =
    /^YouTube won’t play on the TV right now MercuryPitch songs still play\. Try again/
  const row = await shows(mia, '#my-next', says)
  check('so does the phone of the first one in line', row === true, row)
  const behind = await shows(
    ben,
    '#queue li:nth-child(2)',
    /You · Waiting for YouTube YouTube won’t .* Try again/,
  )
  check('that of the next one beside the song', behind === true, behind)
  const list = await words(mia, '#queue li')
  check(
    'the list says what they wait for',
    list.length === 2 && list.every((each) => /Waiting for YouTube/.test(each)),
    list,
  )
  await mia.evaluate(() =>
    document.getElementById('queue').scrollIntoView({ block: 'center' }),
  )
  await shot(mia, '1-host')
  await shot(ben, '1-second-small')

  await skip(tv)
  await waitScreen(tv, 'waiting')
  const card = await words(tv, '#waiting')
  check(
    'without a song of ours the TV calls up the one it tries next, and says why',
    /Mia PSY.*YouTube won’t play here right now/.test(card[0]),
    card,
  )
  // The buttons come back once the notice is gone.
  const ok = await shows(tv, '#pill-ok', /Try again/)
  check('OK tries again', ok === true, ok)
  await shot(tv, '2-tv-waits')

  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'intro')
  await waitScreen(tv, 'waiting')
  const bothWait = async (what) => {
    // Until everybody is where they go.
    await tv.waitForTimeout(1500)
    const both = [...(await words(tv, '#waiting')), ...(await lineUp(tv))]
    check(
      what,
      /Ben Me at the zoo/.test(both[0]) &&
        both[1] === 'Waiting for YouTube' &&
        both[2]?.startsWith('Mia PSY') &&
        both.length === 3,
      both,
    )
  }
  await bothWait('refused again, both still wait, and the other is next')
  const top = await shows(ben, '#my-next', /^YouTube won’t play .* Try again/)
  check('now that one’s phone says so at the top', top === true, top)
  const host = await shows(
    mia,
    '#queue li',
    /Ben · Waiting for YouTube YouTube won’t .* Try again/,
  )
  check('and the host’s beside that song', host === true, host)
  await shot(ben, '2-next-small')

  await tv.reload()
  await waitScreen(tv, 'welcome')
  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'intro')
  await waitScreen(tv, 'waiting')
  await tv.waitForTimeout(800)
  await tv.keyboard.press('Enter')
  await waitScreen(tv, 'intro')
  await waitScreen(tv, 'waiting')
  await bothWait('a TV page that is loaded anew takes no song for it')

  await tv.evaluate(() => (window.__refuse = 0))
  await ben.click('[data-act="videos"]')
  const zoo = await plays(tv, /Me at the zoo/)
  check('a tap on the phone brings the video on', zoo === true, zoo)
  const gone = await shows(ben, '#my-next', /^$/, 3000)
  check('and the phone says no more of it', gone === true, gone)
  await tv.evaluate(() => window.__end())
  const psy = await plays(tv, /PSY/)
  check('the one after it follows by itself', psy === true, psy)
  await context.close()
}

/** YouTube's script never comes. */
async function unloaded(browser) {
  const {
    context,
    page: tv,
    session,
  } = await openTv(browser, {
    ...SIZE,
    fails,
    noYouTube: true,
  })
  const { page: ana } = await joinPhone(browser, session.code, 'Ana', { fails })
  await addVideo(ana, ZOO)
  await addOurs(ana)
  await tv.keyboard.press('Enter')
  const ours = await plays(tv, /Josephine/)
  check('without YouTube our own song goes first', ours === true, ours)
  await skip(tv)
  await waitScreen(tv, 'waiting')
  const line = await words(tv, '#waiting-line')
  check('the TV says what is missing', line[0] === 'YouTube didn’t load', line)
  // The press on Skip fades from its button.
  await tv.waitForTimeout(400)
  await shot(tv, '3-tv-unloaded')

  await context.unroute('**/iframe_api')
  await context.route('**/iframe_api', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: FAKE_YT }),
  )
  await tv.keyboard.press('Enter')
  const zoo = await plays(tv, /Me at the zoo/)
  check('OK fetches it again, and the video plays', zoo === true, zoo)
  await context.close()
}

const browser = await launch()
try {
  await refused(browser)
  await unloaded(browser)
} catch (error) {
  check('the check runs to its end', false, String(error).slice(0, 400))
} finally {
  await browser.close()
}
done()
