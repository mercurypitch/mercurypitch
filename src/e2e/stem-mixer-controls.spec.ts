// ============================================================
// Stem Mixer controls — real-pointer mute, solo, and fader coherence
// ============================================================

import type { Locator, Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import fs from 'node:fs'
import { createPitchCanvasScale, midiToPitchCanvasRow, } from '@/features/stem-mixer/pitch-canvas-visuals'
import { isPitchedMidiSongTrack, parseMidiSong } from '@/lib/midi-song'
import { writeToneWav } from './helpers/tone-wav'
import { dismissOverlays } from './helpers/ui'

interface MixerE2EStore {
  initSessionStore: () => Promise<void>
  getUvrSession: (id: string) => unknown
  importUvrSessionDurable: (session: unknown) => Promise<boolean>
  setTheme: (theme: 'dark' | 'light') => void
}

const SESSION_ID = 'e2e-stem-mix-controls'
const NEXT_SESSION_ID = 'e2e-stem-mix-drawer-target'
const EXTRA_STEMS = [
  { key: 'drums', label: 'Drums' },
  { key: 'piano', label: 'Piano' },
  { key: 'guitar', label: 'Guitar' },
  { key: 'bass', label: 'Bass' },
  { key: 'other', label: 'Other' },
] as const
const TONE_WAV = writeToneWav(220, 1)
const toneDataUrl = `data:audio/wav;base64,${fs
  .readFileSync(TONE_WAV)
  .toString('base64')}`

const colorLuminance = (value: string): number => {
  const channels = value
    .match(/[\d.]+/g)
    ?.slice(0, 3)
    .map(Number)
  if (channels === undefined || channels.length !== 3) {
    throw new Error(`Expected an RGB color, received ${value}`)
  }
  const [red, green, blue] = channels.map((channel) => {
    const normalized = channel / 255
    return normalized <= 0.04045
      ? normalized / 12.92
      : Math.pow((normalized + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

const renderedContrast = (foreground: string, background: string): number => {
  const foregroundLuminance = colorLuminance(foreground)
  const backgroundLuminance = colorLuminance(background)
  return (
    (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
    (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)
  )
}

const setAppTheme = async (
  page: Page,
  theme: 'dark' | 'light',
): Promise<void> => {
  await page.evaluate((nextTheme) => {
    const store = window.__pp?.appStore as unknown as {
      setTheme: (value: 'dark' | 'light') => void
    }
    store.setTheme(nextTheme)
  }, theme)
}

const expectPortalledMenuSkin = async (
  menu: Locator,
  expectedScheme: 'dark' | 'light',
  expectedPrimary: string,
): Promise<void> => {
  await expect(menu).toBeVisible()
  await expect(menu).toHaveCSS('color-scheme', expectedScheme)
  const palette = await menu.evaluate((element) => {
    const style = getComputedStyle(element)
    return {
      background: style.backgroundColor,
      outsideAppRoot:
        document.querySelector('#root')?.contains(element) === false,
      primary: style.getPropertyValue('--bg-primary').trim(),
    }
  })
  const itemColor = await menu
    .locator('.sm-lyrics-version-pick, .sm-lyrics-version-action')
    .first()
    .evaluate((element) => getComputedStyle(element).color)

  expect(palette.outsideAppRoot).toBe(true)
  expect(palette.primary).toBe(expectedPrimary)
  expect(
    renderedContrast(itemColor, palette.background),
  ).toBeGreaterThanOrEqual(4.5)
}

// Cross-tab ownership is the behavior under test, not Chromium's fake-device
// plumbing. A Web Audio stream is deterministic and still exercises the real
// MicManager, BroadcastChannel lock, controller graph, and UI in both tabs.
const SYNTHETIC_MIC_INIT = () => {
  Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
    configurable: true,
    value: async () => {
      const context = new AudioContext()
      const oscillator = context.createOscillator()
      const destination = context.createMediaStreamDestination()
      oscillator.frequency.value = 220
      oscillator.connect(destination)
      oscillator.start()
      const testWindow = window as unknown as {
        __e2eMicResources?: Array<{
          context: AudioContext
          oscillator: OscillatorNode
        }>
      }
      testWindow.__e2eMicResources ??= []
      testWindow.__e2eMicResources.push({ context, oscillator })
      return destination.stream
    },
  })
}

test.use({
  viewport: { width: 1440, height: 900 },
  permissions: ['microphone'],
})

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    ;(window as unknown as Record<string, unknown>).E2E_TEST_MODE = true
  })
  await page.addInitScript(SYNTHETIC_MIC_INIT)
  await page.goto('/')
  await dismissOverlays(page)
  await page.waitForFunction(() => window.__pp?.appStore !== undefined)

  await page.evaluate(
    async ({ audioUrl, extraStems, nextSessionId, sessionId }) => {
      const store = window.__pp?.appStore as unknown as MixerE2EStore
      await store.initSessionStore()
      if (store.getUvrSession(sessionId) === undefined) {
        await store.importUvrSessionDurable({
          sessionId,
          status: 'completed',
          progress: 100,
          originalFile: {
            name: 'Stem control regression.wav',
            size: 1,
            mimeType: 'audio/wav',
          },
          outputs: { vocal: audioUrl, instrumental: audioUrl },
          createdAt: Date.now(),
        })
      }
      if (store.getUvrSession(nextSessionId) === undefined) {
        await store.importUvrSessionDurable({
          sessionId: nextSessionId,
          status: 'completed',
          progress: 100,
          originalFile: {
            name: 'Drawer navigation target.wav',
            size: 1,
            mimeType: 'audio/wav',
          },
          outputs: { vocal: audioUrl, instrumental: audioUrl },
          createdAt: Date.now() - 1_000,
        })
      }

      const audioData = await fetch(audioUrl).then((response) =>
        response.arrayBuffer(),
      )
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open('MercuryPitchDB')
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
      })
      const transaction = db.transaction('uvrStemBlobs', 'readwrite')
      const blobStore = transaction.objectStore('uvrStemBlobs')
      const now = new Date().toISOString()
      // 'vocal' and 'instrumental' are not decoration. A completed session
      // whose stem blobs are missing is a ghost from the pre-durable-write
      // data loss, and `pruneOrphanedCompletedSessions` deletes it at boot —
      // it asks `sessionStemPresence`, which counts ONLY those two types, so
      // a fixture carrying just the full-band extras reads as 'absent'. The
      // prune is fired-and-forget, so it raced every cold page load: whichever
      // won decided whether a deep link found its session or bounced to the
      // upload view. Seeding what a real completed session always has on disk
      // makes the fixture legal instead of leaving the race to chance.
      const wanted: Array<[string, readonly string[]]> = [
        [sessionId, ['vocal', 'instrumental', ...extraStems.map((p) => p.key)]],
        [nextSessionId, ['vocal', 'instrumental']],
      ]
      // Both reads are issued and awaited together, and every write is queued
      // synchronously afterwards: an `await` that does not settle from inside
      // an IndexedDB event handler lets the transaction go inactive, and the
      // next `add` on it throws TransactionInactiveError.
      const existingPerSession = await Promise.all(
        wanted.map(
          ([forSession]) =>
            new Promise<Array<{ stemType: string }>>((resolve, reject) => {
              const request = blobStore.index('sessionId').getAll(forSession)
              request.onsuccess = () =>
                resolve(request.result as Array<{ stemType: string }>)
              request.onerror = () => reject(request.error)
            }),
        ),
      )
      wanted.forEach(([forSession, parts], index) => {
        const storedTypes = new Set(
          (existingPerSession[index] ?? []).map((record) => record.stemType),
        )
        for (const key of parts) {
          if (storedTypes.has(key)) continue
          blobStore.add({
            id: crypto.randomUUID(),
            sessionId: forSession,
            stemType: key,
            derivedFrom: 'instrumental',
            producedBy: 'e2e-full-band',
            mimeType: 'audio/wav',
            data: audioData,
            size: audioData.byteLength,
            fileName: `${key}.wav`,
            createdAt: now,
            updatedAt: now,
          })
        }
      })
      await new Promise<void>((resolve, reject) => {
        transaction.oncomplete = () => resolve()
        transaction.onerror = () => reject(transaction.error)
        transaction.onabort = () => reject(transaction.error)
      })

      const pitchNotes = [
        { midi: 60, noteName: 'C4', startSec: 0, endSec: 0.4 },
        { midi: 64, noteName: 'E4', startSec: 0.5, endSec: 0.9 },
      ]
      const pitchHistory = pitchNotes.flatMap((note) => [
        {
          time: note.startSec,
          noteName: note.noteName,
          frequency: 440 * Math.pow(2, (note.midi - 69) / 12),
          octave: 4,
        },
        {
          time: note.endSec,
          noteName: note.noteName,
          frequency: 440 * Math.pow(2, (note.midi - 69) / 12),
          octave: 4,
        },
      ])
      const pitchTransaction = db.transaction(
        ['offlinePitchAnalysis', 'uvrSessionLyrics'],
        'readwrite',
      )
      pitchTransaction.objectStore('offlinePitchAnalysis').put({
        id: 'e2e-stem-mix-controls-pitch',
        fileHash: `session:${sessionId}`,
        analysisResultsJson: JSON.stringify(pitchNotes),
        lrcLinesJson: JSON.stringify(pitchHistory),
        segmentedNotesJson: JSON.stringify(pitchNotes),
        createdAt: now,
        updatedAt: now,
      })
      pitchTransaction.objectStore('uvrSessionLyrics').put({
        id: 'e2e-stem-mix-controls-lyrics',
        sessionId,
        text: '[00:00.00]Theme contract line',
        format: 'lrc',
        filename: 'theme-contract.lrc',
        createdAt: now,
        updatedAt: now,
      })
      await new Promise<void>((resolve, reject) => {
        pitchTransaction.oncomplete = () => resolve()
        pitchTransaction.onerror = () => reject(pitchTransaction.error)
        pitchTransaction.onabort = () => reject(pitchTransaction.error)
      })
      db.close()
      localStorage.setItem('pitchperfect_mixer_strip_view', 'compact')
    },
    {
      audioUrl: toneDataUrl,
      extraStems: EXTRA_STEMS,
      nextSessionId: NEXT_SESSION_ID,
      sessionId: SESSION_ID,
    },
  )

  await page.goto(`/#/karaoke/session/${SESSION_ID}/mixer`)
  await dismissOverlays(page)
  await expect(page.locator('.stem-mixer')).toBeVisible({ timeout: 15_000 })
  await expect(page.getByRole('slider', { name: 'Vocal volume' })).toBeVisible({
    timeout: 15_000,
  })
})

test('preserves solo isolation and mute through a real fader drag @smoke', async ({
  page,
}) => {
  const vocal = page.getByRole('group', { name: 'Vocal stem controls' })
  const instrumental = page.getByRole('group', {
    name: 'Instrumental stem controls',
  })
  const vocalMute = page.getByRole('button', { name: 'Mute Vocal' })
  const vocalSolo = page.getByRole('button', { name: 'Solo Vocal' })
  const instrumentalSolo = page.getByRole('button', {
    name: 'Solo Instrumental',
  })

  await vocalMute.click()
  await instrumentalSolo.click()
  await expect(vocalMute).toHaveAttribute('aria-pressed', 'true')
  await expect(vocal).toHaveAttribute('data-audible', 'false')
  await expect(instrumental).toHaveAttribute('data-audible', 'true')

  const slider = page.getByRole('slider', { name: 'Vocal volume' })
  const box = await slider.boundingBox()
  if (box === null) throw new Error('Vocal fader has no bounding box')
  const y = box.y + box.height / 2

  await page.mouse.move(box.x + box.width * 0.8, y)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.35, y, { steps: 8 })
  await page.mouse.up()

  const finalValue = Number(await slider.inputValue())
  expect(finalValue).toBeGreaterThanOrEqual(20)
  expect(finalValue).toBeLessThanOrEqual(55)
  await expect(vocal.locator('.sm-stem-vol-pct')).toHaveText(`${finalValue}%`)
  await expect(vocalMute).toHaveAttribute('aria-pressed', 'true')
  await expect(vocal).toHaveAttribute('data-audible', 'false')

  // Mute wins even when the same stem is soloed.
  await vocalSolo.click()
  await expect(vocal).toHaveAttribute('data-audible', 'false')

  // With both stems soloed and unmuted, releasing only Vocal must leave the
  // Instrumental solo isolated rather than restoring every unmuted stem.
  await vocalMute.click()
  await expect(vocal).toHaveAttribute('data-audible', 'true')
  await vocalSolo.click()
  await expect(vocal).toHaveAttribute('data-audible', 'false')
  await expect(instrumental).toHaveAttribute('data-audible', 'true')
})

test('switches songs directly from the Songs drawer @smoke', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Songs' }).click()
  const drawer = page.locator('aside[aria-label="Songs and playlists"]')
  await expect(drawer).toBeVisible()
  await expect(page.getByRole('tab', { name: /Songs/ })).toHaveAttribute(
    'aria-selected',
    'true',
  )

  const currentRole = page.getByRole('combobox', {
    name: 'Choose what you perform in Stem control regression',
  })
  await expect(currentRole).toBeEnabled()
  await drawer.evaluate((element) => {
    element.setAttribute('data-mount-probe', 'hydrated')
  })

  await page.getByRole('button', { name: 'Close songs' }).click()
  await expect(drawer).toBeHidden()
  await page.getByRole('button', { name: 'Songs' }).click()
  await expect(drawer).toHaveAttribute('data-mount-probe', 'hydrated')
  await expect(currentRole).toBeEnabled()

  // Scoped to the drawer on purpose: the sidebar's Song library rail lists
  // the same songs, so a page-wide lookup by title now matches two real
  // controls. This test is about the drawer's own list.
  await drawer.getByRole('button', { name: /Drawer navigation target/ }).click()

  // The title is the song's own name, without the old "(session)" tag.
  await expect(
    page.getByRole('heading', {
      name: 'Drawer navigation target',
      exact: true,
    }),
  ).toBeVisible()
})

// Hoisted to module scope so the stage-ownership test can measure the same
// way. A translucent panel is only as readable as what composites behind it.
const readMetrics = (target: import('@playwright/test').Locator) =>
  target.evaluate((element) => {
    // Colours reach us in whatever form the engine prefers to serialise --
    // `color(srgb 0.1 0.13 0.16 / 0.57)` for a color-mix() result, plain
    // `rgb()` for a hex. A canvas context normalises every one of them, so
    // this cannot silently read a fractional channel as if it were 0-255.
    const canvas = document.createElement('canvas').getContext('2d')
    if (canvas === null) throw new Error('No 2D context for colour parsing')
    const parse = (value: string): [number, number, number, number] => {
      canvas.fillStyle = '#000000'
      canvas.fillStyle = value
      const resolved = canvas.fillStyle as string
      if (resolved.startsWith('#')) {
        return [
          Number.parseInt(resolved.slice(1, 3), 16),
          Number.parseInt(resolved.slice(3, 5), 16),
          Number.parseInt(resolved.slice(5, 7), 16),
          1,
        ]
      }
      const channels = resolved.match(/[\d.]+/g)?.map(Number)
      if (channels === undefined || channels.length < 3) {
        throw new Error(`Expected a colour, received ${value}`)
      }
      return [channels[0], channels[1], channels[2], channels[3] ?? 1]
    }
    // A translucent panel is only as readable as what ends up behind it, so
    // flatten the ancestor chain instead of measuring the panel's own colour
    // as though it were opaque.
    const composite = (node: Element): [number, number, number, number] => {
      const layers: [number, number, number, number][] = []
      for (
        let cursor: Element | null = node;
        cursor !== null;
        cursor = cursor.parentElement
      ) {
        layers.push(parse(getComputedStyle(cursor).backgroundColor))
      }
      let result: [number, number, number, number] = [255, 255, 255, 1]
      for (let index = layers.length - 1; index >= 0; index -= 1) {
        const layer = layers[index]
        result = [
          Math.round(layer[0] * layer[3] + result[0] * (1 - layer[3])),
          Math.round(layer[1] * layer[3] + result[1] * (1 - layer[3])),
          Math.round(layer[2] * layer[3] + result[2] * (1 - layer[3])),
          1,
        ]
      }
      return result
    }
    const luminance = (colour: [number, number, number, number]) => {
      const channels = colour.slice(0, 3).map((channel) => {
        const value = channel / 255
        return value <= 0.04045
          ? value / 12.92
          : Math.pow((value + 0.055) / 1.055, 2.4)
      })
      return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
    }
    const style = getComputedStyle(element)
    const behind = composite(element)
    const foreground = luminance(parse(style.color))
    const background = luminance(behind)

    return {
      background: style.backgroundColor,
      compositedBackground: `rgb(${behind.slice(0, 3).join(', ')})`,
      color: style.color,
      colorScheme: style.getPropertyValue('color-scheme'),
      contrast:
        (Math.max(foreground, background) + 0.05) /
        (Math.min(foreground, background) + 0.05),
    }
  })

test('keeps the play-along role picker readable in dark and light themes @smoke', async ({
  page,
}) => {
  const assertReadablePalette = async (
    role: import('@playwright/test').Locator,
    expectedScheme: 'dark' | 'light',
  ): Promise<void> => {
    await expect(role).toBeVisible()
    await expect(role).toHaveCSS('color-scheme', expectedScheme)
    const enabledOption = role.locator('option:not(:disabled)').first()
    await expect(enabledOption).toBeEnabled()

    for (const target of [role, enabledOption]) {
      // The surface eases between theme colors for 150ms. Poll until each
      // rendered pair is readable instead of sleeping for a fixed frame.
      await expect
        .poll(async () => (await readMetrics(target)).contrast)
        .toBeGreaterThanOrEqual(4.5)
      const metrics = await readMetrics(target)

      expect(metrics.background).not.toBe('rgba(0, 0, 0, 0)')
      expect(metrics.contrast, JSON.stringify(metrics)).toBeGreaterThanOrEqual(
        4.5,
      )
    }
  }

  // The app theme and the rendered scheme are separate answers: a picker
  // inside the mixer stays on the stage's dark skin whatever the app does,
  // while one outside it follows the app. Both must stay readable.
  const assertReadableTheme = async (
    role: import('@playwright/test').Locator,
    theme: 'dark' | 'light',
    expectedScheme: 'dark' | 'light' = theme,
  ): Promise<void> => {
    await page.evaluate((nextTheme) => {
      const store = window.__pp?.appStore as unknown as MixerE2EStore
      store.setTheme(nextTheme)
    }, theme)
    await assertReadablePalette(role, expectedScheme)
  }

  await page.getByRole('button', { name: 'Songs' }).click()
  const drawerRole = page.getByRole('combobox', {
    name: 'Choose what you perform in Stem control regression',
  })
  await expect(drawerRole).toBeEnabled()
  await assertReadableTheme(drawerRole, 'dark')
  await assertReadableTheme(drawerRole, 'light', 'dark')
  await page.getByRole('button', { name: 'Focus mode', exact: true }).click()
  await expect(page.locator('.stem-mixer')).toHaveClass(/stem-mixer--focus/)
  await expect(drawerRole).toHaveCSS('background-color', 'rgb(28, 33, 40)')
  await assertReadablePalette(drawerRole, 'dark')

  await page.goto(`/#/karaoke/session/${SESSION_ID}`)
  await dismissOverlays(page)
  const sessionRole = page.getByRole('combobox', {
    name: 'Choose what you perform in this song',
  })
  await expect(sessionRole).toBeEnabled({ timeout: 15_000 })
  await assertReadableTheme(sessionRole, 'dark')
  await assertReadableTheme(sessionRole, 'light')
})

test('owns a dark stage skin in every app theme and fades its chrome to glass @smoke', async ({
  page,
}) => {
  const mixer = page.locator('.stem-mixer')
  const header = mixer.locator('.sm-header')
  const title = header.getByRole('heading')
  const panel = mixer.locator('.sm-workspace-panel').first()
  const canvas = mixer.locator('.sm-canvas').first()

  const readStudioPalette = () =>
    mixer.evaluate((element) => {
      const mixerStyle = getComputedStyle(element)
      const rootStyle = getComputedStyle(document.documentElement)
      const headerElement = element.querySelector<HTMLElement>('.sm-header')
      const titleElement = element.querySelector<HTMLElement>('.sm-header h2')
      const panelElement = element.querySelector<HTMLElement>(
        '.sm-workspace-panel',
      )
      const canvasElement = element.querySelector<HTMLElement>('.sm-canvas')
      if (
        headerElement === null ||
        titleElement === null ||
        panelElement === null ||
        canvasElement === null
      ) {
        throw new Error('Representative Stem Mixer chrome is missing')
      }

      // Probe inside the header rather than on the stage root. The root holds
      // the un-faded source palette; `.stem-mixer > *` is where it turns into
      // glass, so only a descendant sees what the chrome actually paints.
      const resolveColor = (token: string): string => {
        const probe = document.createElement('span')
        probe.style.color = `var(${token})`
        headerElement.append(probe)
        const color = getComputedStyle(probe).color
        probe.remove()
        return color
      }

      return {
        canvasBackground: getComputedStyle(canvasElement).backgroundColor,
        colorScheme: mixerStyle.colorScheme,
        headerBackground: getComputedStyle(headerElement).backgroundColor,
        panelBackground: getComputedStyle(panelElement).backgroundColor,
        resolvedPrimary: resolveColor('--bg-primary'),
        resolvedText: resolveColor('--text-primary'),
        rootPrimary: rootStyle.getPropertyValue('--bg-primary').trim(),
        stagePrimary: mixerStyle.getPropertyValue('--bg-primary').trim(),
        stageText: mixerStyle.getPropertyValue('--text-primary').trim(),
        titleColor: getComputedStyle(titleElement).color,
      }
    })

  for (const theme of ['dark', 'light'] as const) {
    await setAppTheme(page, theme)

    await expect(header).toBeVisible()
    await expect(title).toBeVisible()
    await expect(panel).toBeVisible()
    await expect(canvas).toBeVisible()
    // The mixer always sits on a photographic backdrop, so it owns a dark
    // palette in every app theme instead of inheriting one. A light palette
    // faded over that photo composites to mid grey and drops its own ink to
    // under 3:1.
    await expect(mixer).toHaveClass(/mp-dark-stage/)
    await expect(mixer).toHaveCSS('color-scheme', 'dark')

    const palette = await readStudioPalette()
    expect(palette.stagePrimary).toBe('#0d1117')
    expect(palette.stageText).toBe('#e6edf3')
    expect(palette.colorScheme).toBe('dark')
    // The panels paint the faded value, never the opaque source it came
    // from -- this is the stage-transparency slider actually reaching the
    // panels rather than only the backdrop behind them. The header is a row
    // of controls on the stage itself and draws no band of its own.
    expect(palette.headerBackground).toBe('rgba(0, 0, 0, 0)')
    expect(palette.panelBackground).toBe(palette.resolvedPrimary)
    expect(palette.panelBackground).not.toBe('rgb(13, 17, 23)')
    expect(palette.titleColor).toBe(palette.resolvedText)
    // The canvas draws light-on-dark ink, so it keeps the same dark plate in
    // every theme -- a step more opaque than the panels, still glass.
    expect(palette.canvasBackground).toMatch(/^rgba?\(13, 17, 23(, [\d.]+)?\)$/)
    // Whatever that glass composites to, the header ink has to survive it.
    const titleMetrics = await readMetrics(title)
    expect(
      titleMetrics.contrast,
      JSON.stringify(titleMetrics),
    ).toBeGreaterThanOrEqual(4.5)
  }

  await setAppTheme(page, 'light')
  // Ownership only means something while the app disagrees.
  expect((await readStudioPalette()).rootPrimary).toBe('#f3f4f6')

  const versionTrigger = mixer.locator('.sm-lyrics-version-btn').first()
  await expect(versionTrigger).toBeVisible()
  const readCallerPrimary = () =>
    versionTrigger.evaluate((element) =>
      getComputedStyle(element).getPropertyValue('--bg-primary').trim(),
    )

  await versionTrigger.click()
  // A portal leaves the stage's subtree, so it has to carry the stage skin
  // out with it -- a light app theme must not leak into a menu opened here.
  await expectPortalledMenuSkin(
    page.locator('.sm-lyrics-version-menu'),
    'dark',
    await readCallerPrimary(),
  )
  await page
    .locator('.sm-lyrics-version-backdrop')
    .click({ position: { x: 2, y: 2 } })

  await page.getByRole('button', { name: 'Focus mode', exact: true }).click()
  await expect(mixer).toHaveClass(/stem-mixer--focus/)
  await expect(mixer).toHaveClass(/mp-dark-stage/)
  await expect(mixer).toHaveCSS('color-scheme', 'dark')

  const focusPalette = await mixer.evaluate((element) => {
    const style = getComputedStyle(element)
    return {
      background: style.getPropertyValue('--bg-primary').trim(),
      foreground: style.getPropertyValue('--text-primary').trim(),
      onAccent: style.getPropertyValue('--on-accent').trim(),
      rootScheme: getComputedStyle(document.documentElement).colorScheme,
    }
  })
  expect(focusPalette).toEqual({
    background: '#0d1117',
    foreground: '#e6edf3',
    onAccent: '#0d1117',
    rootScheme: 'light',
  })

  await versionTrigger.click()
  await expectPortalledMenuSkin(
    page.locator('.sm-lyrics-version-menu'),
    'dark',
    await readCallerPrimary(),
  )
})

test('activates Pitch Studio from light with complete dark ownership @smoke', async ({
  page,
}) => {
  await setAppTheme(page, 'light')

  const mixer = page.locator('.stem-mixer')
  const sourceBadge = mixer.locator('.sm-lyrics-source-upload').first()
  await expect(sourceBadge).toBeVisible({ timeout: 15_000 })

  const badgePalette = await sourceBadge.evaluate((element) => {
    const style = getComputedStyle(element)
    return { background: style.backgroundColor, color: style.color }
  })
  expect(
    renderedContrast(badgePalette.color, badgePalette.background),
  ).toBeGreaterThanOrEqual(4.5)

  await page.getByRole('button', { name: 'Pitch', exact: true }).click()
  const editNotes = page.getByRole('button', { name: 'Edit notes' })
  await expect(editNotes).toBeEnabled({ timeout: 15_000 })
  await editNotes.click()

  await expect(mixer).toHaveClass(/stem-mixer--pitch-studio/)
  await expect(mixer).toHaveClass(/mp-dark-stage/)
  await expect(mixer).toHaveCSS('color-scheme', 'dark')
  await expect(page.getByText('Pitch Studio', { exact: true })).toBeVisible()

  // The studio lifts the chart out of its column, over the page. A container
  // contains layout too in Safari before 18.4, so one above the chart would
  // hold it in there; each gets that here, as those browsers have it.
  const chart = await page
    .locator('[data-fixed-panel="pitch"]')
    .evaluate((panel) => {
      for (let up = panel.parentElement; up !== null; up = up.parentElement)
        if (getComputedStyle(up).containerType !== 'normal')
          up.style.contain = 'layout'
      const { left, top, right, bottom } = panel.getBoundingClientRect()
      return {
        left,
        top,
        right: innerWidth - right,
        under: innerHeight - bottom,
      }
    })
  expect(chart).toEqual({ left: 16, top: 88, right: 290, under: 108 })

  const palette = await mixer.evaluate((element) => {
    const style = getComputedStyle(element)
    return {
      background: style.getPropertyValue('--bg-primary').trim(),
      foreground: style.getPropertyValue('--text-primary').trim(),
      rootPrimary: getComputedStyle(document.documentElement)
        .getPropertyValue('--bg-primary')
        .trim(),
      rootScheme: getComputedStyle(document.documentElement).colorScheme,
    }
  })
  expect(palette).toEqual({
    background: '#0d1117',
    foreground: '#e6edf3',
    rootPrimary: '#f3f4f6',
    rootScheme: 'light',
  })
})

/** Where the timeline's playhead is, as a share of the song (0 to 1). */
function playheadShare(page: Page): Promise<number> {
  return page
    .getByRole('slider', { name: 'Song position' })
    .evaluate((element) => {
      const input = element as HTMLInputElement
      const max = Number(input.max)
      return max > 0 ? Number(input.value) / max : 0
    })
}

test('recovers the mixer mic button after a cross-tab handoff @smoke', async ({
  page,
}) => {
  // One name in every state; aria-pressed and data-state say which.
  const micButton = (target: import('@playwright/test').Page) =>
    target.getByRole('button', { name: 'Microphone', exact: true })
  const secondPage = await page.context().newPage()
  await secondPage.addInitScript(() => {
    ;(window as unknown as Record<string, unknown>).E2E_TEST_MODE = true
  })
  await secondPage.addInitScript(SYNTHETIC_MIC_INIT)
  await secondPage.goto(`/#/karaoke/session/${SESSION_ID}/mixer`)
  await dismissOverlays(secondPage)
  await expect(secondPage.locator('.stem-mixer')).toBeVisible({
    timeout: 15_000,
  })

  // Prepare both tabs before opening the mic. Creating/loading the second tab
  // after capture starts can legitimately trigger the app's 20-second hidden
  // tab release policy before the handoff assertion is reached.
  await page.bringToFront()
  const firstMic = micButton(page)
  await firstMic.click()
  await expect(firstMic).toHaveAttribute('aria-pressed', 'true', {
    timeout: 15_000,
  })

  await secondPage.bringToFront()
  const secondMic = micButton(secondPage)
  await secondMic.click()
  const handoff = secondPage.getByRole('alertdialog', {
    name: 'Your mic is open in another tab',
  })
  await expect(handoff).toBeVisible()
  await handoff.getByRole('button', { name: 'Use it here' }).click()

  await expect(secondMic).toBeEnabled()
  await expect(secondMic).not.toHaveAttribute('data-state', 'error')
  await secondMic.click()
  await expect(secondMic).toHaveAttribute('aria-pressed', 'true')

  // The tab that yielded must visibly become neutral/off. A handoff is
  // intentional, so presenting it as a red recording/error state is false.
  await expect(firstMic).toBeEnabled()
  await expect(firstMic).toHaveAccessibleName('Microphone')
  await expect(firstMic).toHaveAttribute('aria-pressed', 'false')
  await expect(firstMic).toHaveAttribute('data-state', 'off')
  await secondPage.close()
})

test('maps a zoomed waveform context menu without seeking @smoke', async ({
  page,
}) => {
  const overview = page.locator('[data-canvas-id="overview"]').first()
  const overviewBox = await overview.boundingBox()
  if (overviewBox === null) throw new Error('Overview has no bounding box')

  const preferredRail =
    overviewBox.width >= 320
      ? 112
      : overviewBox.width >= 180
        ? 88
        : Math.max(36, overviewBox.width * 0.42)
  const railWidth = Math.round(
    Math.min(preferredRail, Math.max(0, overviewBox.width - 47)),
  )
  const waveformWidth = overviewBox.width - railWidth - 5
  const targetX = overviewBox.x + railWidth + 1 + waveformWidth * 0.02
  const targetY = overviewBox.y + Math.min(24, overviewBox.height / 2)

  // Zoom around the target first. The menu must use the same window and label
  // rail mapping as the waveform itself, not the canvas's full CSS box.
  await page.mouse.move(targetX, targetY)
  await page.mouse.wheel(0, -100)

  const playhead = () => playheadShare(page)
  const before = await playhead()

  await page.mouse.click(targetX, targetY, { button: 'right' })
  const menu = page.getByTestId('loop-point-menu')
  await expect(menu).toBeVisible()
  await expect(menu).toContainText('Loop point at 0:00')
  await expect.poll(playhead).toBeCloseTo(before, 2)

  await menu.getByRole('menuitem', { name: 'Set loop start here' }).click()
  await expect(menu).toBeHidden()
  await expect(
    page.getByRole('button', { name: 'Set loop start (A)' }),
  ).toHaveAttribute('data-set', 'true')

  await page.mouse.click(targetX, targetY, { button: 'right' })
  await expect(menu.getByRole('menuitem', { name: 'Clear loop' })).toBeVisible()
  // The one closing rule: Escape takes the menu and nothing under it.
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
})

test('launches a full-band guitar role without doubling the backing @smoke', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Songs' }).click()
  const role = page.getByRole('combobox', {
    name: 'Choose what you perform in Stem control regression',
  })
  await expect(role).toBeEnabled()
  await expect(role.locator('option[value="guitar"]')).toHaveText(
    'I play guitar',
  )

  await page.evaluate(() => {
    const testWindow = window as unknown as Record<string, unknown>
    let releaseGate: (() => void) | undefined
    testWindow.E2E_MIXER_PREPARATION_GATE = new Promise<void>((resolve) => {
      releaseGate = resolve
    })
    testWindow.E2E_RELEASE_MIXER_PREPARATION = () => releaseGate?.()
  })

  await role.selectOption('guitar')
  const preparation = page.getByRole('dialog', {
    name: /Preparing Stem control regression/,
  })
  await expect(preparation).toBeVisible()
  await expect(preparation.getByRole('progressbar')).toHaveAttribute(
    'aria-valuemax',
    '6',
  )

  // Cancelling leaves the current two-stem mixer untouched, even after the
  // held storage request is released. The same role can then be requested
  // again normally.
  await preparation.getByRole('button', { name: 'Cancel' }).click()
  await expect(preparation).toBeHidden()

  await page.evaluate(() => {
    const testWindow = window as unknown as Record<string, unknown>
    const release = testWindow.E2E_RELEASE_MIXER_PREPARATION
    if (typeof release === 'function') release()
    delete testWindow.E2E_MIXER_PREPARATION_GATE
    delete testWindow.E2E_RELEASE_MIXER_PREPARATION
  })
  await expect(
    page.getByRole('group', { name: 'Guitar stem controls' }),
  ).toHaveCount(0)

  await page.getByRole('button', { name: 'Songs' }).click()
  await expect(role).toBeEnabled()
  await role.selectOption('guitar')

  const guitar = page.getByRole('group', { name: 'Guitar stem controls' })
  await expect(guitar).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Mute Guitar' }),
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(guitar).toHaveAttribute('data-audible', 'false')
  await expect(
    page.getByRole('group', { name: 'Instrumental stem controls' }),
  ).toHaveCount(0)
  await expect(
    page.getByRole('group', { name: 'Drums stem controls' }),
  ).toHaveAttribute('data-audible', 'true')
})

test('keeps seven-stem compact and expanded decks readable while scrolling @smoke', async ({
  page,
}) => {
  for (const part of EXTRA_STEMS) {
    await page.getByRole('button', { name: `+ ${part.label}` }).click()
    await expect(
      page.getByRole('group', { name: `${part.label} stem controls` }),
    ).toBeVisible()
  }

  const strips = page.locator('.sm-strips')
  const body = strips.locator('.sm-strips-body')
  await expect(strips).toHaveAttribute('data-stem-count', '7')

  await page.setViewportSize({ width: 1440, height: 520 })
  const compactMetrics = await body.evaluate((element) => {
    const cards = [...element.querySelectorAll<HTMLElement>('.sm-stem-strip')]
    return {
      clientHeight: element.clientHeight,
      scrollHeight: element.scrollHeight,
      minCardHeight: Math.min(...cards.map((card) => card.offsetHeight)),
    }
  })
  expect(compactMetrics.scrollHeight).toBeGreaterThan(
    compactMetrics.clientHeight,
  )
  expect(compactMetrics.minCardHeight).toBeGreaterThanOrEqual(48)

  const vocalCard = page.getByRole('group', {
    name: 'Vocal stem controls',
  })
  const vocalSlider = page.getByRole('slider', { name: 'Vocal volume' })
  const compactSliderBox = await vocalSlider.boundingBox()
  if (compactSliderBox === null) {
    throw new Error('Compact Vocal fader has no bounding box')
  }
  await page.mouse.move(
    compactSliderBox.x + compactSliderBox.width * 0.8,
    compactSliderBox.y + compactSliderBox.height / 2,
  )
  await page.mouse.down()
  await page.mouse.move(
    compactSliderBox.x + compactSliderBox.width - 1,
    compactSliderBox.y + compactSliderBox.height / 2,
    { steps: 5 },
  )
  await page.mouse.up()
  await expect(vocalSlider).toHaveValue('100')

  const [vocalCardBox, maxSliderBox] = await Promise.all([
    vocalCard.boundingBox(),
    vocalSlider.boundingBox(),
  ])
  if (vocalCardBox === null || maxSliderBox === null) {
    throw new Error('Compact Vocal fader geometry is unavailable')
  }
  expect(
    vocalCardBox.x + vocalCardBox.width - (maxSliderBox.x + maxSliderBox.width),
  ).toBeGreaterThanOrEqual(7)

  await page
    .getByRole('button', { name: 'Switch to expanded stem controls' })
    .click()
  await expect(strips).toHaveClass(/sm-strips-expanded/)
  const expandedMetrics = await body.evaluate((element) => {
    const cards = [...element.querySelectorAll<HTMLElement>('.sm-stem-strip')]
    return {
      clientHeight: element.clientHeight,
      scrollHeight: element.scrollHeight,
      minCardHeight: Math.min(...cards.map((card) => card.offsetHeight)),
    }
  })
  expect(expandedMetrics.scrollHeight).toBeGreaterThan(
    expandedMetrics.clientHeight,
  )
  expect(expandedMetrics.minCardHeight).toBeGreaterThanOrEqual(190)

  // The overview now reserves a left label rail. Real pointer seeks must map
  // the remaining waveform width—not the whole canvas—or the playhead drifts.
  await page
    .getByRole('button', { name: 'Switch to compact stem controls' })
    .click()
  await page.setViewportSize({ width: 1440, height: 900 })
  const overview = page.locator('[data-canvas-id="overview"]').first()
  const overviewBox = await overview.boundingBox()
  if (overviewBox === null) throw new Error('Overview has no bounding box')
  const preferredRail =
    overviewBox.width >= 320
      ? 112
      : overviewBox.width >= 180
        ? 88
        : Math.max(36, overviewBox.width * 0.42)
  const railWidth = Math.round(
    Math.min(preferredRail, Math.max(0, overviewBox.width - 47)),
  )
  const waveformWidth = overviewBox.width - railWidth - 5

  await page.mouse.click(overviewBox.x + 8, overviewBox.y + 24)
  await expect.poll(() => playheadShare(page)).toBeLessThan(0.01)

  await page.mouse.click(
    overviewBox.x + railWidth + 1 + waveformWidth * 0.015,
    overviewBox.y + 24,
  )
  await expect
    .poll(() => playheadShare(page))
    // The one-second fixture sits inside the mixer's default thirty-second
    // window, so 1.5% of the visible waveform lands at 0.45 seconds. Mapping
    // against the whole canvas would include the rail and clamp to the end.
    .toBeCloseTo(0.45, 1)
})

// ============================================================
// The music level is reachable on the phone, and it sticks
// ============================================================
//
// Reported: the backing track drops the moment the mic goes live and there is
// no way to bring it back. The app does no ducking of its own — the master was
// simply pinned at 0.7 with no control anywhere in the UI, so there was
// nothing to reach for. It is a stored, boostable level now.
//
// It shipped in this mixer's header, and the second report was that the one
// surface that needs it cannot see it: under `isNarrow()` StemMixer renders
// KaraokeMobileStage INSTEAD of the mixer, so on a phone the header is not on
// the page at all. The control lives on the zen transport now, beside the mic
// that makes it necessary, and the header no longer carries one.
//
// The clipper maths is pinned in
// `src/features/stem-mixer/master-headroom.test.ts` and the wiring in
// `src/tests/mixer-music-level.test.ts`. This is the half that needs a real
// browser: the presentation swap on resize, a real pointer on a capsule that
// resizes under the finger, and that the value survives a whole reload rather
// than only a re-render.

/** Press the capsule and slide `by` pixels up (negative slides down). */
async function dragLevel(
  page: import('@playwright/test').Page,
  by: number,
): Promise<void> {
  const box = await page.getByTestId('mobile-music-level').boundingBox()
  if (box === null) throw new Error('Music level pill has no bounding box')
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  // In steps, because the capsule grows under the pointer as it opens: the
  // gesture has to keep reading its own start point, not the live geometry.
  for (let step = 1; step <= 6; step += 1) {
    await page.mouse.move(x, y - (by * step) / 6)
  }
  await page.mouse.up()
}

test('keeps a reachable music level that survives a reload @smoke', async ({
  page,
}) => {
  // The mixer is on screen from the shared setup. Narrowing swaps the
  // presentation without a reload — the audio engine lives in setup, not in
  // either JSX tree — which is the behaviour the zen stage was built on.
  await expect(page.locator('.stem-mixer')).toBeVisible()
  await expect(page.getByTestId('mixer-music-level')).toHaveCount(0)

  await page.setViewportSize({ width: 390, height: 844 })

  const level = page.getByTestId('mobile-music-level')
  await expect(level).toBeVisible()

  // It is the same capsule as the guide-vocal pill, so it answers to the same
  // things: a value for assistive tech, and a track that opens on touch.
  await expect(level).toHaveAttribute('role', 'slider')
  await expect(level).toHaveAttribute('aria-valuetext', '100 percent')
  await expect(level).not.toContainText('%')

  const closed = await level.boundingBox()
  if (closed === null) throw new Error('Music level pill has no bounding box')

  // A real pointer, because that is the gesture: press, slide, lift. 24px of
  // the 120px travel is a fifth of the range, and the readout appears over
  // the fill while the finger is down.
  await dragLevel(page, 24)
  await expect(level).toContainText('150%')
  await expect(level).toHaveAttribute('aria-valuetext', '150 percent')

  const open = await level.boundingBox()
  if (open === null) throw new Error('Music level pill has no bounding box')
  // Upright, and that is not decoration: a horizontal one had to be as wide
  // as the bar, which is what made the first cut a row inside the bar.
  expect(open.height).toBeGreaterThan(open.width * 2)
  expect(open.height).toBeGreaterThan(closed.height)

  // The keyboard reaches it too, and the store's own step is what one press
  // moves — 5% of the level the app has always played at.
  await level.focus()
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('ArrowUp')
  await expect(level).toContainText('160%')

  await expect
    .poll(() =>
      page.evaluate(() =>
        localStorage.getItem('pitchperfect_mixer_music_level'),
      ),
    )
    // 160% of the shipped 0.7, and no float tail: the store writes what it is
    // given straight to localStorage, and 1.12 in doubles is 1.1200000000000001.
    .toBe('1.12')

  await page.reload()
  await dismissOverlays(page)

  // The track is a gesture, not a state — it comes back closed, on the stored
  // level rather than the default.
  const reloaded = page.getByTestId('mobile-music-level')
  await expect(reloaded).not.toContainText('%')
  await expect(reloaded).toHaveAttribute('aria-valuetext', '160 percent')

  // And a tap on the capsule puts it back to the level the app ships at, so
  // there is a way home that does not need the value on screen.
  await dragLevel(page, 0)
  await expect(reloaded).toHaveAttribute('aria-valuetext', '100 percent')
})

// ============================================================
// The zen stage lines up
// ============================================================
//
// The music level's place is the one drawn for controls that lie over the
// words (Dec 2026): upright it stands over the song's line at the left, above
// your microphone, and on a wide screen in Play's row, right of it, beside the
// singer's. Before that it stood next to the microphone. It once hung 22px too
// high, because its slot held nothing but an absolutely-placed capsule. And
// on a wide screen the header's buttons sat mid-column, because desktop zen
// stops the title from growing and nothing else pushed them right.
//
// None of it is visible to jsdom: no layout, no computed geometry. This is
// the test that can actually see it.

const ZEN_LAYOUTS = [
  { width: 390, height: 844, label: 'phone', zenToggle: false },
  { width: 768, height: 1024, label: 'tablet', zenToggle: false },
  { width: 1024, height: 768, label: 'desktop zen', zenToggle: true },
] as const

test('gives the level its place, and lines the header up with its column @smoke', async ({
  page,
}) => {
  for (const layout of ZEN_LAYOUTS) {
    await page.setViewportSize({ width: layout.width, height: layout.height })
    if (layout.zenToggle) {
      const zen = page.getByRole('button', { name: 'Zen' })
      // An auto-retrying wait, not the `count() > 0 && isVisible()` snapshot
      // this replaces. Both of those answer for the instant they are asked,
      // and they are asked immediately after the viewport change above
      // remounts this bar — so for a frame or two the button is legitimately
      // absent and the click was silently skipped. The stage then stayed out
      // of zen, where the level this test measures does not exist at all,
      // and the next line failed with "element(s) not found".
      await expect(zen).toBeVisible({ timeout: 15_000 })
      await zen.click()
    }
    await expect(page.getByTestId('mobile-music-level')).toBeVisible({
      timeout: 15_000,
    })

    const readGeometry = async () =>
      page.evaluate(() => {
        const rect = (selector: string): DOMRect | null =>
          document.querySelector(selector)?.getBoundingClientRect() ?? null
        const mic = rect('[data-tour="karaoke.mic"]')
        const play = rect('[aria-label="Play"], [aria-label="Pause"]')
        const level = rect('[data-testid="mobile-music-level"]')
        const bar = rect('[class*="bottomBar"]')
        const line = rect('[aria-label="Playback position"]')
        const singer = rect('[class*="singPill"]')
        const actionsElement = document.querySelector(
          '[class*="headerActions"]',
        )
        const actions = actionsElement?.getBoundingClientRect() ?? null
        const header =
          actionsElement?.parentElement?.getBoundingClientRect() ?? null
        const headerPadding =
          actionsElement?.parentElement === undefined ||
          actionsElement?.parentElement === null
            ? 0
            : Number.parseFloat(
                getComputedStyle(actionsElement.parentElement).paddingRight,
              )
        return {
          playCentreY: play === null ? -1 : play.y + play.height / 2,
          levelCentreY: level === null ? -1 : level.y + level.height / 2,
          micLeft: mic?.x ?? -1,
          levelLeft: level?.x ?? -1,
          levelRight: level?.right ?? -1,
          levelBottom: level?.bottom ?? -1,
          lineCentreY: line === null ? -1 : line.y + line.height / 2,
          singerLeft: singer?.x ?? -1,
          playRight: play?.right ?? -1,
          playCentreX: play === null ? -1 : play.x + play.width / 2,
          barCentreX: bar === null ? -1 : bar.x + bar.width / 2,
          actionsRight: actions?.right ?? -1,
          headerContentRight:
            header === null ? -1 : header.right - headerPadding,
        }
      })

    // The zen stage eases its bottom bar into place, so a read taken after
    // the toggle can land mid-transition -- where the pair has not spread yet
    // and the gap between the mic and the level reads 0.
    //
    // Waiting for the transitions themselves, not only for two reads to
    // agree: `toBeVisible` resolves as the bar starts easing, and the two
    // sample reads that follow can both land before the first animated frame
    // has painted. They agree — on the pre-transition geometry — and the
    // "settled" layout measured from them is the one the eased bar is about
    // to leave. That is the whole flake; the sample loop below stays as the
    // backstop for anything that moves without an animation.
    await page
      .locator('[class*="bottomBar"]')
      .evaluate(async (element) => {
        const easing = element.getAnimations({ subtree: true }).filter(
          (animation) =>
            // A looping animation — a pulse, a spinner — never reaches
            // `finished`, so awaiting one hangs until the test's own timeout.
            // Only the one-shot transitions that move the bar are of interest.
            animation.effect?.getComputedTiming().iterations !== Infinity,
        )
        await Promise.race([
          Promise.all(
            // A cancelled animation rejects `finished`, and a transition
            // superseded by the next one is cancelled, not finished — which
            // would fail the test for the one reason that is not a bug.
            easing.map((animation) =>
              animation.finished.catch(() => undefined),
            ),
          ),
          // Never trade one timing assumption for a hang: the sample loop
          // below is still the backstop if something outlasts this.
          new Promise((resolve) => setTimeout(resolve, 2000)),
        ])
      })
      .catch(() => undefined)

    let previous = await readGeometry()
    await expect
      .poll(
        async () => {
          const next = await readGeometry()
          const settled = JSON.stringify(next) === JSON.stringify(previous)
          previous = next
          return settled
        },
        { timeout: 5000 },
      )
      .toBe(true)
    const geometry = previous

    if (layout.zenToggle) {
      // Wide: in Play's row, right of it and left of the singer's level.
      expect(
        geometry.levelCentreY,
        `${layout.label}: level centred with play`,
      ).toBeCloseTo(geometry.playCentreY, 0)
      expect(
        geometry.levelLeft,
        `${layout.label}: level right of play`,
      ).toBeGreaterThan(geometry.playRight)
      expect(
        geometry.levelRight,
        `${layout.label}: level left of the singer's`,
      ).toBeLessThan(geometry.singerLeft)
    } else {
      // Upright: over the song's line, at the left edge the mic stands on.
      expect(
        geometry.levelBottom,
        `${layout.label}: level above the song's line`,
      ).toBeLessThan(geometry.lineCentreY)
      expect(
        Math.abs(geometry.levelLeft - geometry.micLeft),
        `${layout.label}: level above the mic`,
      ).toBeLessThanOrEqual(6)
    }

    expect(
      Math.abs(geometry.playCentreX - geometry.barCentreX),
      `${layout.label}: play centred`,
    ).toBeLessThanOrEqual(1)

    // The header group is flush with the right edge of its own column.
    expect(
      geometry.actionsRight,
      `${layout.label}: header actions at the right edge`,
    ).toBeCloseTo(geometry.headerContentRight, 0)
  }
})

// ============================================================
// Opening the music level costs the transport nothing
// ============================================================
//
// The second report on this control, from a tablet: "once I open it up, it
// conceals all playback commands, and none are reachable, not even the
// speaker toggle that opened it to close it", and from an iPhone: "it moves
// the playback control down".
//
// Both come from the same decision. The first cut put the slider in a row
// INSIDE the bottom bar, so the bar grew by the height of that row — 69px on
// a tablet, 83px on a phone, measured. Whatever cannot absorb that height
// pushes the transport towards, or past, the bottom of the screen, and the
// button that closes the panel goes with it.
//
// So the invariant is geometric, not visual: the bar and the transport must
// measure exactly the same open and closed. A capsule that grows upward out
// of the flow cannot fail it; any future control that takes a row in the bar
// will.
const ZEN_VIEWPORTS = [
  // A phone, where the stage renders because the viewport is narrow.
  { width: 390, height: 844, label: 'phone' },
  // A phone with barely any height — a landscape phone, or a resized window.
  // This is where a bar that grows has nothing left to take the height from.
  { width: 390, height: 420, label: 'short phone' },
  // A tablet in portrait, the device the report came from.
  { width: 768, height: 1024, label: 'tablet' },
] as const

test('opens the music level without moving the transport @smoke', async ({
  page,
}) => {
  const level = page.getByTestId('mobile-music-level')

  for (const viewport of ZEN_VIEWPORTS) {
    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height,
    })
    await expect(level).toBeVisible()

    const measure = async (): Promise<{
      bar: number
      play: number
      pillBottom: number
      pillHeight: number
      pillTop: number
    }> =>
      page.evaluate(() => {
        const rect = (selector: string): DOMRect | undefined =>
          document.querySelector(selector)?.getBoundingClientRect()
        const play = rect('[aria-label="Play"], [aria-label="Pause"]')
        const pill = rect('[data-testid="mobile-music-level"]')
        return {
          bar: rect('[class*="bottomBar"]')?.height ?? -1,
          play: play?.top ?? -1,
          pillBottom: pill?.bottom ?? -1,
          pillHeight: pill?.height ?? -1,
          pillTop: pill?.top ?? -1,
        }
      })

    const closed = await measure()

    // Hold it open. Under the threshold, so this is a press, not a drag: the
    // level must not move for the geometry to be comparable.
    const box = await level.boundingBox()
    if (box === null) throw new Error('Music level pill has no bounding box')
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await expect(level).toContainText('%')

    // The capsule grows on a transition, so the readout appearing is not the
    // same moment as the geometry settling. Measure once it has stopped.
    await expect
      .poll(async () => (await measure()).pillHeight, { timeout: 4000 })
      .toBeGreaterThan(closed.pillHeight * 2)

    const open = await measure()

    expect(open.bar, `${viewport.label}: bottom bar height`).toBeCloseTo(
      closed.bar,
      1,
    )
    expect(open.play, `${viewport.label}: play button top`).toBeCloseTo(
      closed.play,
      1,
    )
    // It grows upward out of the flow: the capsule stays exactly where your
    // thumb left it, and the track appears above it.
    expect(open.pillBottom, `${viewport.label}: capsule bottom`).toBeCloseTo(
      closed.pillBottom,
      1,
    )
    expect(open.pillTop, `${viewport.label}: track rises`).toBeLessThan(
      closed.pillTop,
    )

    // Reachability is the half the geometry does not prove: the play button
    // must still answer a real tap while the level is open, and so must the
    // capsule itself.
    const hits = await page.evaluate(() => {
      const hit = (selector: string): boolean => {
        const element = document.querySelector(selector)
        if (element === null) return false
        const rect = element.getBoundingClientRect()
        if (rect.bottom > innerHeight || rect.top < 0) return false
        const at = document.elementFromPoint(
          rect.x + rect.width / 2,
          rect.y + rect.height / 2,
        )
        return at !== null && element.contains(at)
      }
      return {
        play: hit('[aria-label="Play"], [aria-label="Pause"]'),
        level: hit('[data-testid="mobile-music-level"]'),
      }
    })
    expect(hits.play, `${viewport.label}: play button reachable`).toBe(true)
    expect(hits.level, `${viewport.label}: level reachable`).toBe(true)

    await page.mouse.up()

    // Nothing to close, which is the point: it puts itself away a beat after
    // the finger lifts, and the level it was set to stays.
    await expect(level).not.toContainText('%', { timeout: 4000 })
    await expect(level).toHaveAttribute('aria-valuetext', '100 percent')
  }
})

/**
 * Opens a seeded song from its stems page with the vocal and the vocal's
 * MIDI track, the only way the mixer draws its MIDI Melody panel.
 */
async function openWithMidiTrack(page: Page, sessionId: string): Promise<void> {
  await page.goto(`/#/karaoke/session/${sessionId}`)
  await dismissOverlays(page)
  const viewer = page.locator('.uvr-result-viewer')
  await expect(viewer).toBeVisible({ timeout: 15_000 })
  for (const name of ['Vocal', 'Vocal MIDI']) {
    await viewer
      .locator('.rv-stem-card', {
        has: page.getByText(name, { exact: true }),
      })
      .click()
  }
  await page.getByRole('button', { name: 'Mix these stems' }).click()
  await expect(page.locator('.stem-mixer')).toBeVisible({ timeout: 15_000 })
}

const midiView = (page: Page, view: 'Roll' | 'Notes'): Locator =>
  page
    .getByRole('group', { name: 'MIDI Melody view' })
    .getByRole('button', { name: view, exact: true })

test('keeps the pitch chart as tall as it is pulled, over the MIDI melody @smoke', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openWithMidiTrack(page, SESSION_ID)
  await expect(page.locator('[data-fixed-panel="midi"]')).toBeVisible({
    timeout: 15_000,
  })
  const chart = page.locator('[data-fixed-panel="pitch"]')
  const height = async (): Promise<number> =>
    (await chart.boundingBox())!.height
  const start = await height()
  const edge = (await chart.locator('> .sm-resize-handle').boundingBox())!

  const x = edge.x + edge.width / 2
  const y = edge.y + edge.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x, y + 60, { steps: 4 })
  const held = await height()
  await page.mouse.up()

  expect(await height()).toBeCloseTo(held, 0)
  expect(held).toBeGreaterThan(start + 50)
})

test('leaves no gap under the MIDI melody, whichever edge is pulled @smoke', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openWithMidiTrack(page, SESSION_ID)
  const panel = (id: string): Locator =>
    page.locator(`[data-fixed-panel="${id}"]`)
  await expect(panel('midi')).toBeVisible({ timeout: 15_000 })
  const height = async (id: string): Promise<number> =>
    (await panel(id).boundingBox())!.height
  const gap = (): Promise<number> =>
    page.evaluate(() => {
      const end = (selector: string) =>
        document.querySelector(selector)!.getBoundingClientRect().bottom
      return Math.round(
        end('.sm-fixed-col-left > .sm-panel-fill') -
          end('[data-fixed-panel="midi"]'),
      )
    })
  const pull = async (id: string, by: number): Promise<void> => {
    const edge = (await panel(id).locator('> .sm-resize-handle').boundingBox())!
    const x = edge.x + edge.width / 2
    const y = edge.y + edge.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x, y + by, { steps: 4 })
    await page.mouse.up()
  }

  // The chart over the melody, which keeps its lowest height.
  await pull('pitch', 300)
  expect(await height('midi')).toBeCloseTo(120, 0)
  const chart = await height('pitch')

  // The melody's own edge takes some of it back.
  await pull('midi', 40)
  expect(await height('midi')).toBeCloseTo(160, 0)
  expect(await height('pitch')).toBeCloseTo(chart - 40, 0)

  // The chart up again: the melody follows its edge.
  await pull('pitch', -70)
  expect(await height('pitch')).toBeCloseTo(chart - 110, 0)
  expect(await gap()).toBe(0)

  await page.setViewportSize({ width: 1440, height: 1060 })
  await expect.poll(() => height('pitch')).toBeGreaterThan(chart)
  expect(await gap()).toBe(0)
})

test('reads the vocal melody as notes and follows the transport @smoke', async ({
  page,
}) => {
  await openWithMidiTrack(page, SESSION_ID)

  // The song has an analysis (C4, then E4), so the roll draws it.
  const roll = page.locator('canvas[data-canvas-id="midi"]')
  await expect(roll).toHaveAttribute('data-note-pitches', '60 64', {
    timeout: 15_000,
  })

  await midiView(page, 'Notes').click()
  await expect(midiView(page, 'Notes')).toHaveAttribute('aria-pressed', 'true')
  const notes = page.getByTestId('stem-mixer-midi-notes')
  // The staff is engraved within 3 s: two notes and the rests between them.
  await expect(notes.locator('.vf-stavenote').first()).toBeVisible({
    timeout: 3_000,
  })
  await expect(roll).toBeHidden()
  await expect(notes).toHaveAttribute('data-note-pitches', '60 64')
  await expect(notes.getByText('120 BPM, 4/4')).toBeVisible()

  // The cursor rides the staff while the song plays. The tone lasts a
  // second, so the page keeps the furthest the cursor reached.
  const cursor = notes.getByTestId('sheet-play-cursor')
  await expect(cursor).toBeAttached()
  const start = await cursor.evaluate((el) => el.getBoundingClientRect().left)
  await page.evaluate(() => {
    const track = window as unknown as { __cursorFurthest?: number }
    track.__cursorFurthest = -Infinity
    const sample = (): void => {
      const element = document.querySelector(
        '[data-testid="sheet-play-cursor"]',
      )
      if (element !== null) {
        track.__cursorFurthest = Math.max(
          track.__cursorFurthest ?? -Infinity,
          element.getBoundingClientRect().left,
        )
      }
      requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (window as unknown as { __cursorFurthest?: number })
            .__cursorFurthest ?? -Infinity,
      ),
    )
    .toBeGreaterThan(start + 10)

  await midiView(page, 'Roll').click()
  await expect(roll).toBeVisible()
  await expect(notes).toHaveCount(0)
})

test('shows the raw detection in the roll and the Notes view alike before an analysis @smoke', async ({
  page,
}) => {
  // The second song has no analysis: the panel's melody is the detection
  // of its 220 Hz tone.
  await openWithMidiTrack(page, NEXT_SESSION_ID)

  const roll = page.locator('canvas[data-canvas-id="midi"]')
  await expect
    .poll(
      async () => Number((await roll.getAttribute('data-note-count')) ?? 0),
      {
        timeout: 20_000,
      },
    )
    .toBeGreaterThan(0)
  const pitches = await roll.getAttribute('data-note-pitches')
  expect(pitches?.split(' ')).toContain('57')

  await midiView(page, 'Notes').click()
  await expect(page.getByTestId('stem-mixer-midi-notes')).toHaveAttribute(
    'data-note-pitches',
    pitches ?? '',
  )

  // Download MIDI saves the same notes.
  const saved = await downloadVocalMidi(page)
  expect(saved.notes.map((note) => note.midi).join(' ')).toBe(pitches)
})

/** Download MIDI, read back: the file's name, tempo and pitched notes. */
async function downloadVocalMidi(page: Page) {
  const downloaded = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download MIDI' }).click()
  const download = await downloaded
  const path = await download.path()
  const song = parseMidiSong(new Uint8Array(fs.readFileSync(path)))
  if (song === null) throw new Error('Download MIDI saved no readable file')
  return {
    name: download.suggestedFilename(),
    bpm: song.bpm,
    notes: song.tracks.find(isPitchedMidiSongTrack)?.notes ?? [],
  }
}

/**
 * Selects one of Pitch Studio's notes by clicking it. The lane is a canvas:
 * the note's row comes from the editor's own scale over `midis`, and its
 * span from the orange of the reference notes drawn along that row.
 */
async function selectPitchStudioNote(
  page: Page,
  midi: number,
  midis: readonly number[],
): Promise<void> {
  const scale = createPitchCanvasScale(true, midis)
  const row = midiToPitchCanvasRow(midi, scale)
  const lane = page.locator('canvas[data-canvas-id="pitch"]')
  const point = await lane.evaluate(
    (element, { row, rowCount }) => {
      const canvas = element as HTMLCanvasElement
      const rect = canvas.getBoundingClientRect()
      const y = Math.round(((row + 0.5) / rowCount) * canvas.height)
      const pixels = canvas
        .getContext('2d')
        ?.getImageData(0, y, canvas.width, 1).data
      if (pixels === undefined) return null
      const orange: number[] = []
      for (let x = 0; x < canvas.width; x += 1) {
        const [r, g, b] = [pixels[x * 4], pixels[x * 4 + 1], pixels[x * 4 + 2]]
        if (r > 100 && g > 50 && b < 70 && r > g && g > b) orange.push(x)
      }
      if (orange.length === 0) return null
      const middle = orange[Math.floor(orange.length / 2)]
      return {
        x: rect.left + (middle / canvas.width) * rect.width,
        y: rect.top + ((row + 0.5) / rowCount) * rect.height,
      }
    },
    { row, rowCount: scale.rowCount },
  )
  if (point === null) throw new Error(`Pitch Studio drew no note at ${midi}`)
  await page.mouse.click(point.x, point.y)
  await expect(
    page.getByRole('button', { name: 'Raise selected note one semitone' }),
  ).toBeVisible()
}

test('saves the notes it shows, an edit included, with Download MIDI @smoke', async ({
  page,
}) => {
  await openWithMidiTrack(page, SESSION_ID)
  const roll = page.locator('canvas[data-canvas-id="midi"]')
  await expect(roll).toHaveAttribute('data-note-pitches', '60 64', {
    timeout: 15_000,
  })

  // Pitch Studio: raise the C4 a semitone.
  await page.getByRole('button', { name: 'Pitch', exact: true }).click()
  const editNotes = page.getByRole('button', { name: 'Edit notes' })
  await expect(editNotes).toBeEnabled({ timeout: 15_000 })
  await editNotes.click()
  await selectPitchStudioNote(page, 60, [60, 64])
  await page
    .getByRole('button', { name: 'Raise selected note one semitone' })
    .click()
  await page.getByRole('button', { name: 'Done editing' }).click()

  // The roll, the Notes view and the file all hold the edited melody.
  await expect(roll).toHaveAttribute('data-note-pitches', '61 64')
  await midiView(page, 'Notes').click()
  const notes = page.getByTestId('stem-mixer-midi-notes')
  await expect(notes).toHaveAttribute('data-note-pitches', '61 64')

  const saved = await downloadVocalMidi(page)
  expect(saved.name).toBe('Stem_control_regression_vocal_midi.mid')
  expect(saved.bpm).toBeCloseTo(120, 3)
  expect(saved.notes.map((note) => note.midi)).toEqual([61, 64])
  expect(String(saved.notes.length)).toBe(
    await notes.getAttribute('data-note-count'),
  )
  // C#4 where the C4 was sung, at 0 s; E4 at 0.5 s, beat 1 at 120 BPM.
  expect(saved.notes.map((note) => note.startBeat)).toEqual([0, 1])
})
