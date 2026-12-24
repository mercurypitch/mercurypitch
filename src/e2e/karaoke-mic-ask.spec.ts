// ============================================================
// Merc asks for the microphone before an example song: on a real page
// ============================================================
//
// Merc asks for the microphone as an example song goes on stage (MicAsk.tsx).
// The unit tests have each step and each answer. What a browser has to show:
//
// - a yes opens a real microphone, hears it, counts the singer in and starts
//   the song just before its first line, with the microphone still on; the
//   singer's next song asks nothing and counts them straight in;
// - a no from the browser is said in words, and the song plays all the same;
// - the card fits every window it opens in, is what a finger lands on, and
//   stands clear of the cookie bar and of the song's title;
// - a computer opens the song in zen, with the mixer a button away, and the
//   visitor's next song in the view they went to;
// - a yes said over the mixer counts in zen too: the voice is drawn there;
// - the plan's "Sing your first verse" leads here, with the question asked.
//
// Chromium's own fake microphone is silent, so a tone sings into it here. The
// funnel logs `[kn-funnel] <event>` to the console (this build has no beacon).

import type { Locator, Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { localKaraokeDemo } from './helpers/karaoke-demo'
import { songPlanSeed } from './helpers/plan-seed'
import { fakeMicArgs, writeToneWav } from './helpers/tone-wav'

const SINGER_WAV = writeToneWav(220, 4)

test.use({
  // Route the demo's audio in the page itself, not behind a worker's back.
  serviceWorkers: 'block',
  launchOptions: { args: fakeMicArgs(SINGER_WAV) },
})

const PHONE = { width: 390, height: 844 }
const DESKTOP = { width: 1440, height: 900 }
const FIRST_LINE = 'Here is the first line'

const card = (page: Page): Locator => page.getByTestId('mic-ask')
const zenStage = (page: Page): Locator =>
  page.getByTestId('karaoke-mobile-stage')
const mixer = (page: Page): Locator => page.locator('.stem-mixer--performance')
const search = (page: Page): string => new URL(page.url()).search
const answer = (page: Page, name: string): Locator =>
  card(page).getByRole('button', { name })

/** The page with the demo served from here, its first line eight seconds in. */
async function open(
  page: Page,
  viewport: { width: number; height: number },
  address = '/karaoke-night',
): Promise<{ events: string[]; errors: string[] }> {
  const events: string[] = []
  const errors: string[] = []
  page.on('console', (message) => {
    const text = message.text()
    if (text.startsWith('[kn-funnel]'))
      events.push(text.replace('[kn-funnel]', '').trim())
  })
  page.on('pageerror', (error) => errors.push(error.message))
  await page.setViewportSize(viewport)
  await localKaraokeDemo(page)
  await page.route('**/demo/**/lyrics.lrc', (route) =>
    route.fulfill({
      body: `[00:08.00]${FIRST_LINE}\n[00:14.00]And the second`,
      contentType: 'text/plain',
    }),
  )
  await page.goto(address)
  return { events, errors }
}

async function sing(page: Page): Promise<void> {
  await page
    .locator('.kn-hero')
    .getByRole('button', { name: 'Sing this song' })
    .click()
  await expect(card(page)).toBeVisible({ timeout: 20_000 })
}

test('a yes hears the singer, counts them in and starts just before the first line, at 390x844 @smoke', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['microphone'])
  const { events, errors } = await open(page, PHONE)
  await sing(page)
  await expect(card(page)).toHaveAccessibleName(
    "Turn on your mic and I'll score you",
  )
  // The song has loaded behind the question, and waits for it.
  // A minute long, or a hair under where the audio clock runs at 44.1 kHz.
  await expect(zenStage(page)).toContainText(/0:59|1:00/)
  await expect(zenStage(page)).toContainText('0:00')
  await expect(
    zenStage(page).getByRole('button', { name: 'Pause' }),
  ).toHaveCount(0)

  await answer(page, 'Turn on my mic').click()

  await expect(card(page)).toHaveAccessibleName('I can hear you', {
    timeout: 10_000,
  })
  const layer = page.getByTestId('mic-ask-layer')
  await expect(page.getByTestId('count')).toBeVisible()
  await expect(layer).toContainText(FIRST_LINE)

  await expect(card(page)).toHaveCount(0, { timeout: 10_000 })
  await expect(
    zenStage(page).getByRole('button', { name: 'Pause' }),
  ).toBeVisible()
  // Five seconds of lead-in to a line eight seconds in.
  await expect(zenStage(page)).toContainText(/0:0[3-6]/)
  await expect(
    page.getByRole('button', { name: 'Toggle your microphone' }),
  ).toHaveAttribute('aria-pressed', 'true')

  // Back to the songs and on to another: no question this time.
  await zenStage(page)
    .getByRole('button', { name: 'Back', exact: true })
    .click()
  await expect(zenStage(page)).toHaveCount(0)
  await sing(page)
  await expect(answer(page, 'Turn on my mic')).toHaveCount(0)
  await expect(page.getByTestId('count')).toBeVisible()
  await expect(card(page)).toHaveCount(0, { timeout: 10_000 })
  await expect(
    page.getByRole('button', { name: 'Toggle your microphone' }),
  ).toHaveAttribute('aria-pressed', 'true')

  // Asked once, and once each for what came of it.
  expect(events.filter((name) => name.startsWith('karaoke_mic'))).toEqual([
    'karaoke_mic_asked',
    'karaoke_mic_yes',
    'karaoke_mic_granted',
  ])
  expect(errors).toEqual([])
})

test("the browser's no is said in words, and the song plays all the same, at 390x844", async ({
  page,
}) => {
  const { events, errors } = await open(page, PHONE)
  await page.evaluate(() => {
    navigator.mediaDevices.getUserMedia = async () =>
      Promise.reject(new DOMException('Permission denied', 'NotAllowedError'))
  })
  await sing(page)
  await answer(page, 'Turn on my mic').click()

  await expect(card(page)).toHaveAccessibleName(
    'Your browser said no to the mic',
  )
  await expect(answer(page, 'Try again')).toBeEnabled()
  await answer(page, 'Just play the song').click()

  await expect(card(page)).toHaveCount(0)
  await expect(
    zenStage(page).getByRole('button', { name: 'Pause' }),
  ).toBeVisible({ timeout: 15_000 })
  await expect(zenStage(page)).toContainText(/0:0[0-2]/)
  expect(events.filter((name) => name.startsWith('karaoke_mic'))).toEqual([
    'karaoke_mic_asked',
    'karaoke_mic_yes',
    'karaoke_mic_refused',
    'karaoke_mic_listen',
  ])
  expect(errors).toEqual([])
})

/** Whether a tap at the middle of `target` reaches it. */
async function onTop(target: Locator): Promise<boolean> {
  return target.evaluate((el) => {
    const r = el.getBoundingClientRect()
    const hit = document.elementFromPoint(
      r.left + r.width / 2,
      r.top + r.height / 2,
    )
    return hit !== null && (el === hit || el.contains(hit))
  })
}

for (const screen of [
  { ...PHONE, tag: ' @smoke' },
  { width: 320, height: 568, tag: '' },
  { width: 844, height: 390, tag: '' },
  { width: 667, height: 375, tag: '' },
  { width: 820, height: 1180, tag: '' },
  { ...DESKTOP, tag: '' },
]) {
  test(`the card fits a ${screen.width}x${screen.height} window, off the title and the cookie bar${screen.tag}`, async ({
    page,
  }) => {
    const { errors } = await open(page, screen)
    await sing(page)

    const boxOf = async (target: Locator) => {
      const box = await target.boundingBox()
      if (box === null) throw new Error('not laid out')
      return box
    }
    const title = await boxOf(
      zenStage(page).getByRole('heading', { name: /Goodbye to Spring/ }),
    )
    // Without the bar, and with the room it takes on a phone of this width
    // (lib/foot-space.ts; its buttons have a row of their own under 460 px).
    for (const bar of [0, screen.width <= 460 ? 158 : 84]) {
      await page.evaluate((space) => {
        document.documentElement.style.setProperty(
          '--consent-banner-space',
          `${space}px`,
        )
      }, bar)
      const box = await boxOf(card(page))
      const at = `with a ${bar} px bar: ${JSON.stringify(box)}`
      expect(box.x, at).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width, at).toBeLessThanOrEqual(screen.width)
      expect(box.y + box.height, at).toBeLessThanOrEqual(screen.height - bar)
      expect(box.y, at).toBeGreaterThanOrEqual(title.y + title.height)
      for (const name of [
        'Turn on my mic',
        'Just play the song',
        'Back to the songs',
      ]) {
        const button = answer(page, name)
        expect(await onTop(button), `${name} ${at}`).toBe(true)
        const size = await boxOf(button)
        expect(size.height, `${name} ${at}`).toBeGreaterThanOrEqual(44)
        expect(size.width, `${name} ${at}`).toBeGreaterThanOrEqual(44)
      }
    }
    // The card asks for no sideways scroll, and keeps its words to itself.
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true)
    expect(
      await card(page).evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true)
    expect(errors).toEqual([])
  })
}

test('a computer opens the song in zen, the mixer a button away, and the next song where the visitor went, at 1440x900 @smoke', async ({
  page,
}) => {
  const { errors } = await open(page, DESKTOP)
  await sing(page)

  // In zen, and the address says so: a refresh keeps the view.
  await expect(zenStage(page)).toBeVisible()
  expect(search(page)).toBe('?session=karaoke-night-demo&zen=1')

  // The X goes back to the songs, with no mixer in between.
  await answer(page, 'Back to the songs').click()
  await expect(zenStage(page)).toHaveCount(0)
  await expect(mixer(page)).toHaveCount(0)
  await expect(
    page.getByRole('heading', { name: 'Your stage is set' }),
  ).toBeVisible()
  expect(search(page)).toBe('')

  // Just the song. Space pauses and plays it, as it does in the mixer.
  await sing(page)
  await answer(page, 'Just play the song').click()
  const pause = zenStage(page).getByRole('button', { name: 'Pause' })
  await expect(pause).toBeVisible()
  await page.keyboard.press('Space')
  await expect(pause).toHaveCount(0)
  await page.keyboard.press('Space')
  await expect(pause).toBeVisible()

  // Then the mixer, by its button on the stage.
  await zenStage(page).getByRole('button', { name: 'Mixer' }).click()
  await expect(mixer(page)).toBeVisible()
  await expect(zenStage(page)).toHaveCount(0)
  expect(search(page)).toBe('?session=karaoke-night-demo')

  // Zen from there is a view over the mixer, so its Back returns to it.
  await page.getByTestId('mixer-zen').click()
  await zenStage(page)
    .getByRole('button', { name: 'Back', exact: true })
    .click()
  await expect(mixer(page)).toBeVisible()

  // The visitor's next visit opens the song in the mixer they went to, with
  // the same question over it: a new page load asks again.
  await page.goto('/karaoke-night')
  await sing(page)
  await expect(mixer(page)).toBeVisible()
  await expect(zenStage(page)).toHaveCount(0)
  expect(search(page)).toBe('?session=karaoke-night-demo')
  expect(errors).toEqual([])
})

// A refresh forgot that the page had opened zen itself: Back led to a mixer
// the visitor had never seen, and the browser's Back found the song in it.
test('a refresh keeps zen, whose Back is the songs, and the browser goes back to the song in it, at 1440x900', async ({
  page,
}) => {
  const { errors } = await open(page, DESKTOP)
  await sing(page)
  await expect(zenStage(page)).toBeVisible()

  await page.reload()
  await expect(zenStage(page)).toBeVisible({ timeout: 20_000 })
  await zenStage(page)
    .getByRole('button', { name: 'Back', exact: true })
    .click()
  await expect(zenStage(page)).toHaveCount(0)
  await expect(mixer(page)).toHaveCount(0)
  expect(search(page)).toBe('')

  await page.goBack()
  await expect(zenStage(page)).toBeVisible({ timeout: 20_000 })
  await expect(mixer(page)).toHaveCount(0)
  expect(search(page)).toBe('?session=karaoke-night-demo&zen=1')
  expect(errors).toEqual([])
})

// The mic was on in zen and nothing was drawn: the singer had to turn it off
// and on again to see their voice.
test('a yes said over the mixer draws the voice on the notes once zen is up, at 1440x900', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['microphone'])
  await page.addInitScript(() => {
    localStorage.setItem('pitchperfect_kn_view', 'mixer')
  })
  const { errors } = await open(page, DESKTOP)
  await sing(page)
  await answer(page, 'Turn on my mic').click()
  await expect(card(page)).toHaveCount(0, { timeout: 20_000 })
  await expect(mixer(page)).toBeVisible()

  await page.getByTestId('mixer-zen').click()

  await expect(
    zenStage(page).getByRole('button', { name: 'Toggle your microphone' }),
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(
    zenStage(page).getByRole('img', { name: /^Live pitch/ }),
  ).toBeVisible({ timeout: 20_000 })
  expect(errors).toEqual([])
})

test("the plan's first card for a singer who wants a song asks for the microphone, and Back is the songs, at 390x844 @smoke", async ({
  page,
}) => {
  const plan = songPlanSeed()
  await page.addInitScript(
    ({ key, value }) => {
      ;(window as unknown as { E2E_TEST_MODE: boolean }).E2E_TEST_MODE = true
      localStorage.setItem(key, value)
    },
    { key: plan.key, value: plan.value },
  )
  const { events, errors } = await open(page, PHONE, '/#/plan')
  const start = page.locator('[data-kind="start"]').first()
  await expect(start).toContainText('Sing your first verse', {
    timeout: 20_000,
  })

  await start.click()

  await expect(card(page)).toHaveAccessibleName(
    "Turn on your mic and I'll score you",
    { timeout: 20_000 },
  )
  await expect(zenStage(page)).toBeVisible()
  // A refresh finds the song, not the link that put it on the stage.
  expect(search(page)).toBe('?session=karaoke-night-demo')
  expect(events).toContain('karaoke_demo_start')
  await expect(page.getByTestId('tour-chip')).toHaveCount(0)

  // The link is spent, so Back does not put the song on again.
  await page.goBack()
  await expect(
    page.getByRole('heading', { name: 'Goodbye to Spring' }),
  ).toBeVisible()
  await expect(zenStage(page)).toHaveCount(0)
  expect(search(page)).toBe('')
  expect(errors).toEqual([])
})
