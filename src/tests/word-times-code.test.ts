// ============================================================
// The code for word times comes with the pipeline, never in the middle of an upload
// ============================================================
//
// A tab that outlived a deploy has no such file any more, and Vite's event for
// it reloads the page (lib/chunk-load-recovery.ts). So it is asked for once,
// when the pipeline is loaded, and a song sent later does without it.

import { beforeEach, expect, it, vi } from 'vitest'

const code = vi.hoisted(() => ({ asked: 0, missing: false, on: true }))
const hearSwitches = vi.hoisted(() => vi.fn())
vi.mock('@/stores/experimental-features-store', () => ({
  experimentalFeatureOn: () => code.on,
  loadExperimentalFeatures: hearSwitches,
}))
const build = vi.hoisted(() => ({ native: false }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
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
  return async (signal?: AbortSignal) =>
    runUvrPipeline(
      new File(['x'], 'song.mp3'),
      sessionId,
      'server',
      {
        onProgress: vi.fn(),
        onComplete: vi.fn(),
        onError: vi.fn(),
      },
      { signal },
    ).catch(() => undefined)
}

beforeEach(() => {
  Object.assign(code, { asked: 0, missing: false, on: true })
  build.native = false
  hearSwitches.mockReset().mockResolvedValue(undefined)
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

// Karaoke Night and Guitar Night send songs too, and only the app's own entry
// asks for the owner's switches by itself.
it('sends no lyrics from a page that hears the owner switch them off', async () => {
  const send = await page()
  hearSwitches.mockImplementation(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20))
    code.on = false
  })
  await send()
  expect(processAudio).toHaveBeenCalledTimes(1)
  expect(processAudio.mock.calls[0]?.[1]).not.toHaveProperty('lyrics_lines')
})

it('lets a song be stopped while the switches are on their way', async () => {
  const send = await page()
  hearSwitches.mockImplementation(async () => new Promise(() => {}))
  const stop = new AbortController()
  const sent = send(stop.signal)
  await new Promise((resolve) => setTimeout(resolve, 20))
  stop.abort()
  await sent
  expect(processAudio).not.toHaveBeenCalled()
}, 2_000)

it('asks for the switches as the page opens, and never in the phone apps', async () => {
  await page()
  await vi.waitFor(() => expect(hearSwitches).toHaveBeenCalled())

  hearSwitches.mockClear()
  build.native = true
  const send = await page()
  await send()
  expect(processAudio).toHaveBeenCalledTimes(1)
  expect(hearSwitches).not.toHaveBeenCalled()
})
