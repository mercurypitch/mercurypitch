import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { downloadModel, MODEL_STALL_MS } from './model-download'
import { SPLITTER_NOT_LOADED_MESSAGE } from './splitter-messages'

const fetchArrayBufferWithProgress = vi.hoisted(() => vi.fn())
vi.mock('./fetch-progress', () => ({ fetchArrayBufferWithProgress }))

interface Ask {
  signal: AbortSignal
  onProgress: (progress: { fraction: number | null }) => void
}

/** A download the test moves by hand; an abort ends it, as fetch does. */
function byHand() {
  let ask!: Ask
  let finish!: (bytes: ArrayBuffer) => void
  fetchArrayBufferWithProgress.mockImplementation(
    (_url: string, options: Ask) =>
      new Promise((resolve, reject) => {
        ask = options
        finish = resolve
        options.signal.addEventListener('abort', () =>
          reject(new DOMException('aborted', 'AbortError')),
        )
      }),
  )
  return {
    move: (fraction: number | null) => ask.onProgress({ fraction }),
    finish: () => finish(new ArrayBuffer(8)),
  }
}

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe("the splitter's model on its way", () => {
  it('says how much of it has come', async () => {
    const download = byHand()
    const heard: number[] = []
    const model = downloadModel('/model', (part) => heard.push(part))
    download.move(0)
    download.move(null)
    download.move(0.5)
    download.finish()
    await expect(model).resolves.toHaveProperty('byteLength', 8)
    expect(heard).toEqual([0, 0.5])
  })

  it('ends a download that has stopped moving, and says so', async () => {
    byHand()
    const model = downloadModel('/model', () => {})
    const refused = expect(model).rejects.toThrow(SPLITTER_NOT_LOADED_MESSAGE)
    await vi.advanceTimersByTimeAsync(MODEL_STALL_MS)
    await refused
  })

  it('leaves a slow one alone for as long as it moves', async () => {
    const download = byHand()
    const model = downloadModel('/model', () => {})
    for (let part = 1; part <= 5; part += 1) {
      await vi.advanceTimersByTimeAsync(MODEL_STALL_MS - 1)
      download.move(part / 10)
    }
    download.finish()
    await expect(model).resolves.toHaveProperty('byteLength', 8)
  })
})
