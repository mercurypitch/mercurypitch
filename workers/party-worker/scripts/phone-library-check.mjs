// Party phone-library check: the songs MercuryPitch keeps in a phone's browser.
// It writes a made-up library the way the app stores one, then checks that the
// phone page lists it, packs a song's WAV as AAC, that the TV plays it, that a
// song comes back by itself after the page was reloaded, and that the app's
// database is left as it was. It needs the installed Chrome: Playwright's own
// Chromium can't decode AAC.
//
// Start the party server first (pnpm dev:party), then:
//   node workers/party-worker/scripts/phone-library-check.mjs [out-dir]
// Prints one line per check and ends with ALL OK or FAILED; exits 1 on a failure.

import { joinPhone, launch, openTv, results, tone, waitScreen, } from './check-kit.mjs'

const [OUT] = process.argv.slice(2)
const { check, done, fails } = results('phone library')
const TITLES = [
  'Harbour',
  'Lantern',
  'Paper Boats',
  'A title long enough to need a second line on a phone',
  'Copper Sky',
  'Slow Train',
  'Winter Garden',
  'Last One Out',
]
const SECONDS = 24

/** Runs in the phone's page: the four tables the party reads. */
function writeLibrary({ titles, seconds, wav }) {
  const bytes = Uint8Array.from(atob(wav), (c) => c.charCodeAt(0))
  const at = [2, 6, 10, 14]
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('MercuryPitchDB', 160)
    request.onerror = () => reject(request.error)
    request.onupgradeneeded = () => {
      const db = request.result
      const store = (name) => db.createObjectStore(name, { keyPath: 'id' })
      store('uvrSessions')
      const stems = store('uvrStemBlobs')
      const kind = ['sessionId', 'stemType']
      stems.createIndex('[sessionId+stemType]', kind)
      store('uvrSessionLyrics').createIndex('sessionId', 'sessionId')
      store('offlinePitchAnalysis').createIndex('fileHash', 'fileHash')
    }
    request.onsuccess = () => {
      const db = request.result
      const write = db.transaction([...db.objectStoreNames], 'readwrite')
      const createdAt = new Date(0).toISOString()
      titles.forEach((title, n) => {
        const id = `made-up-session-${n}`
        const put = (name, row) =>
          write.objectStore(name).put({ id, createdAt, ...row })
        put('uvrSessions', {
          appSessionId: id,
          status: 'completed',
          fileHash: `made-up-fingerprint-${n}`,
          originalFileName: `${title}.mp3`,
          appCreatedAt: 1000 - n,
          stemMetaJson: JSON.stringify({ instrumental: { duration: seconds } }),
        })
        put('uvrStemBlobs', {
          sessionId: id,
          stemType: 'instrumental',
          mimeType: 'audio/wav',
          data: new Blob([bytes], { type: 'audio/wav' }),
        })
        put('offlinePitchAnalysis', {
          fileHash: `session:${id}`,
          analysisResultsJson: '[]',
          lrcLinesJson: '[]',
          segmentedNotesJson: JSON.stringify(
            at.map((startSec, k) => ({
              midi: 57 + k * 2,
              startSec,
              endSec: startSec + 3,
            })),
          ),
        })
        // The second song was never given any words.
        if (n === 1) return
        put('uvrSessionLyrics', {
          sessionId: id,
          format: 'lrc',
          filename: 'made-up.lrc',
          text: at
            .map(
              (sec, k) =>
                `[00:${String(sec).padStart(2, '0')}.00]Line ${k + 1} of ${title}`,
            )
            .join('\n'),
        })
      })
      write.oncomplete = () => {
        db.close()
        resolve(undefined)
      }
      write.onerror = () => reject(write.error)
    }
  })
}

/** The database's version and how many rows each table has. */
function libraryState() {
  return new Promise((resolve) => {
    const request = indexedDB.open('MercuryPitchDB')
    request.onsuccess = async () => {
      const db = request.result
      const state = { version: db.version }
      for (const name of db.objectStoreNames) {
        const count = db.transaction(name).objectStore(name).count()
        await new Promise((next) => {
          count.onsuccess = next
        })
        state[name] = count.result
      }
      db.close()
      resolve(state)
    }
  })
}

const browser = await launch('chrome')
try {
  const { page: tv, session } = await openTv(browser, {
    width: 1920,
    height: 1080,
    query: '?debug=1',
    fails,
  })
  const { page: ana } = await joinPhone(browser, session.code, 'Ana', {
    width: 360,
    fails,
  })
  const { page: ben } = await joinPhone(browser, session.code, 'Ben', { fails })
  const shot = async (page, name) => {
    if (OUT) await page.screenshot({ path: `${OUT}/library-${name}.png` })
  }
  const status = (pattern) =>
    ana.waitForFunction(
      (source) =>
        new RegExp(source).test(
          document.getElementById('add-status').textContent,
        ),
      pattern,
      { timeout: 40000 },
    )
  const singing = () =>
    tv.waitForFunction(
      () => {
        const audio = document.getElementById('song-audio')
        return !audio.paused && audio.currentTime > 0.3
      },
      null,
      { timeout: 25000 },
    )

  await ben.click('#tab-ours')
  const none = await ben.evaluate(async () => ({
    hidden: document.getElementById('mine-section').hidden,
    reader: performance
      .getEntriesByType('resource')
      .some((entry) => entry.name.includes('phone-songs')),
    databases: (await indexedDB.databases()).length,
  }))
  check(
    'a phone without the app sees no empty list and loads nothing for it',
    none.hidden && !none.reader && none.databases === 0,
    none,
  )

  const wav = tone(SECONDS, 44100).toString('base64')
  await ana.evaluate(writeLibrary, { titles: TITLES, seconds: SECONDS, wav })
  const before = await ana.evaluate(libraryState)
  await ana.reload()
  await ana.click('#tab-ours')
  await ana.waitForSelector('#mine .item', { timeout: 10000 })
  const list = await ana.evaluate(() => {
    const rows = [...document.querySelectorAll('#mine .item')]
    return {
      rows: rows.map((row) => row.innerText.replace(/\s+/g, ' ')),
      all: document.getElementById('show-all').textContent,
      small: rows.filter(
        (row) =>
          row.querySelector('button').getBoundingClientRect().height < 44,
      ).length,
      fits: document.documentElement.scrollWidth <= window.innerWidth,
    }
  })
  check(
    'the first six songs, newest first, with their length',
    list.rows.length === 6 &&
      list.rows[0] === 'Harbour 0:24 Add' &&
      list.rows[1] === 'Lantern 0:24 · No lyrics Add' &&
      list.all === 'Show all 8' &&
      list.small === 0 &&
      list.fits,
    list,
  )
  await shot(ana, '1-list')
  await ana.click('#show-all')
  check(
    'and the rest on request',
    (await ana.locator('#mine .item').count()) === 8 &&
      !(await ana.isVisible('#show-all')),
  )

  const started = Date.now()
  await ana.click('[data-mine="made-up-fingerprint-0"]')
  await ana.waitForFunction(
    () =>
      /\d%/.test(
        document.querySelector('[data-mine="made-up-fingerprint-0"]')
          .textContent,
      ),
    null,
    { timeout: 5000 },
  )
  await shot(ana, '2-packing')
  await status('^Added “Harbour”')
  const packed = Date.now() - started
  await ana.waitForFunction(
    () => /up first/i.test(document.getElementById('now').innerText),
    null,
    { timeout: 25000 },
  )
  check('one tap packs it and sends it to the TV', true, {
    packedMs: packed,
    onTvMs: Date.now() - started,
  })
  await tv.keyboard.press('Enter')
  await singing()
  const sound = await tv.evaluate(() => ({
    body: document.body.className,
    length: document.getElementById('song-audio').duration,
  }))
  check(
    'the TV plays the AAC, whole',
    /is-song/.test(sound.body) && Math.abs(sound.length - SECONDS) < 0.3,
    sound,
  )
  await tv.waitForTimeout(1500)
  await shot(tv, '3-singing')

  // With the TV away and the page reloaded, nobody has to pick it again.
  await tv.goto('about:blank')
  await ana.click('[data-mine="made-up-fingerprint-2"]')
  await status('^Added “Paper Boats”')
  await ana.reload()
  await ana.waitForFunction(
    () =>
      /Paper Boats/.test(document.getElementById('queue').innerText) &&
      /Waiting for the TV/.test(document.getElementById('queue').innerText),
    null,
    { timeout: 40000 },
  )
  check('a song of the app’s comes back by itself after a reload', true)
  await tv.goto(`${new URL(ana.url()).origin}/tv?debug=1`)
  await waitScreen(tv, 'welcome')
  await tv.keyboard.press('Enter')
  await singing()
  await ana.waitForFunction(
    () => document.querySelector('#queue .trip') === null,
    null,
    { timeout: 25000 },
  )
  check('and the returning TV gets both', true)

  const after = await ana.evaluate(libraryState)
  check(
    'the app’s database is as it was',
    JSON.stringify(after) === JSON.stringify(before),
    after,
  )
} catch (error) {
  fails.push(`threw ${String(error.message).split('\n')[0]}`)
} finally {
  await browser.close()
  done()
}
