// The browser separator's parts against the song they were made from, through
// the worker's own path: init, separate, the chunks, the seams between them.
// Only the model is stood in for, by one that keeps a quarter of every bin as
// the instrumental, so both parts carry everything the song has.

import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { WorkerCompleteMessage, WorkerInMessage, WorkerOutMessage, } from '@/workers/vocal-separator.worker'

// The page here has one thread, so the worker takes the engine for that.
vi.mock('onnxruntime-web/wasm', () => ({
  env: { wasm: {} },
  Tensor: class {
    constructor(
      readonly type: string,
      readonly data: Float32Array,
    ) {}
  },
  InferenceSession: {
    create: () =>
      Promise.resolve({
        inputNames: ['input'],
        outputNames: ['output'],
        run: ({ input }: { input: { data: Float32Array } }) =>
          Promise.resolve({
            output: { data: input.data.map((value) => value * 0.25) },
          }),
      }),
  },
}))
vi.mock('@irchiinnuss/pitch-engine/assets', () => ({
  configureWasmPaths: () => undefined,
  getValidatedWasmBase: () => Promise.resolve('/'),
}))
vi.mock('@/lib/pitch-engine-assets', () => ({
  configurePitchEngineAssetsFromEnv: () => undefined,
}))
vi.mock('@/lib/model-cache', () => ({
  getCachedModel: () => Promise.resolve(new ArrayBuffer(8)),
}))

/** Two chunks: the second starts at 253,440 and overlaps the first. */
const SONG_SAMPLES = 300_000
/** The first sample, the first chunk, either side of the seam, the last. */
const CLICKS = [0, 20_000, 252_000, 254_000, SONG_SAMPLES - 1]

describe('the parts a song is separated into', () => {
  const song = new Float32Array(SONG_SAMPLES)
  let parts: WorkerCompleteMessage

  beforeAll(async () => {
    // A tone under the clicks: silence between them would hide a drop in level.
    for (let i = 0; i < SONG_SAMPLES; i++) song[i] = 0.05 * Math.sin(i / 7)
    for (const click of CLICKS) song[click] = 1

    const posted: WorkerOutMessage[] = []
    const scope: { onmessage?: (event: { data: WorkerInMessage }) => unknown } =
      {}
    vi.stubGlobal('self', scope)
    vi.stubGlobal('location', new URL('http://localhost/worker.js'))
    vi.stubGlobal('postMessage', (message: WorkerOutMessage) => {
      posted.push(message)
    })
    await import('@/workers/vocal-separator.worker')
    await scope.onmessage?.({ data: { type: 'init', modelPath: '/m.onnx' } })
    await scope.onmessage?.({
      data: {
        type: 'separate',
        audio: song.slice(),
        sampleRate: 48_000,
        requestId: 1,
      },
    })

    const complete = posted.find((message) => message.type === 'complete')
    if (complete?.type !== 'complete') {
      throw new Error(`No parts came back: ${JSON.stringify(posted)}`)
    }
    parts = complete
  }, 60_000)

  afterAll(() => vi.unstubAllGlobals())

  /** Where a part is loud, which is where the song's clicks came out. */
  const loud = (part: Float32Array): number[] =>
    [...part.keys()].filter((sample) => Math.abs(part[sample]) > 0.1)

  it('have every click of the song on its own sample', () => {
    expect(loud(parts.vocals)).toEqual(CLICKS)
    expect(loud(parts.instrumental)).toEqual(CLICKS)
  })

  it('add up to the song, over the seam and to the last sample', () => {
    expect(parts.metadata.numChunks).toBe(2)
    expect(parts.vocals).toHaveLength(SONG_SAMPLES)
    let worst = 0
    for (let i = 0; i < SONG_SAMPLES; i++) {
      const sum = parts.vocals[i] + parts.instrumental[i]
      worst = Math.max(worst, Math.abs(sum - song[i]))
    }
    expect(worst).toBeLessThan(1e-3)
  })
})
