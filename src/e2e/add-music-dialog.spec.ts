// The Add music dialog as a singer sees it: Karaoke Night's own look, one
// filled button at a time, everything within a thumb's reach, and movements
// that start at the pressed button and leave nothing behind.
import { expect, test, type Locator, type Page } from '@playwright/test'
import { dismissOverlays } from './helpers/ui'

/** A tone of a few seconds, long enough to be prepared on this device. */
function tone(seconds: number): Buffer {
  const samples = 8000 * seconds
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
  for (let i = 0; i < samples; i += 1)
    buffer.writeInt16LE(Math.round(Math.sin(i * 0.17) * 8000), 44 + i * 2)
  return buffer
}

const SONG = {
  name: 'Paper Moon Harbour, the long version from the boat house.wav',
  mimeType: 'audio/wav',
  buffer: tone(20),
}

async function karaoke(page: Page): Promise<Locator> {
  // With a first song nobody is asked where to split it, unless they have
  // chosen before (karaoke-first-song.spec.ts has the others).
  await page.addInitScript(() =>
    localStorage.setItem('pitchperfect_uvr-processing-mode', 'local'),
  )
  await page.route('https://**/*', (route) => route.abort())
  // The separation model never arrives, so a preparation stays under way.
  await page.route('**/*.onnx*', () => {})
  await page.goto('/karaoke-night')
  await dismissOverlays(page)
  return page.getByTestId('night-add-music').filter({ visible: true }).first()
}

/** The dialog at rest: whatever moved for the last press has arrived. */
async function rested(dialog: Locator): Promise<void> {
  await expect
    .poll(() =>
      dialog.evaluate(
        (panel) =>
          panel
            .parentElement!.getAnimations({ subtree: true })
            .filter(
              ({ playState, effect }) =>
                playState === 'running' &&
                effect?.getComputedTiming().iterations !== Infinity,
            ).length,
      ),
    )
    .toBe(0)
}

/** The names of the buttons drawn filled, and what is wrong with the rest. */
function drawn(dialog: Locator) {
  return dialog.evaluate((panel) => {
    const main =
      'linear-gradient(120deg, rgb(255, 217, 160), rgb(255, 154, 213))'
    const inside = panel.getBoundingClientRect()
    const small: string[] = []
    const outside: string[] = []
    for (const control of panel.querySelectorAll('button, label')) {
      const box = control.getBoundingClientRect()
      const name = control.getAttribute('aria-label') ?? control.textContent
      if (Math.round(box.width) < 44 || Math.round(box.height) < 44)
        small.push(name ?? '')
      if (
        box.left < inside.left ||
        box.right > inside.right ||
        box.top < inside.top ||
        box.bottom > inside.bottom
      )
        outside.push(name ?? '')
    }
    return {
      filled: [...panel.querySelectorAll('button, strong')]
        .filter(
          (element) =>
            getComputedStyle(element, '::before').backgroundImage === main,
        )
        .map((element) => element.textContent),
      small,
      outside,
      onScreen: inside.top >= 0 && inside.bottom <= window.innerHeight,
      // Too wide for its place, so cut off or scrolling sideways. Not the
      // light, which is wider than the edge it shows in.
      sideways: [panel, ...panel.querySelectorAll(':not([aria-hidden])')]
        .filter(
          (part) =>
            part.scrollWidth > part.clientWidth &&
            getComputedStyle(part).overflowX !== 'visible',
        )
        .map((part) => part.textContent),
    }
  })
}

/** Large text, as a visitor sets it in the browser, in a font that is much
 *  the same width on every machine. */
async function doubleText(page: Page): Promise<void> {
  await page.addStyleTag({
    content: `
      html { font-size: 200% !important }
      [data-testid='night-music-import'] * { font-family: monospace !important }
    `,
  })
}

for (const viewport of [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 1315, height: 697 },
]) {
  test(`one filled button leads through every step at ${viewport.width}px @smoke`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize(viewport)
    const add = await karaoke(page)
    await add.click()
    const dialog = page.getByTestId('night-music-import')
    const step = async (name: string, filled: string[]) => {
      // Off the dialog: under the pointer a filled button is lighter.
      await page.mouse.move(1, 1)
      await expect
        .poll(async () => (await drawn(dialog)).filled, { message: name })
        .toEqual(filled)
      await rested(dialog)
      expect(await drawn(dialog), name).toEqual({
        filled,
        small: [],
        outside: [],
        onScreen: true,
        sideways: [],
      })
      await page.screenshot({ path: testInfo.outputPath(`${name}.png`) })
    }
    await step('empty', ['Choose a file'])

    await page.getByTestId('night-music-file').setInputFiles(SONG)
    const prepare = dialog.getByRole('button', { name: /^Prepare this song/ })
    await expect(prepare).toBeEnabled()
    await step('file', ['Prepare this song for singing'])

    await dialog.getByRole('button', { name: /^Cloud/ }).click()
    await expect(prepare).toBeDisabled()
    await step('cloud', ['Sign in'])

    await dialog.getByRole('button', { name: /^Local/ }).click()
    await prepare.click()
    const cancel = dialog.getByRole('button', { name: 'Cancel', exact: true })
    await expect(cancel).toBeVisible()
    await step('working', [])

    await cancel.click()
    await expect(dialog).toContainText('Canceled.')
    await expect(prepare).toBeEnabled()
    await step('cancelled', ['Prepare this song for singing'])
  })
}

for (const { viewport, at, below } of [
  // A smaller dialog: the ground beside it is there now, which closes it.
  { viewport: { width: 1315, height: 697 }, at: 0.5, below: 'ground' },
  // The sheet of a phone: its right end is where Cancel comes up.
  { viewport: { width: 390, height: 844 }, at: 0.95, below: 'Cancel' },
])
  test(`a double click starts the work and leaves it alone at ${viewport.width}px @smoke`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize(viewport)
    await (await karaoke(page)).click()
    await page.getByTestId('night-music-file').setInputFiles(SONG)
    const dialog = page.getByTestId('night-music-import')
    const prepare = dialog.getByRole('button', { name: /^Prepare this song/ })
    await expect(prepare).toBeEnabled()
    const box = (await prepare.boundingBox())!
    const x = box.x + box.width * at
    const y = box.y + box.height / 2
    await page.mouse.dblclick(x, y)
    const cancel = dialog.getByRole('button', { name: 'Cancel', exact: true })
    await expect(cancel).toBeVisible()
    await expect(dialog).not.toContainText('Canceled.')
    // The second click did have something else under it.
    expect(
      await dialog.evaluate(
        (panel, [left, top]) => {
          const hit = document.elementFromPoint(left, top)!
          return hit === panel.parentElement ? 'ground' : hit.textContent
        },
        [x, y],
      ),
    ).toBe(below)
    // Meant this time, it cancels.
    await cancel.press('Enter')
    await expect(dialog).toContainText('Canceled.')
  })

test('a double tap on Local picks it, and not the file that comes up in its place @smoke', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 844 })
  await (await karaoke(page)).click()
  await page.getByTestId('night-music-file').setInputFiles(SONG)
  const dialog = page.getByTestId('night-music-import')
  await dialog.getByRole('button', { name: /^Cloud/ }).click()
  await expect(dialog.getByRole('button', { name: 'Sign in' })).toBeVisible()
  // The file picker opens through a click on this input.
  const asked = await page
    .getByTestId('night-music-file')
    .evaluateHandle((input) => {
      const picker = { opened: 0 }
      input.addEventListener('click', () => (picker.opened += 1))
      return picker
    })
  const local = dialog.getByRole('button', { name: /^Local/ })
  const box = (await local.boundingBox())!
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await page.mouse.dblclick(x, y)
  await expect(local).toHaveAttribute('aria-pressed', 'true')
  expect(
    await page.evaluate(
      ([left, top]) =>
        document.elementFromPoint(left, top)?.closest('button')?.textContent,
      [x, y],
    ),
  ).toContain(SONG.name)
  expect(await asked.evaluate((picker) => picker.opened)).toBe(0)
})

test('a double click on Add music opens it for good @smoke', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1315, height: 697 })
  const add = await karaoke(page)
  await add.click()
  const dialog = page.getByTestId('night-music-import')
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  // Its code is here now, so it opens with the first click, under the second.
  await add.dblclick()
  await expect(dialog).toBeVisible()
  // A press on the ground that is meant closes it as ever.
  await page.mouse.click(1, 1)
  await expect(dialog).toHaveCount(0)
})

// Under the menu's row the second click finds the ground beside the dialog on a
// computer, and Choose a file on a phone.
for (const viewport of [
  { width: 1315, height: 697 },
  { width: 390, height: 844 },
])
  test(`a double click on Guitar Night's Attach a tab opens it for good at ${viewport.width}px @smoke`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize(viewport)
    await page.route('https://**/*', (route) => route.abort())
    await page.goto('/guitar-night')
    await dismissOverlays(page)
    await page.getByRole('button', { name: 'Load a song', exact: true }).click()
    await page.getByRole('button', { name: 'Free play', exact: true }).click()
    const menu = page.getByRole('button', {
      name: 'Recorder options',
      exact: true,
    })
    const attach = page.getByTestId('overflow-attach-tab')
    const dialog = page.getByTestId('night-music-import')
    await menu.click()
    await attach.click()
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    // Its code is here now, so it opens with the first click, under the second.
    // The file picker opens through a click on an input.
    await page.evaluate(() => {
      const presses = { picker: 0 }
      Object.assign(window, { presses })
      document.addEventListener(
        'click',
        ({ target }) => {
          if (target instanceof HTMLInputElement) presses.picker += 1
        },
        true,
      )
    })
    await menu.click()
    await attach.dblclick()
    await expect(dialog).toBeVisible()
    expect(
      await page.evaluate(
        () =>
          (window as unknown as { presses: { picker: number } }).presses.picker,
      ),
    ).toBe(0)
  })

for (const width of [320, 390])
  test(`nothing is cut off with text at 200% on a phone ${width}px wide @smoke`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height: 844 })
    await (await karaoke(page)).click()
    await page.getByTestId('night-music-file').setInputFiles(SONG)
    const dialog = page.getByTestId('night-music-import')
    const prepare = dialog.getByRole('button', { name: /^Prepare this song/ })
    await expect(prepare).toBeEnabled()
    await doubleText(page)
    expect(await drawn(dialog)).toMatchObject({ onScreen: true, sideways: [] })
    await prepare.click()
    const cancel = dialog.getByRole('button', { name: 'Cancel', exact: true })
    await expect(cancel).toBeVisible()
    // The model never arrives here, so the number is put where it would stand.
    await cancel.evaluate((button) => {
      const number = document.createElement('span')
      number.textContent = '100%'
      button.before(number)
    })
    expect(await drawn(dialog)).toMatchObject({
      outside: [],
      onScreen: true,
      sideways: [],
    })
  })

test('a check that failed keeps its way on inside a phone 320px wide at 200% @smoke', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 844 })
  await (await karaoke(page)).click()
  // A song that cannot be read: nothing is known of what it needs.
  await page.evaluate(() => {
    crypto.subtle.digest = () =>
      Promise.reject(new Error('This song could not be read.'))
  })
  await page.getByTestId('night-music-file').setInputFiles(SONG)
  const dialog = page.getByTestId('night-music-import')
  await expect(
    dialog.getByRole('button', { name: 'Retry check' }),
  ).toBeVisible()
  await doubleText(page)
  // Taller than the phone at this size: what is below is a scroll away.
  expect(await drawn(dialog)).toMatchObject({
    filled: ['Retry check'],
    small: [],
    onScreen: true,
    sideways: [],
  })
})

test('a light goes round the dialog while it works, or a bar runs for who wants less motion @smoke', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1315, height: 697 })
  await (await karaoke(page)).click()
  await page.getByTestId('night-music-file').setInputFiles(SONG)
  const dialog = page.getByTestId('night-music-import')
  await dialog.getByRole('button', { name: /^Prepare this song/ }).click()
  const bar = dialog.getByRole('progressbar', { name: 'Music preparation' })
  await expect(bar).toHaveCount(1)
  const sign = () =>
    dialog.evaluate((panel) => ({
      light: panel.getAnimations({ subtree: true }).some(({ effect }) => {
        const timing = effect?.getComputedTiming()
        return timing?.iterations === Infinity
      }),
      bar: Math.round(
        panel.querySelector('progress')!.getBoundingClientRect().width,
      ),
    }))
  expect(await sign()).toEqual({ light: true, bar: 1 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const still = await sign()
  expect(still.light).toBe(false)
  expect(still.bar).toBeGreaterThan(400)
})

test('it has the room’s own look, and no blur behind it @smoke', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1315, height: 697 })
  await (await karaoke(page)).click()
  const dialog = page.getByTestId('night-music-import')
  await expect(dialog).toHaveCSS('background-color', 'rgb(24, 12, 40)')
  await expect(dialog).toHaveCSS('border-color', 'rgba(183, 154, 224, 0.26)')
  await expect(dialog).toHaveCSS('border-radius', '16px')
  await expect(dialog).toHaveCSS('color', 'rgb(244, 236, 255)')
  await expect(dialog.getByRole('heading', { name: 'Add music' })).toHaveCSS(
    'font-family',
    /^system-ui/,
  )
  // Over a playing stage a blur would cost every frame.
  await expect(dialog.locator('..')).toHaveCSS('backdrop-filter', 'none')
})

test('the plate slides under the chosen way and stays there @smoke', async ({
  page,
}) => {
  await (await karaoke(page)).click()
  await page.getByTestId('night-music-file').setInputFiles(SONG)
  const dialog = page.getByTestId('night-music-import')
  const track = dialog.getByRole('group', { name: 'Processing method' })
  const plate = () =>
    track.evaluate((element) => {
      const { transform, width } = getComputedStyle(element, '::before')
      return Math.round(
        (new DOMMatrixReadOnly(transform === 'none' ? '' : transform).e /
          parseFloat(width)) *
          100,
      )
    })
  await expect.poll(plate).toBe(0)
  await dialog.getByRole('button', { name: /^Cloud/ }).click()
  await expect.poll(plate).toBe(100)
  await dialog.getByRole('button', { name: /^Local/ }).click()
  await expect.poll(plate).toBe(0)
})

test('it comes out of the pressed button, folds back into it and leaves nothing @smoke', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1315, height: 697 })
  const add = await karaoke(page)
  const from = (await add.boundingBox())!
  // Every empty shape that travels says where it starts and where it ends.
  await page.evaluate(() => {
    const seen: Record<string, string>[][] = []
    ;(window as unknown as { __travels: typeof seen }).__travels = seen
    const animate = Element.prototype.animate
    Element.prototype.animate = function (frames, options) {
      if (Array.isArray(frames) && 'left' in frames[0])
        seen.push(frames as Record<string, string>[])
      return animate.call(this, frames, options)
    }
  })
  const travels = () =>
    page.evaluate(
      () =>
        (window as unknown as { __travels: Record<string, string>[][] })
          .__travels,
    )
  const bodyChildren = await page.evaluate(() => document.body.children.length)
  await add.click()
  const dialog = page.getByTestId('night-music-import')
  await expect(dialog).toBeVisible()
  await expect.poll(async () => (await travels()).length).toBe(1)
  const [open] = await travels()
  expect(parseFloat(open[0].left)).toBeCloseTo(from.x, 0)
  expect(parseFloat(open[0].width)).toBeCloseTo(from.width, 0)
  const box = (await dialog.boundingBox())!
  expect(parseFloat(open[1].left)).toBeCloseTo(box.x, 0)
  expect(parseFloat(open[1].height)).toBeCloseTo(box.height, 0)
  // The shape has gone once it has arrived: the dialog stands alone.
  await expect
    .poll(() =>
      dialog.evaluate((panel) => panel.parentElement!.children.length),
    )
    .toBe(1)

  await page.keyboard.press('Escape')
  // For the keyboard and for a screen reader it is gone at once.
  await expect(dialog).toHaveCount(0)
  await expect(add).toBeFocused()
  const [, back] = await travels()
  expect(parseFloat(back[1].left)).toBeCloseTo(from.x, 0)
  expect(parseFloat(back[1].width)).toBeCloseTo(from.width, 0)
  await expect
    .poll(() => page.evaluate(() => document.body.children.length))
    .toBe(bodyChildren)

  // Closed while it still opens, it leaves as little.
  await add.click()
  await expect(dialog).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(add).toBeFocused()
  await expect
    .poll(() => page.evaluate(() => document.body.children.length))
    .toBe(bodyChildren)
})

test('nothing travels for a visitor who asked for less motion @smoke', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1315, height: 697 })
  const add = await karaoke(page)
  await page.evaluate(() => {
    ;(window as unknown as { __moves: number }).__moves = 0
    const animate = Element.prototype.animate
    Element.prototype.animate = function (...args) {
      if (this.closest('[data-room]') !== null)
        (window as unknown as { __moves: number }).__moves += 1
      return animate.apply(this, args)
    }
  })
  await add.click()
  const dialog = page.getByTestId('night-music-import')
  await page.getByTestId('night-music-file').setInputFiles(SONG)
  await dialog.getByRole('button', { name: /^Prepare this song/ }).click()
  await expect(
    dialog.getByRole('button', { name: 'Cancel', exact: true }),
  ).toBeVisible()
  expect(
    await dialog.evaluate(
      (panel) =>
        panel
          .parentElement!.getAnimations({ subtree: true })
          .filter(({ playState, effect }) => {
            const duration = effect?.getComputedTiming().duration
            return playState === 'running' && Number(duration) > 1
          }).length,
    ),
  ).toBe(0)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  expect(
    await page.evaluate(
      () => (window as unknown as { __moves: number }).__moves,
    ),
  ).toBe(0)
})
