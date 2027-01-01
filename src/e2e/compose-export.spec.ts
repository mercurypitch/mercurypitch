// Compose's files out: the WAV and the MIDI file a melody is saved as, read back from the download: every note is heard where it was written, a rest is silent, and the MIDI file opens in a strict reader with its tempo and its notes.
import { type Download, expect, type Page, test } from '@playwright/test'
import { readStudioMidiFile } from '@/tests/utils/studio-midi-file.fixture'
import { dismissOverlays, switchTab } from './helpers/ui'

/** 100 bpm: a beat is 0.6 s. */
const BPM = 100
const BEAT_SECONDS = 60 / BPM
const WAV_RATE = 44_100

interface EditorBridge {
  setMelody: (melody: unknown[]) => void
  setBPM: (bpm: number) => void
}

/** C4, E4, a rest and G4 (its effect, when given), a beat each; then a chord of C, E and G. */
async function writeMelody(page: Page, effectType?: string): Promise<void> {
  await page.evaluate(
    ({ bpm, effect }) => {
      const at = (
        id: number,
        midi: number,
        startBeat: number,
        more: object = {},
      ) => ({
        id,
        note: {
          name: 'C',
          octave: 4,
          midi,
          freq: 440 * 2 ** ((midi - 69) / 12),
        },
        startBeat,
        duration: 1,
        ...more,
      })
      const editor = (window as unknown as { pianoRollEditor: EditorBridge })
        .pianoRollEditor
      editor.setBPM(bpm)
      editor.setMelody([
        at(1, 60, 0),
        at(2, 64, 1),
        at(3, 65, 2, { isRest: true }),
        at(4, 67, 3, effect === undefined ? {} : { effectType: effect }),
        at(5, 60, 4),
        at(6, 64, 4),
        at(7, 67, 4),
      ])
    },
    { bpm: BPM, effect: effectType },
  )
}

async function bytesOf(download: Download): Promise<Buffer> {
  const chunks: Buffer[] = []
  for await (const chunk of await download.createReadStream())
    chunks.push(Buffer.from(chunk))
  return Buffer.concat(chunks)
}

/** The file pressing `button` saves. */
async function saved(page: Page, button: string): Promise<Buffer> {
  const download = page.waitForEvent('download')
  await page.locator(button).click()
  return bytesOf(await download)
}

/** The middle half of beat `beat` of a mono sixteen-bit WAV. */
function middleOfBeat(wav: Buffer, beat: number): Float32Array {
  const from = Math.round((beat + 0.25) * BEAT_SECONDS * WAV_RATE)
  const frames = Math.round(0.5 * BEAT_SECONDS * WAV_RATE)
  return Float32Array.from(
    { length: frames },
    (_, i) => wav.readInt16LE(44 + (from + i) * 2) / 32_768,
  )
}

function loudness(samples: Float32Array): number {
  return Math.sqrt(samples.reduce((sum, x) => sum + x * x, 0) / samples.length)
}

/** How much of the sound sits at `hz`, against its whole loudness. */
function share(samples: Float32Array, hz: number): number {
  let re = 0
  let im = 0
  samples.forEach((x, i) => {
    const angle = (2 * Math.PI * hz * i) / WAV_RATE
    re += x * Math.cos(angle)
    im += x * Math.sin(angle)
  })
  const amplitude = (2 * Math.hypot(re, im)) / samples.length
  return amplitude / Math.SQRT2 / loudness(samples)
}

const C4 = 261.63
const E4 = 329.63
const G4 = 392

test.describe('Compose exports', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      ;(window as unknown as { E2E_TEST_MODE: boolean }).E2E_TEST_MODE = true
    })
    await page.goto('/')
    await page.waitForSelector('#app-tabs', { timeout: 10_000 })
    await dismissOverlays(page)
    await switchTab(page, 'compose')
    await expect(page.locator('#roll-export-wav')).toBeVisible()
  })

  for (const [instrument, tag] of [
    ['sine', ' @smoke'],
    ['piano', ''],
    ['organ', ''],
  ]) {
    test(`the WAV holds every note of the melody, as the ${instrument}${tag}`, async ({
      page,
    }) => {
      await page.locator('#roll-instrument-select').selectOption(instrument)
      await writeMelody(page)

      const wav = await saved(page, '#roll-export-wav')

      expect(wav.readUInt32LE(24)).toBe(WAV_RATE)
      const beats = [0, 1, 2, 3, 4].map((beat) => middleOfBeat(wav, beat))
      // Each beat holds its own note: the pitch written there carries the
      // sound, and a neighbour's doesn't.
      for (const [beat, own, other] of [
        [0, C4, E4],
        [1, E4, C4],
        [3, G4, E4],
      ]) {
        expect(loudness(beats[beat]), `beat ${beat}`).toBeGreaterThan(0.02)
        expect(share(beats[beat], own), `beat ${beat}`).toBeGreaterThan(0.3)
        expect(share(beats[beat], other), `beat ${beat}`).toBeLessThan(0.15)
      }
      for (const hz of [C4, E4, G4])
        expect(share(beats[4], hz)).toBeGreaterThan(0.2)
      expect(loudness(beats[2])).toBeLessThan(0.1 * loudness(beats[1]))
    })
  }

  test('a melody with a trill is saved too', async ({ page }) => {
    await page.locator('#roll-instrument-select').selectOption('sine')
    await writeMelody(page, 'trill')

    const wav = await saved(page, '#roll-export-wav')

    expect(loudness(middleOfBeat(wav, 1))).toBeGreaterThan(0.02)
    expect(loudness(middleOfBeat(wav, 3))).toBeGreaterThan(0.02)
  })

  test('the MIDI file opens in a strict reader, with its tempo and every note @smoke', async ({
    page,
  }) => {
    await writeMelody(page)

    const file = readStudioMidiFile(
      new Uint8Array(await saved(page, '#roll-export-midi')),
    )

    expect(file.tempos).toEqual([{ tick: 0, microsecondsPerQuarter: 600_000 }])
    expect(
      file.tracks[0].notes.map((note) => [note.pitch, note.startTick]),
    ).toEqual([
      [60, 0],
      [64, 480],
      [67, 1440],
      [60, 1920],
      [64, 1920],
      [67, 1920],
    ])
  })
})
