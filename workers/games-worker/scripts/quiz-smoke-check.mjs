// ============================================================
// Kviz na Eks E2E smoke check — real TV + 3 phones against local games-worker
// ============================================================
//
// Walks /games hub -> /games/tv?game=quiz -> 3 phones pick distinct flavors ->
// host adds a custom typed question & starts -> tests Hint 1, Hint 2 letter
// mask, Krađa steal, Host "Priznaj" override, choice/image/estimate rounds,
// live reactions, reveal breakdowns, and final scoreboard.

import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from '@playwright/test'

const BASE = process.env.GAMES_BASE_URL ?? 'http://127.0.0.1:8793'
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
  // 1. Verify /games selector hub shows Kviz na Eks live
  const tvCtx = await browser.newContext({
    viewport: { width: 1280, height: 720 },
  })
  const tv = await tvCtx.newPage()
  await tv.goto(`${BASE}/games`, { waitUntil: 'networkidle' })
  assert.equal(
    await tv.locator('.game-card').count(),
    3,
    'Expected 3 hub cards',
  )
  assert.equal(
    await tv.locator('.game-card.is-live').count(),
    2,
    'Both Bez Filtera and Kviz na Eks must be live on /games hub',
  )
  await shot(tv, '01-hub')

  // 2. Open Kviz na Eks card -> /games/tv?game=quiz
  await tv.locator('.game-card').nth(1).click()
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

  // Pick custom flavors on each phone
  await host.page.click('[data-pick-flavor="slatki-muljator"]')
  await p2.page.click('[data-pick-flavor="gorki-genijalac"]')
  await p3.page.click('[data-pick-flavor="ljuti-feferon"]')

  await tv.waitForFunction(
    () => document.querySelectorAll('.medallion-card').length === 3,
  )
  await tv.waitForTimeout(300)
  await shot(tv, '02-quiz-lobby-tv')
  await shot(host.page, '03-quiz-lobby-phone')

  // 4. Host configures 6 questions, selects visual + absurdities + estimates, adds a custom typed question
  await host.page.click('[data-qcfg="questionCount"][data-val="6"]')
  await host.page.click('[data-src-set="none"]')
  await host.page.click('[data-src="topic:vizualno"]')
  await host.page.click('[data-src="topic:hr-apsurdi"]')
  await host.page.click('[data-src="topic:cijene-brojke"]')

  // Add a typed question from the sheet; it opens the game as the only pack
  await host.page.click('[data-src-act="own-add"]')
  await host.page.fill('#own-text', 'Koja je najdraža kava u kvartu?')
  await host.page.fill('#own-answer', 'Turska')
  await host.page.fill('#own-hint', 'Kuha se u džezvi kod kuće.')
  await host.page.click('#own-form button[type="submit"]')
  await host.page.waitForSelector('[data-sheet-remove]')
  await host.page.click('[data-sheet-close]')
  await host.page.waitForSelector('.pick-row.is-on >> text=Vlastita pitanja')

  // Start quiz!
  await host.page.click('[data-act="start-game"]')
  await tv.waitForSelector('.quiz-spin-card')
  await tv.waitForTimeout(250)
  await shot(tv, '04-topic-spin-tv')

  // Host starts answering immediately on Q1 (our custom typed question)
  await host.page.click('[data-quiz="start_answering"]')
  await host.page.waitForSelector('#quiz-type-input')

  // Ana buys Hint 1 (-25) & Hint 2 (-50) -> sees letter mask!
  await host.page.click('[data-quiz="buy_hint1"]')
  await host.page.waitForSelector('.hint-item')
  await host.page.click('[data-quiz="buy_hint2"]')
  await host.page.waitForSelector('.letter-mask-box')
  await shot(host.page, '05-quiz-type-hints-phone')

  // Borna opens Krađa fold and targets Cora (-30)
  await p2.page.locator('.steal-fold summary').click()
  await p2.page.locator('.steal-target-btn').last().click()
  await p2.page.waitForSelector('.steal-armed-box')

  // All 3 answer: Ana & Borna type "Turska", Cora types "Domaca"
  await host.page.fill('#quiz-type-input', 'Turska')
  await host.page.click('[data-quiz-submit="type"]')
  await host.page.waitForSelector('[data-react="fire"]')
  await host.page.click('[data-react="fire"]')

  await p2.page.fill('#quiz-type-input', 'turska')
  await p2.page.click('[data-quiz-submit="type"]')

  await p3.page.fill('#quiz-type-input', 'Domaca')
  await p3.page.click('[data-quiz-submit="type"]')

  // Auto-reveals once all 3 locked!
  await tv.waitForSelector('.quiz-reveal-hero')
  await tv.waitForTimeout(350)
  await shot(tv, '06-quiz-reveal-steal-tv')
  await shot(host.page, '07-quiz-reveal-host-phone')

  // Host approves Cora's creative answer via Priznaj override!
  await host.page.waitForSelector('[data-quiz-approve]')
  await host.page.click('[data-quiz-approve]')
  await tv.waitForSelector('.mini-gold-tag')

  // Play 3 more deck questions (exercises visual/choice/two_lies/estimate)
  let shotChoiceTv = false
  let shotChoicePhone = false
  let shotRevealOpts = false
  for (let i = 0; i < 3; i += 1) {
    await host.page.click('[data-quiz="next_question"]')
    await host.page.waitForSelector('[data-quiz="start_answering"]')
    // Tactical mode has a stake step between the topic and the question.
    while (await tv.locator('.quiz-prompt-text').isHidden()) {
      await host.page
        .click('[data-quiz="start_answering"]', { timeout: 1000 })
        .catch(() => {})
      await tv.waitForTimeout(150)
    }
    await tv.waitForTimeout(250)

    const hasChoices =
      (await host.page.locator('[data-quiz-choice]').count()) > 0
    const hasEstimate =
      (await host.page.locator('#quiz-estimate-input').count()) > 0

    if (hasChoices && !shotChoiceTv) {
      await shot(tv, '08-quiz-question-tv')
      shotChoiceTv = true
      // Ana uses Hint 1 (50/50!)
      const canH1 = await host.page
        .locator('[data-quiz="buy_hint1"]')
        .isEnabled()
      if (canH1) {
        await host.page.click('[data-quiz="buy_hint1"]')
        await host.page.waitForSelector('.is-eliminated')
      }
      if (!shotChoicePhone) {
        await shot(host.page, '09-quiz-5050-phone')
        shotChoicePhone = true
      }
    }

    // Lock answers for all 3 phones according to question format
    for (const p of [host, p2, p3]) {
      if (hasChoices) {
        await p.page
          .locator('[data-quiz-choice]:not([disabled])')
          .first()
          .click()
      } else if (hasEstimate) {
        await p.page.click('[data-quiz-submit="estimate"]')
      } else {
        await p.page.fill('#quiz-type-input', 'Zagreb')
        await p.page.click('[data-quiz-submit="type"]')
      }
    }

    await tv.waitForSelector(
      '.quiz-reveal-hero, .quiz-reveal-strip, .quiz-opt.is-correct',
    )
    await tv.waitForTimeout(250)
    if (hasChoices && !shotRevealOpts) {
      await shot(tv, '10-quiz-reveal-options-tv')
      shotRevealOpts = true
    }
  }

  // Finish to final scoreboard!
  await host.page.click('[data-quiz="finish_game"]')
  await tv.waitForSelector('#view-scoreboard:not([hidden])')
  await tv.waitForTimeout(300)
  await shot(tv, '11-quiz-scoreboard-tv')
  await shot(host.page, '12-quiz-scoreboard-phone')

  console.log(
    'QUIZ_E2E_SMOKE_OK: hub -> flavor lobby -> custom type + hints + Krađa + Priznaj -> 3 deck rounds -> scoreboard',
  )
} finally {
  await browser.close()
}
