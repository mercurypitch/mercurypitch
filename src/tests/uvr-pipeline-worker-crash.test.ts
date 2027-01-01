// Every upload surface (Karaoke Night, the Studio's queue, a retry) splits on
// the device through runUvrPipeline. When its worker dies while the model
// loads, the surface has to hear of it: it used to wait for ever.

import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { destroyPipeline, runUvrPipeline } from '@/lib/uvr-processing-pipeline'
import { WORKER_CRASH_MESSAGE } from '@/lib/vocal-separator'
import { uvrModelStatus } from '@/stores/uvr-store'

class CrashingWorker {
  onmessage: ((event: MessageEvent) => void) | null = null
  onerror: ((event: ErrorEvent) => void) | null = null
  readonly terminate = vi.fn()
  postMessage(message: { type: string }): void {
    if (message.type !== 'init') return
    queueMicrotask(() =>
      this.onerror?.({ message: 'out of memory' } as ErrorEvent),
    )
  }
}

beforeEach(() => vi.stubGlobal('Worker', CrashingWorker))
afterEach(() => {
  destroyPipeline()
  vi.unstubAllGlobals()
})

it('tells the page that the splitter died', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const onError = vi.fn()
  const run = runUvrPipeline(
    new File(['song'], 'song.mp3', { type: 'audio/mpeg' }),
    'song-1',
    'local',
    { onProgress: vi.fn(), onComplete: vi.fn(), onError },
  )
  const heard = await run.then(
    () => String(onError.mock.calls[0]?.[0] ?? ''),
    (error: Error) => error.message,
  )
  expect(heard).toBe(WORKER_CRASH_MESSAGE)
  expect(uvrModelStatus()).toBe('error')
})
