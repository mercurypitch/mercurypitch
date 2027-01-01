// ============================================================
// Karaoke Night's stage in a browser test: one song, and how it lies
// ============================================================
//
// Opens the page's stage with an invented example song (a tone, and eight
// lines of words timed to it) and nothing from outside, and measures what a
// unit test cannot: where the words and the controls stand, and whether they
// fit the window and a finger.

import type { Page } from '@playwright/test'
import { expect } from '@playwright/test'
import { toneWavBase64 } from './mixer-song'
import { writeToneWav } from './tone-wav'

export const STAGE = '[data-testid="karaoke-mobile-stage"]'

const INVENTED_MANIFEST = {
  title: 'Late Ferry Home',
  artist: 'Odd Harbor',
  attribution: {
    text: 'Invented test track by Odd Harbor',
    url: 'https://example.invalid/late-ferry-home',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
  },
  stems: {
    vocal: '/demo/late-ferry-home/vocal.m4a',
    instrumental: '/demo/late-ferry-home/instrumental.m4a',
  },
  lyrics: '/demo/late-ferry-home/lyrics.lrc',
  durationSec: 60,
}

const INVENTED_LRC = [
  '[00:00.20]Last ferry out, the deck still warm from summer',
  '[00:04.00]You name the lights along the harbor wall',
  '[00:08.50]I hum the part I never could remember',
  '[00:13.00]You sing it back and keep the line in time',
  '[00:18.00]So take the long way home across the bay',
  '[00:29.00]Let the water keep the beat tonight',
  '[00:35.00]One more chorus before the landing bell',
  '[00:42.00]And your voice right next to mine',
].join('\n')

/** A wordy song: on a tablet on its side every line takes two rows, as most do
    in the page's own example, and the last in the largest letters three. Each is
    sung for 15 s. */
export const WORDY_LINES = [
  'The harbor lights are counting every mile we gave',
  'And the radio is humming something slow tonight',
  'Put your coat around my shoulders while it rains',
  'We were never any good at leaving early, we were only ever good at staying late',
] as const

const WORDY_LRC = WORDY_LINES.map(
  (words, i) => `[00:${String(i * 15).padStart(2, '0')}.20]${words}`,
).join('\n')

/** The app puts them there: Karaoke Night's page has no seed of its own. */
async function keepSongs(page: Page, names: readonly string[]): Promise<void> {
  await page.goto('/')
  await page.waitForFunction(() => '__ppSongSeed' in window)
  await page.evaluate(
    async ([songs, vocalWavBase64]) => {
      const { seedSong } = (
        window as unknown as {
          __ppSongSeed: { seedSong: (song: object) => Promise<string> }
        }
      ).__ppSongSeed
      for (const name of songs) {
        await seedSong({ name, fileHash: name, vocalWavBase64 })
      }
    },
    [names, toneWavBase64(20, 220)] as const,
  )
}

export async function openZenStage(
  page: Page,
  options: {
    viewport: { width: number; height: number }
    tv?: boolean
    reducedMotion?: boolean
    /** The song has none: the stage shows the finder. */
    noLyrics?: boolean
    /** WORDY_LINES in place of the eight short ones. */
    wordy?: boolean
    /** Songs in the device's library, as somebody added them. */
    library?: readonly string[]
  },
): Promise<void> {
  await page.setViewportSize(options.viewport)
  if (options.reducedMotion === true) {
    await page.emulateMedia({ reducedMotion: 'reduce' })
  }
  const tone = writeToneWav(220, 60)

  await page.route(
    (url) => url.hostname !== '127.0.0.1' && url.hostname !== 'localhost',
    (route) => {
      const url = route.request().url()
      if (url.includes('/api/')) {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: '{}',
        })
      }
      return route.abort()
    },
  )
  await page.route('**/api/demo-songs', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ songs: [INVENTED_MANIFEST] }),
    }),
  )
  await page.route('**/karaoke-demo-song.json', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(INVENTED_MANIFEST),
    }),
  )
  await page.route('**/demo/**/*.m4a', (route) =>
    route.fulfill({ path: tone, contentType: 'audio/wav' }),
  )
  await page.route('**/demo/**/lyrics.lrc', (route) =>
    options.noLyrics === true
      ? route.fulfill({ status: 404, body: '' })
      : route.fulfill({
          status: 200,
          contentType: 'text/plain; charset=utf-8',
          body: options.wordy === true ? WORDY_LRC : INVENTED_LRC,
        }),
  )

  await page.addInitScript(() => {
    ;(window as unknown as Record<string, unknown>).E2E_TEST_MODE = true
    localStorage.setItem('pitchperfect_onboarding_done', '1')
    localStorage.setItem('pitchperfect_kn_tour_offered', '1')
    // Clear any prior device override so non-TV tests stay clean.
    sessionStorage.removeItem('mp_device_override')
  })

  if (options.library !== undefined) await keepSongs(page, options.library)

  const query = new URLSearchParams({
    session: 'karaoke-night-demo',
    zen: '1',
  })
  if (options.tv === true) query.set('device', 'tv')

  await page.goto(`/karaoke-night?${query.toString()}`)

  const stage = page.locator(STAGE)
  await expect(stage).toBeVisible({ timeout: 25_000 })
  const firstWords =
    options.noLyrics === true
      ? 'No synced lyrics yet'
      : options.wordy === true
        ? 'The harbor lights'
        : 'Last ferry out'
  await expect(stage).toContainText(firstWords, { timeout: 20_000 })
  await expect(stage.getByRole('button', { name: 'Play' })).toBeEnabled({
    timeout: 20_000,
  })
}

/** Until every fade and glide of the stage is over, and the words stand still. */
export function settled(page: Page): Promise<void> {
  return page.evaluate(async (sel) => {
    const stage = document.querySelector<HTMLElement>(sel)!
    const words = stage.querySelector('p')!
    const frame = (): Promise<number> =>
      new Promise((resolve) => requestAnimationFrame(resolve))
    let still = 0
    let last = Number.NaN
    while (still < 12) {
      await frame()
      const moving = stage
        .getAnimations({ subtree: true })
        .some((a) => a instanceof CSSTransition && a.playState === 'running')
      const top = words.getBoundingClientRect().top
      still = !moving && top === last ? still + 1 : 0
      last = top
    }
  }, STAGE)
}

/** Where the song is, in seconds. */
export const playedTo = async (page: Page): Promise<number> =>
  Number(
    await page
      .locator(STAGE)
      .getByRole('slider', { name: 'Playback position' })
      .getAttribute('aria-valuenow'),
  )

/** Plays from a line that is sung for 11 s, so no scroll falls into a
    comparison of before and after. */
export async function playTheLongLine(page: Page): Promise<void> {
  const stage = page.locator(STAGE)
  await stage.locator('p', { hasText: 'So take the long way home' }).click()
  await stage.getByRole('button', { name: 'Play' }).click()
  await expect(stage.getByRole('button', { name: 'Pause' })).toBeVisible()
  await settled(page)
}

export const away = (page: Page): Promise<void> =>
  expect(page.locator(STAGE)).toHaveAttribute('data-controls-hidden', 'true', {
    timeout: 8000,
  })
export const here = (page: Page): Promise<void> =>
  expect(page.locator(STAGE)).not.toHaveAttribute(
    'data-controls-hidden',
    'true',
  )

/** Where every line of the song stands, and the box they scroll in. */
export function wordsAt(page: Page): Promise<number[][]> {
  return page.evaluate((sel) => {
    const lines = [
      ...document.querySelectorAll<HTMLElement>(`${sel} p[class*="_line"]`),
    ]
    return [lines[0]!.parentElement!, ...lines].map((el) => {
      const r = el.getBoundingClientRect()
      return [r.left, r.top, r.width, r.height]
    })
  }, STAGE)
}

/**
 * How many lines somebody can read from the one being sung on, whole: taken
 * from a picture of the stage with its words in white, so whatever lies over
 * them counts, the dark as well as a control. A row of words can be read where
 * the upper and the lower part of its letters keep half their light.
 */
export async function linesToRead(page: Page): Promise<number> {
  const style = await page.addStyleTag({
    content: `
      ${STAGE} { background: #000 !important }
      ${STAGE} button, ${STAGE} canvas, ${STAGE} [role="slider"],
      ${STAGE} [class*="_times"] { visibility: hidden !important }
      ${STAGE} p[class*="_line"], ${STAGE} p[class*="_line"] * {
        color: #fff !important; -webkit-text-fill-color: #fff !important;
        background: none !important; transition: none !important }
      ${STAGE} p[class*="_line"]:not([data-cut]) { opacity: 1 !important }`,
  })
  const picture = (await page.screenshot({ scale: 'css' })).toString('base64')
  const lines = await page.evaluate(
    async ([sel, png]) => {
      const img = new Image()
      img.src = `data:image/png;base64,${png}`
      await img.decode()
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0)
      const light = (from: number, to: number, line: DOMRect): number => {
        const top = Math.max(0, Math.round(from))
        const high = Math.min(img.height, Math.round(to)) - top
        if (high < 1) return 0
        const { data } = ctx.getImageData(line.left, top, line.width, high)
        let most = 0
        for (let i = 0; i < data.length; i += 4) most = Math.max(most, data[i]!)
        return most
      }
      const words = [
        ...document.querySelectorAll<HTMLElement>(`${sel} p[class*="_line"]`),
      ]
      const sung = words.findIndex((p) => p.className.includes('_current'))
      let whole = 0
      for (const line of words.slice(sung)) {
        const box = line.getBoundingClientRect()
        const { fontSize, lineHeight } = getComputedStyle(line)
        const size = Number.parseFloat(fontSize)
        const row = Number.parseFloat(lineHeight)
        const rows = Array.from(
          { length: Math.round(box.height / row) },
          (_, i) => box.top + (i + 0.5) * row,
        )
        const read = rows.every(
          (middle) =>
            light(middle - 0.3 * size, middle, box) > 127 &&
            light(middle, middle + 0.3 * size, box) > 127,
        )
        if (rows.length === 0 || !read) break
        whole += 1
      }
      return whole
    },
    [STAGE, picture] as const,
  )
  await style.evaluate((el) => (el as HTMLStyleElement).remove())
  return lines
}

interface StageFit {
  /** Pairs of controls that lie over one another. */
  covering: string[]
  /** Controls past the window's edge. */
  outside: string[]
  /** Controls smaller than a finger's 44 px. */
  small: string[]
  /** Controls whose middle something else takes the touch of. */
  buried: string[]
}

/** How the controls of the stage, or of `part`, fit, with their names. */
export function controlsFit(page: Page, part = STAGE): Promise<StageFit> {
  return page.evaluate((sel) => {
    const stage = document.querySelector<HTMLElement>(sel)!
    const parts = [
      ...stage.querySelectorAll<HTMLElement>('button, [role="slider"]'),
    ].filter((el) => {
      const r = el.getBoundingClientRect()
      return r.width > 0 && getComputedStyle(el).visibility !== 'hidden'
    })
    const name = (el: HTMLElement): string =>
      el.getAttribute('aria-label') ?? el.textContent?.trim() ?? ''
    const box = (el: HTMLElement): DOMRect => el.getBoundingClientRect()
    const covering: string[] = []
    for (const [i, a] of parts.entries()) {
      for (const b of parts.slice(i + 1)) {
        if (a.contains(b) || b.contains(a)) continue
        const [p, q] = [box(a), box(b)]
        const wide = Math.min(p.right, q.right) - Math.max(p.left, q.left)
        const high = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top)
        if (wide > 0.5 && high > 0.5) covering.push(`${name(a)} / ${name(b)}`)
      }
    }
    return {
      covering,
      outside: parts
        .filter((el) => {
          const r = box(el)
          return (
            r.left < 0 ||
            r.top < 0 ||
            r.right > innerWidth ||
            r.bottom > innerHeight
          )
        })
        .map(name),
      small: parts
        .filter((el) => Math.min(box(el).width, box(el).height) < 43.5)
        .map(name),
      buried: parts
        .filter((el) => {
          const r = box(el)
          const top = document.elementFromPoint(
            r.left + r.width / 2,
            r.top + r.height / 2,
          )
          return !el.matches(':disabled') && !el.contains(top)
        })
        .map(name),
    }
  }, part)
}

export const FITS: StageFit = {
  covering: [],
  outside: [],
  small: [],
  buried: [],
}
