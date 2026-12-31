// ============================================================
// First Light onboarding — end-to-end
// ============================================================
//
// Covers the paths a real visitor walks on their first load, at both a
// desktop and a phone viewport. See docs/plans/onboarding-first-light.md.
// Among them: the plan's Show me around into Singing, which runs Merc's
// showcase and then Merc's Sing tour. The Guide's Singing section, Singing's
// tour of the Guide's kind, is its tour only where Merc's does not apply.
//
// This file runs WITHOUT a microphone, which is what makes the
// silent-input case here meaningful: `voice-session` rejects a dead
// stream on purpose, so the flow must route such a visitor onward
// rather than strand them. The beats that need audio live in
// onboarding-mic.spec.ts, driven by a generated tone.

import { expect, test } from '@playwright/test'
import { FRESH_VISITOR_INIT } from './helpers/tone-wav'
import { skipTheIntro } from './helpers/ui'

const PHONE = { width: 390, height: 844 }
const DESKTOP = { width: 1440, height: 900 }

const beat = (page: import('@playwright/test').Page, name: string) =>
  page.locator(`[data-beat="${name}"]`)

/** Open the flow on its questions once, as a sign-in redirect does. */
function resumeOnTheQuestions(): void {
  try {
    if (sessionStorage.getItem('e2e.onboarding.questions') === '1') return
    sessionStorage.setItem('e2e.onboarding.questions', '1')
    localStorage.setItem('pitchperfect_onboarding_resume', 'questions')
  } catch {
    /* storage blocked: the flow opens from the top and the spec fails */
  }
}

/** Whether a box lies over the middle of a target's box. */
async function coversCentreOf(
  page: import('@playwright/test').Page,
  box: import('@playwright/test').Locator,
  target: string,
): Promise<boolean> {
  const outer = await box.boundingBox()
  const inner = await page.locator(target).boundingBox()
  if (outer === null || inner === null) return false
  const x = inner.x + inner.width / 2
  const y = inner.y + inner.height / 2
  return (
    x >= outer.x &&
    x <= outer.x + outer.width &&
    y >= outer.y &&
    y <= outer.y + outer.height
  )
}

test.describe('First Light onboarding', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(FRESH_VISITOR_INIT)
  })

  test('a fresh visitor lands on beat 1, not a door and not a settings dialog', async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP)
    await page.goto('/')

    // No welcome card in front of the flow — it was beat 1 twice.
    await expect(beat(page, 'sky')).toBeVisible({ timeout: 10000 })
    await expect(
      page.getByRole('button', { name: 'Show me around' }),
    ).toHaveCount(0)
    await expect(
      page.getByRole('button', { name: 'Start singing' }),
    ).toBeVisible()
    await expect(
      page.getByRole('button', { name: 'Skip the intro' }),
    ).toBeVisible()
    // The legal links stay on screen before anything is measured.
    await expect(beat(page, 'sky')).toContainText(/Terms/)

    // The questions this screen used to ask before showing any value.
    // If any of these come back, the regression is the whole point of
    // the redesign being undone.
    await expect(page.getByText('Enable Mic')).toHaveCount(0)
    await expect(page.getByText(/Select your singing voice range/)).toHaveCount(
      0,
    )
    await expect(page.getByText(/Choose your accuracy level/)).toHaveCount(0)
  })

  test('a silent input is not treated as a working microphone', async ({
    page,
  }) => {
    // No fake-audio file in this block, so the stream is silent. The probe
    // must reject it rather than run the whole script against a dead mic,
    // and the visitor must still be offered a way onward.
    await page.setViewportSize(DESKTOP)
    await page.goto('/')

    await page.getByRole('button', { name: 'Start singing' }).click()
    await expect(beat(page, 'first-light')).toBeVisible()

    const micAsk = page.getByRole('button', { name: 'Allow microphone' })
    await expect(micAsk).toBeVisible()
    await micAsk.click()

    const onward = page.getByRole('button', {
      name: /Continue without the mic/,
    })
    await expect(onward).toBeVisible({ timeout: 20000 })
    await onward.click()

    // Refusing the mic makes every beat except the questions and the Map
    // inapplicable, and a fresh visitor's plan is due, so one advance lands
    // on the four questions (words and taps, no take) — the fork is
    // deliberately never offered to someone we cannot hear.
    await expect(beat(page, 'questions')).toBeVisible({ timeout: 10000 })
    await expect(beat(page, 'fork')).toHaveCount(0)
  })

  test('the Map recommends a first stop with a reason, not a bare label', async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP)
    await page.goto('/')
    await page.evaluate(() => {
      ;(
        window as unknown as { __startOnboarding?: () => void }
      ).__startOnboarding?.()
    })
    await page.goto('/#/map')

    const map = beat(page, 'map')
    await expect(map).toBeVisible({ timeout: 10000 })

    // With no voiceprint the fallback is Practice, and it must carry the
    // reason line — a recommendation without one reads as a guess.
    const first = map.locator('[data-room="practice"]')
    await expect(first).toBeVisible()
    await expect(first).toContainText(/Start here/)

    // Every room is present and clickable, not just the recommended one.
    for (const room of [
      'practice',
      'exercises',
      'ascent',
      'karaoke',
      'jam',
      'analysis',
    ]) {
      await expect(map.locator(`[data-room="${room}"]`)).toBeVisible()
    }
  })

  test('skipping at beat 1 for good sticks across a reload', async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP)
    await page.goto('/')

    // The close asks first, says what staying gets, and opens on Keep going.
    await page.getByRole('button', { name: 'Skip the intro' }).click()
    const ask = page.getByRole('alertdialog', { name: 'Skip the intro?' })
    await expect(ask).toBeVisible()
    await expect(ask.getByRole('listitem').first()).toContainText(
      'Your range, your voiceprint and your legend twin',
    )
    await expect(ask.getByRole('button', { name: 'Keep going' })).toBeFocused()
    await ask.getByRole('button', { name: 'Keep going' }).click()
    await expect(ask).toHaveCount(0)
    await expect(beat(page, 'sky')).toBeVisible()

    // A plain skip is for this visit alone (home-museum-card-drag.spec.ts).
    await skipTheIntro(page, { forGood: true })
    await expect(page.locator('#app-tabs')).toBeVisible()

    await page.reload()
    await expect(page.locator('#app-tabs')).toBeVisible({ timeout: 10000 })
    // The flow must not come back — that bug (keying the seen-flag off
    // APP_VERSION) is what this redesign fixed.
    await expect(beat(page, 'sky')).toHaveCount(0)
  })

  test('Settings can reopen the intro after onboarding is finished', async ({
    page,
  }) => {
    // Regression: the door was gated on `isFirstRun()` as well as its own
    // flag, so once onboarding had been finished or skipped the Settings
    // action was a dead button — it set `showWelcome` and nothing
    // happened. The real fix was to make `finishOnboarding` spend
    // `welcomeSeen`, so the extra gate is not needed at all.
    await page.setViewportSize(DESKTOP)
    await page.goto('/')
    await skipTheIntro(page)
    await expect(page.locator('#app-tabs')).toBeVisible()
    await expect(beat(page, 'sky')).toHaveCount(0)

    await page.goto('/#/settings/account')
    const replay = page.getByRole('button', { name: 'Replay the intro' })
    await expect(replay).toBeVisible({ timeout: 10000 })
    await replay.click()

    await expect(beat(page, 'sky')).toBeVisible()
  })

  test('the Map replay does not rewind the seen-flag', async ({ page }) => {
    await page.setViewportSize(DESKTOP)
    await page.goto('/')
    await skipTheIntro(page)
    await expect(page.locator('#app-tabs')).toBeVisible()

    await page.goto('/#/map')
    await expect(beat(page, 'map')).toBeVisible({ timeout: 10000 })
    await page.getByRole('button', { name: /Done|Start singing/ }).click()

    await page.goto('/')
    await expect(page.locator('#app-tabs')).toBeVisible({ timeout: 10000 })
    await expect(beat(page, 'sky')).toHaveCount(0)
  })

  test('the flow fits a phone without sideways scroll', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await page.goto('/')

    await expect(beat(page, 'sky')).toBeVisible()

    // The page body must never scroll horizontally — the single most
    // common phone-layout failure, and invisible on a desktop run.
    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    )
    expect(overflows).toBe(false)

    // The primary action has to be reachable without hunting for it.
    const cta = page.getByRole('button', { name: 'Start singing' })
    await expect(cta).toBeVisible()
    const box = await cta.boundingBox()
    expect(box).not.toBeNull()
    expect(box!.y).toBeLessThan(PHONE.height)
  })

  test('the Map collapses to one column on a phone', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await page.goto('/')
    await page.goto('/#/map')

    const map = beat(page, 'map')
    await expect(map).toBeVisible({ timeout: 10000 })

    const cards = map.locator('[data-room]')
    await expect(cards.first()).toBeVisible()

    // One column: every card shares the same left edge.
    const lefts = await cards.evaluateAll((els) =>
      els.map((el) => Math.round(el.getBoundingClientRect().left)),
    )
    expect(new Set(lefts).size).toBe(1)

    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    )
    expect(overflows).toBe(false)
  })

  for (const [name, size, mic] of [
    ['a phone', PHONE, '[data-tour="singing-transport"]'],
    ['a desktop', DESKTOP, '[data-tour="sing.mic"]'],
  ] as const) {
    test(`Show me around into Singing ends in Merc's Sing tour, on ${name}`, async ({
      page,
    }) => {
      // Arrange: on the plan with nothing answered, so Start here is Sing,
      // reached as a sign-in comes back to the questions
      await page.setViewportSize(size)
      await page.addInitScript(resumeOnTheQuestions)
      await page.goto('/')
      const questions = beat(page, 'questions')
      await expect(questions.getByText('Question 1 of 4')).toBeVisible({
        timeout: 15000,
      })
      await questions.getByRole('button', { name: 'Skip', exact: true }).click()
      await questions.getByRole('button', { name: 'Skip', exact: true }).click()
      await questions.getByRole('button', { name: 'Skip this one' }).click()
      await questions.getByRole('button', { name: 'Skip to my plan' }).click()
      await expect(questions.locator('[data-kind="start"]')).toHaveAttribute(
        'data-dest',
        'sing',
      )

      // Act: Merc's showcase comes first; its Skip ends it as its last stop
      // would, and Start here opens with its tour.
      await questions.getByRole('button', { name: 'Show me around' }).click()
      await page.getByTestId('showcase-skip').click({ timeout: 15000 })

      // Assert: in Singing, on Merc's first stop, its ring over the mic, and
      // no Guide spotlight beside it
      await expect(page).toHaveURL(/#\/singing$/)
      const bubble = page.getByTestId('coach-bubble')
      await expect(
        bubble.getByRole('heading', { name: 'Start the mic' }),
      ).toBeVisible({ timeout: 15000 })
      const ring = page.getByTestId('coach-ring')
      await expect(ring).toBeVisible()
      await expect.poll(() => coversCentreOf(page, ring, mic)).toBe(true)
      await expect(page.locator('[class*="walkthroughHighlight"]')).toHaveCount(
        0,
      )
    })
  }

  test('reduced motion still reaches the Map', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize(DESKTOP)
    await page.goto('/')

    await expect(beat(page, 'sky')).toBeVisible()

    // Beats must be fully opaque immediately — under reduced motion the
    // entrance animation is replaced by an instant state, so a visitor
    // must never be left looking at a half-faded screen.
    const opacity = await beat(page, 'sky').evaluate(
      (el) => getComputedStyle(el).opacity,
    )
    expect(Number(opacity)).toBe(1)

    await page.goto('/#/map')
    await expect(beat(page, 'map')).toBeVisible({ timeout: 10000 })
  })
})
