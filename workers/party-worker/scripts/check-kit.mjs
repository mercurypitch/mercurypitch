// What the party's browser checks share: a headless browser, a TV page with
// the stand-in YouTube player, phones that join, and one line per check.

import { createRequire } from 'node:module'
import { FAKE_YT } from './fake-youtube.mjs'

const require = createRequire(import.meta.url)

export const BASE = process.env.PARTY_BASE || 'http://127.0.0.1:8791'

export async function launch() {
  let pw
  try {
    pw = require('playwright')
  } catch {
    pw = require('@playwright/test')
  }
  return pw.chromium.launch({ headless: true })
}

/** Collects the results. `done()` prints the verdict and sets the exit code. */
export function results(label) {
  const fails = []
  return {
    fails,
    check(name, ok, detail) {
      const shown = detail === undefined ? '' : JSON.stringify(detail)
      console.log(ok ? 'ok  ' : 'FAIL', name, shown)
      if (!ok) fails.push(name)
    },
    done() {
      const failed = fails.length > 0
      console.log(
        failed ? `FAILED ${label}: ${fails.join(' | ')}` : `ALL OK ${label}`,
      )
      process.exitCode = failed ? 1 : 0
    },
  }
}

/** Opens the TV page and waits until it has a party. */
export async function openTv(browser, { width, height, query = '', fails }) {
  const context = await browser.newContext({ viewport: { width, height } })
  await context.route('**/iframe_api', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: FAKE_YT }),
  )
  const page = await context.newPage()
  page.on('pageerror', (error) => fails.push(`TV error: ${error.message}`))
  await page.goto(`${BASE}/tv${query}`)
  await page.waitForFunction(
    () =>
      localStorage.getItem('mp-party-tv') !== null &&
      document.getElementById('top').className.includes('is-online'),
    null,
    { timeout: 15000 },
  )
  const session = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('mp-party-tv')),
  )
  return { context, page, session }
}

/** A phone of its own that joins the party under a name. */
export async function joinPhone(browser, code, name, { width = 390, fails }) {
  const context = await browser.newContext({
    viewport: { width, height: 800 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  })
  const page = await context.newPage()
  page.on('pageerror', (error) => fails.push(`${name} error: ${error.message}`))
  await page.goto(`${BASE}/P/${code}`)
  await page.fill('#name-input', name)
  await page.press('#name-input', 'Enter')
  await page.waitForFunction(
    () => document.getElementById('conn-text').textContent === 'Connected',
    null,
    { timeout: 10000 },
  )
  return { context, page }
}

export function waitScreen(tv, name) {
  return tv.waitForFunction(
    (screen) => document.body.className.includes(`screen-${screen}`),
    name,
    { timeout: 10000 },
  )
}
