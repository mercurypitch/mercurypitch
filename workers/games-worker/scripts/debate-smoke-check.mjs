// ============================================================
// Bez Filtera E2E smoke check — real TV + 3 phones against local games-worker
// ============================================================
//
// Starts against an already-running local games-worker (default :8792),
// walks /games hub -> /games/tv?game=debate -> 3 phones joining via /G/<code>
// -> host configures a 3-round secret-persona match -> checks secret persona
// redaction -> tests shop, live reactions, voting, Round 3 Preokret twist,
// secret persona guessing, reveal, and final scoreboard.

import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from '@playwright/test'

const BASE = process.env.GAMES_BASE_URL ?? 'http://127.0.0.1:8792'
const OUT_DIR = process.env.SHOTS_DIR ?? ''

if (OUT_DIR !== '') mkdirSync(OUT_DIR, { recursive: true })

async function shot(page, name) {
  if (OUT_DIR === '') return
  await page.screenshot({ path: join(OUT_DIR, `${name}.png`) })
}

const browser = await chromium.launch({
  headless: true,
  args: ['--class=agent-browser'],
})

try {
  // 1. Verify /games selector hub on TV viewport (1280x720)
  const tvCtx = await browser.newContext({
    viewport: { width: 1280, height: 720 },
  })
  const tv = await tvCtx.newPage()
  await tv.goto(`${BASE}/games`, { waitUntil: 'networkidle' })
  const cardCount = await tv.locator('.game-card').count()
  assert.equal(cardCount, 3, 'Expected 3 game cards on /games hub')
  await shot(tv, '01-hub')

  // 2. Click Bez Filtera card -> lands on /games/tv?game=debate with QR & code
  await tv.locator('.game-card').first().click()
  await tv.waitForSelector('#code-big:not(:empty)')
  const rawCode = (await tv.locator('#code-big').textContent()) ?? ''
  const code = rawCode.replace(/[^A-Z0-9]/g, '')
  assert.equal(code.length, 8, `Expected 8-char room code, got "${rawCode}"`)

  // 3. Join 3 phones: Ana (Host), Borna, Cora
  async function joinPhone(name) {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    })
    const page = await ctx.newPage()
    await page.goto(`${BASE}/G/${code}`, { waitUntil: 'networkidle' })
    await page.fill('#name-input', name)
    await page.click('#name-form button[type="submit"]')
    await page.waitForSelector('#screen-room:not([hidden])')
    return { ctx, page, name }
  }

  const host = await joinPhone('Ana')
  const p2 = await joinPhone('Borna')
  const p3 = await joinPhone('Cora')
  const phones = [host, p2, p3]

  await tv.waitForFunction(
    () => document.querySelectorAll('.medallion-card').length === 3,
  )
  await shot(tv, '02-lobby-tv')
  await shot(host.page, '03-lobby-host')

  // 4. Host configures 1 match of 3 rounds, secret personas + twist + guess bonus, and starts
  await host.page.click('[data-cfg="matchesCount"][data-val="1"]')
  await host.page.click('[data-cfg="roundsPerMatch"][data-val="3"]')
  await host.page.click('[data-act="start-game"]')

  // Wait for match_intro on TV; confirm secret personas are hidden on TV
  await tv.waitForSelector('.d1-duel')
  const tvMysteryCount = await tv.locator('.d1-mystery').count()
  assert.equal(
    tvMysteryCount,
    2,
    'Both personas must be hidden on TV in secret mode',
  )

  // Host starts Round 1 prep
  await host.page.click('[data-debate="start_round"]')
  await tv.waitForSelector('#tv-timer')

  // Verify exactly 2 phones see private persona cards and 1 sees audience view
  let debaters = []
  let audience = []
  for (const p of phones) {
    if ((await p.page.locator('.persona-card').count()) > 0) debaters.push(p)
    else audience.push(p)
  }
  assert.equal(debaters.length, 2, 'Expected exactly 2 debaters')
  assert.equal(audience.length, 1, 'Expected 1 audience phone')
  await shot(debaters[0].page, '04-debater-secret-phone')

  // Play all 3 rounds quickly via host controls + audience reactions & votes
  for (let round = 1; round <= 3; round += 1) {
    if (round === 3) {
      // Round 3 shows Preokret twist slam!
      await tv.waitForSelector('.twist-slam')
      await tv.waitForTimeout(500)
      await shot(tv, '05-round3-twist-tv')
      await host.page.click('[data-debate="skip_prep"]') // twist_reveal -> prep
    }
    if (round === 2) {
      // The shop takes points, so it opens for the winner of round 1.
      const forceWord = '[data-debate="force_word"]:not([disabled])'
      for (const p of debaters) {
        if ((await p.page.locator(forceWord).count()) === 0) continue
        await p.page.click(forceWord)
        await tv.waitForSelector('.d1-forced')
      }
    }
    await host.page.click('[data-debate="skip_prep"]') // prep -> arguing
    await tv.waitForSelector('.d1-fighter.is-speaking')
    if (round === 1) {
      await audience[0].page.click('[data-react="fire"]')
      await tv.waitForSelector('.reaction-burst')
      await shot(tv, '06-arguing-tv')
      await shot(audience[0].page, '07-audience-react-phone')
    }
    await host.page.click('[data-debate="finish_turn"]') // arguing -> rebuttal
    await host.page.click('[data-debate="finish_turn"]') // rebuttal -> voting
    await audience[0].page.waitForSelector('[data-vote="a"]')
    await audience[0].page.click(
      round === 2 ? '[data-vote="b"]' : '[data-vote="a"]',
    )
    // Auto-closes voting when all 1 eligible voters voted!
    await tv.waitForSelector('.vote-bar-wrap')
    if (round === 1) await shot(tv, '08-round-result-tv')
    await host.page.click('[data-debate="next_step"]')
  }

  // After Round 3 -> Secret Persona Guess phase!
  await audience[0].page.waitForSelector('[data-guess-side="a"]')
  await shot(audience[0].page, '09-persona-guess-phone')
  await audience[0].page.locator('[data-guess-side="a"]').first().click()
  await audience[0].page.locator('[data-guess-side="b"]').first().click()

  // Auto-transitions to match_result with revealed portraits!
  await tv.waitForSelector('.d1-portrait.is-revealed')
  const revealedCount = await tv.locator('.d1-portrait.is-revealed').count()
  assert.equal(revealedCount, 2, 'Both portraits should reveal on match_result')
  // Wait for animations and portrait decode before snapping key reveal screenshots
  await tv.waitForTimeout(550)
  await shot(tv, '10-reveal-tv')

  // Advance to final scoreboard
  await host.page.click('[data-debate="next_step"]')
  await tv.waitForSelector('#view-scoreboard:not([hidden])')
  await tv.waitForTimeout(200)
  await shot(tv, '11-scoreboard-tv')

  // Verify scoreboard peek & resume on a newly continued match (+1 dvoboj)
  await host.page.click('[data-debate="continue_match"]')
  await tv.waitForSelector('.d1-duel')
  await host.page.click('[data-act="toggle-scoreboard"]')
  await tv.waitForSelector('#view-scoreboard:not([hidden])')
  await host.page.click('[data-act="close-scoreboard"]')
  await tv.waitForSelector('.d1-duel')

  console.log(
    'E2E_SMOKE_OK: hub -> lobby -> 3-round secret debate -> twist -> guess -> reveal -> scoreboard -> continue + peek/resume',
  )
} finally {
  await browser.close()
}
