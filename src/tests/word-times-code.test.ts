// ============================================================
// The code for word times comes with the pipeline, never in the middle of an upload
// ============================================================
//
// A tab that outlived a deploy has no such file any more, and Vite's event for
// it reloads the page (lib/chunk-load-recovery.ts). So it is asked for once,
// when the pipeline is loaded, and a song sent later does without it.

import { beforeEach, expect, it, vi } from 'vitest'

const code = vi.hoisted(() => ({ asked: 0, missing: false, on: true }))
vi.mock('@/stores/experimental-features-store', () => ({
  experimentalFeatureOn: () => code.on,
}))
vi.mock('@/lib/audio-duration', () => ({
  audioDurationSecs: async () => Promise.resolve(200),
}))
const processAudio = vi.hoisted(() => vi.fn())
vi.mock('@/lib/uvr-api', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  processAudio,
}))

let pages = 0

/** A fresh page with one song in it: the pipeline's file, and sending it. */
async function page() {
  vi.resetModules()
  vi.doMock('@/lib/word-times-song', () => {
    code.asked += 1
    if (code.missing) throw new Error('Failed to fetch')
    return { lyricsForJob: async () => Promise.resolve([['De', 'bo']]) }
  })
  const sessionId = `page-${++pages}`
  const { runUvrPipeline } = await import('@/lib/uvr-processing-pipeline')
  const { saveAllUvrSessions } = await import('@/stores/app-store')
  saveAllUvrSessions([
    {
      sessionId,
      status: 'processing',
      progress: 0,
      createdAt: 1,
    } as never,
  ])
  return async () =>
    runUvrPipeline(new File(['x'], 'song.mp3'), sessionId, 'server', {
      onProgress: vi.fn(),
      onComplete: vi.fn(),
      onError: vi.fn(),
    }).catch(() => undefined)
}

beforeEach(() => {
  Object.assign(code, { asked: 0, missing: false, on: true })
  // Nothing after the upload matters here.
  processAudio.mockReset().mockResolvedValue({ status: 'refused' })
})

it('is there before a song is sent, and is asked for once', async () => {
  const send = await page()
  await vi.waitFor(() => expect(code.asked).toBe(1))
  await send()
  await send()
  expect(code.asked).toBe(1)
  expect(processAudio.mock.calls[1]?.[1]).toMatchObject({
    lyrics_lines: [['De', 'bo']],
  })
})

it('is not asked for again by an upload when it was missing', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  code.missing = true
  const send = await page()
  await vi.waitFor(() => expect(code.asked).toBe(1))
  await send()
  expect(code.asked).toBe(1)
  expect(processAudio).toHaveBeenCalledTimes(1)
  expect(processAudio.mock.calls[0]?.[1]).not.toHaveProperty('lyrics_lines')
})

it('is not asked for at an offline start, nor by a song sent later', async () => {
  const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  const send = await page()
  await new Promise((resolve) => setTimeout(resolve, 20))
  online.mockRestore()
  await send()
  expect(processAudio).toHaveBeenCalledTimes(1)
  expect(code.asked).toBe(0)
})

it('is not loaded with the switch off', async () => {
  code.on = false
  const send = await page()
  await send()
  expect(processAudio).toHaveBeenCalledTimes(1)
  expect(code.asked).toBe(0)
})
