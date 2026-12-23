// ============================================================
// The voice-care film's page, and the line under every film's player
// ============================================================
//
// "Look after your voice" belongs to no lesson: it has a page of its own at
// /learn/voice-care, and each film's player has a line underneath that leads
// there (src/features/lessons/kit/voice-care.ts). Measured here as built: the
// page puts its film on the first screen, and the line sits right under the
// player, whole and easy to tap, down to the narrowest phone.
//
// The films are never fetched: media.mercurypitch.com is production's
// bucket, so its requests are refused, and each video stays on its poster.

import type { Page } from '@playwright/test'
import { expect, test } from './helpers/lesson-page'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { watchPages } from '../../tools/draft-lessons'
import { VOICE_CARE } from '../features/lessons/kit/voice-care'
import { watchPath } from '../features/lessons/kit/watch-pages'

const REPO = process.cwd()
const CHAPTERS = JSON.parse(
  readFileSync(
    resolve(REPO, 'src/features/lessons/voice-care/assets/chapters.json'),
    'utf8',
  ),
) as unknown[]
const SIZES = [
  { width: 390, height: 844, name: 'a phone' },
  { width: 1440, height: 900, name: 'a desktop' },
] as const

async function open(page: Page, path: string): Promise<void> {
  await page.route('https://media.mercurypitch.com/**', (route) =>
    route.abort(),
  )
  const response = await page.goto(path)
  expect(response?.status()).toBe(200)
}

for (const size of SIZES) {
  test(`the voice-care page puts its title and film on the first screen of ${size.name}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: size.width, height: size.height })
    await open(page, VOICE_CARE.path)

    const at = await page.evaluate(() => {
      const player = document.querySelector('.player')?.getBoundingClientRect()
      return {
        sideways:
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
        bottom: player?.bottom ?? Infinity,
        screen: window.innerHeight,
      }
    })
    expect(at.sideways, 'sideways scroll').toBeLessThanOrEqual(0)
    expect(at.bottom).toBeLessThanOrEqual(at.screen)
    await expect(page.locator('h1')).toHaveText(VOICE_CARE.title)
    await expect(page.locator('#chapters button')).toHaveCount(CHAPTERS.length)
    await expect(page.locator('#tx p').first()).toBeAttached()
    await expect(page.locator('video#ep')).toHaveAttribute('controls', '')
  })
}

for (const n of watchPages(REPO)) {
  const lesson = `/learn/${String(n).padStart(2, '0')}`
  for (const path of [lesson, watchPath(n)]) {
    for (const width of [320, 390, 1440]) {
      test(`${path} at ${width}px has the voice-care line right under its player`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: width < 900 ? 844 : 900 })
        await open(page, path)
        const link = page.locator('.care-note a')
        await expect(link).toBeVisible()

        const at = await page.evaluate(() => {
          const box = (selector: string) => {
            const r = document.querySelector(selector)!.getBoundingClientRect()
            return { x: r.x, y: r.y, right: r.right, bottom: r.bottom }
          }
          return {
            player: box('#player'),
            note: box('.care-note'),
            link: box('.care-note a'),
            chapters: box('.chap-card'),
            sideways:
              document.documentElement.scrollWidth -
              document.documentElement.clientWidth,
          }
        })
        expect(at.sideways, 'sideways scroll').toBeLessThanOrEqual(0)
        // under the player, in its column, with nothing in between
        expect(at.note.y - at.player.bottom).toBeGreaterThanOrEqual(0)
        expect(at.note.y - at.player.bottom).toBeLessThanOrEqual(12)
        expect(Math.abs(at.note.x - at.player.x)).toBeLessThanOrEqual(1)
        expect(at.note.right).toBeLessThanOrEqual(at.player.right + 1)
        // a full-height target
        expect(at.link.bottom - at.link.y).toBeGreaterThanOrEqual(44)
        // a phone meets it before the chapters; beside them, they start with the player
        if (width < 900)
          expect(at.chapters.y).toBeGreaterThanOrEqual(at.note.bottom)
        else
          expect(Math.abs(at.chapters.y - at.player.y)).toBeLessThanOrEqual(1)
      })
    }
  }

  test(`the line on Lesson ${n}'s watch page leads to the voice-care film, and on to the lessons`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await open(page, watchPath(n))
    await page
      .locator('.care-note')
      .getByRole('link', { name: VOICE_CARE.title })
      .click()
    await expect(page).toHaveURL(new RegExp(`${VOICE_CARE.path}$`))
    await expect(page.locator('h1')).toHaveText(VOICE_CARE.title)
    await page.getByRole('link', { name: 'Every lesson' }).click()
    await expect(page).toHaveURL(/\/learn\/$/)
  })
}
