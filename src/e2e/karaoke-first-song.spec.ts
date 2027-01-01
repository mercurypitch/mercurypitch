// ============================================================
// Somebody's first song of their own on Karaoke Night, on a phone
// ============================================================
// It is split in the page, for minutes, and used to go without a word when
// the page was loaded again. Now its card stands at the top of the panel, a
// small mark follows the reader down the page, the browser asks before the
// page goes, and the next page offers to start the song again.

import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { dismissOverlays } from './helpers/ui'

test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
})

/** Twenty seconds of silence. */
function silence(): Buffer {
  const samples = 8000 * 20
  const buffer = Buffer.alloc(44 + samples * 2)
  buffer.write('RIFF', 0)
  buffer.writeUInt32LE(buffer.length - 8, 4)
  buffer.write('WAVEfmt ', 8)
  buffer.writeUInt32LE(16, 16)
  buffer.writeUInt16LE(1, 20)
  buffer.writeUInt16LE(1, 22)
  buffer.writeUInt32LE(8000, 24)
  buffer.writeUInt32LE(16000, 28)
  buffer.writeUInt16LE(2, 32)
  buffer.writeUInt16LE(16, 34)
  buffer.write('data', 36)
  buffer.writeUInt32LE(samples * 2, 40)
  return buffer
}

const SONG = {
  name: 'Paper Moon Harbour.wav',
  mimeType: 'audio/wav',
  buffer: silence(),
}

const card = (page: Page) => page.getByTestId('kn-first-song')
const input = (page: Page) => page.locator('.kn-file-input')

async function open(page: Page): Promise<void> {
  await page.route('https://**/*', (route) => route.abort())
  // The model never arrives, so the song stays in work.
  await page.route('**/*.onnx*', () => {})
  await page.goto('/karaoke-night')
  await dismissOverlays(page)
  await expect(input(page)).toBeAttached()
}

test('a first song has one card, and a mark where it is out of sight @smoke', async ({
  page,
}) => {
  await open(page)
  await expect(card(page)).toHaveCount(0)
  // Both ways have their price beside them, before a song is chosen.
  const visit = page.getByTestId('kn-first-visit')
  await expect(
    visit.getByText(
      /^Free on this device\. It loads 70\sMB once, then a song takes about 6 to 23 minutes\.$/u,
    ),
  ).toBeVisible()

  await input(page).setInputFiles(SONG)
  await expect(card(page)).toBeInViewport()
  await expect(card(page)).toContainText(SONG.name)
  await expect(card(page)).toContainText('Keep this page open.')
  await expect(page.getByRole('button', { name: /^Choose a/u })).toHaveCount(0)

  const mark = page.getByRole('button', { name: /Show it\.$/u })
  await expect(mark).toHaveCount(0)
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await expect(mark).toBeVisible()
  await mark.tap()
  await expect(card(page)).toBeInViewport()
  await expect(mark).toHaveCount(0)

  await page.getByRole('button', { name: 'Hide panel' }).tap()
  // Its button has the time then, and nothing else says it a second time.
  const folded = page.getByRole('button', { name: /Show it\.$/u })
  await expect(folded).toHaveCount(1)
  await folded.tap()
  await expect(card(page)).toBeInViewport()
})

// With the gift on offer there is a second button: src/e2e-cloud/
// karaoke-first-visit.spec.ts, as this build has no API to offer one.
test('a first visit can choose a song above the cookie question @smoke', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.route('https://**/*', (route) => route.abort())
  await page.goto('/karaoke-night')
  const visit = page.getByTestId('kn-first-visit')
  const button = visit.getByRole('button', { name: 'Choose a song' })
  await expect(button).toBeVisible()
  const box = (await button.boundingBox())!
  expect(box.y + box.height).toBeLessThanOrEqual(640 - 192)
  await expect(visit).toContainText('It loads 70 MB once')
})

test('the browser asks before it is lost, and the next page starts it again @smoke', async ({
  page,
}) => {
  await open(page)
  await input(page).setInputFiles(SONG)
  await expect(card(page)).toContainText('Keep this page open.')

  const asked: string[] = []
  page.on('dialog', (dialog) => {
    asked.push(dialog.type())
    void dialog.accept()
  })
  // The browser only asks somebody who has touched the page.
  await card(page).tap()
  await page.reload()
  expect(asked).toEqual(['beforeunload'])

  await expect(card(page)).toContainText("This song wasn't finished.")
  await page.getByRole('button', { name: 'Start again' }).tap()
  await expect(card(page)).toContainText('Keep this page open.')
  await page.getByRole('button', { name: 'Cancel' }).tap()
  await expect(card(page)).toHaveCount(0)
})
