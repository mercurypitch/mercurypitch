import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PAGE_OUTDATED_MESSAGE, pageIsOutdated } from '@/lib/page-age'
import { SPLITTER_NOT_LOADED_MESSAGE, SPLITTER_NOT_STARTED_MESSAGE, } from '@/lib/splitter-engine'
import { VocalSeparator, WORKER_CRASH_MESSAGE } from '@/lib/vocal-separator'

vi.mock('@/lib/page-age', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  pageIsOutdated: vi.fn(),
}))

class MockWorker {
  static instances: MockWorker[] = []

  onmessage: ((event: MessageEvent) => void) | null = null
  onerror: ((event: ErrorEvent) => void) | null = null
  readonly postMessage = vi.fn()
  readonly terminate = vi.fn()

  constructor() {
    MockWorker.instances.push(this)
  }
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.mocked(pageIsOutdated).mockResolvedValue(false)
  MockWorker.instances = []
  vi.stubGlobal('Worker', MockWorker)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('VocalSeparator lifecycle', () => {
  it('requests graceful worker teardown before the termination fallback', () => {
    const separator = new VocalSeparator()
    const worker = MockWorker.instances[0]

    separator.destroy()

    expect(worker.postMessage).toHaveBeenCalledWith({ type: 'destroy' })
    expect(worker.terminate).not.toHaveBeenCalled()
    expect(separator.status).toBe('idle')

    vi.advanceTimersByTime(1000)
    expect(worker.terminate).toHaveBeenCalledTimes(1)
  })

  it('rejects initialization when destroyed before the worker is ready', async () => {
    const separator = new VocalSeparator()
    const initialization = separator.initialize('/models/vocals.onnx')

    separator.destroy()

    await expect(initialization).rejects.toMatchObject({ name: 'AbortError' })
  })

  it('rejects an in-flight separation when destroyed', async () => {
    const separator = new VocalSeparator()
    const worker = MockWorker.instances[0]
    const initialization = separator.initialize('/models/vocals.onnx')

    worker.onmessage?.({
      data: { type: 'ready', provider: 'wasm' },
    } as MessageEvent)
    await initialization

    const separation = separator.separate(new Float32Array([0]), 44100)
    separator.destroy()

    await expect(separation).rejects.toMatchObject({ name: 'AbortError' })
  })

  it('sets up a fresh worker after a setup that failed', async () => {
    const separator = new VocalSeparator()
    const failed = MockWorker.instances[0]
    const initialization = separator.initialize('/models/vocals.onnx')
    failed.onmessage?.({
      data: { type: 'error', requestId: -1, message: 'no connection' },
    } as MessageEvent)
    await expect(initialization).rejects.toThrow('no connection')
    expect(failed.terminate).toHaveBeenCalledTimes(1)

    const again = separator.initialize('/models/vocals.onnx')
    expect(failed.postMessage).toHaveBeenCalledTimes(1)
    MockWorker.instances[1].onmessage?.({
      data: { type: 'ready', provider: 'wasm' },
    } as MessageEvent)
    await expect(again).resolves.toBeUndefined()
  })
  it('ends a load that the worker crashed in, and can be tried again', async () => {
    const separator = new VocalSeparator()
    const crashed = MockWorker.instances[0]
    const initialization = separator.initialize('/models/vocals.onnx')

    crashed.onerror?.({ message: 'out of memory' } as ErrorEvent)

    await expect(initialization).rejects.toThrow(WORKER_CRASH_MESSAGE)
    expect(crashed.terminate).toHaveBeenCalledTimes(1)

    const again = separator.initialize('/models/vocals.onnx')
    MockWorker.instances[1].onmessage?.({
      data: { type: 'ready', provider: 'wasm' },
    } as MessageEvent)
    await expect(again).resolves.toBeUndefined()
  })

  // What a browser reports when the worker's file is not there: no reason.
  it('asks for a reload when the worker never arrived', async () => {
    const separator = new VocalSeparator()
    const initialization = separator.initialize('/models/vocals.onnx')
    MockWorker.instances[0].onerror?.({} as ErrorEvent)
    await expect(initialization).rejects.toThrow(SPLITTER_NOT_STARTED_MESSAGE)
    // The file is still missing: no other worker asks for it before a try does.
    expect(MockWorker.instances).toHaveLength(1)

    const again = separator.initialize('/models/vocals.onnx')
    expect(MockWorker.instances).toHaveLength(2)
    MockWorker.instances[1].onerror?.({} as ErrorEvent)
    await expect(again).rejects.toThrow(SPLITTER_NOT_STARTED_MESSAGE)
    expect(MockWorker.instances).toHaveLength(2)
  })

  it.each([
    ['the page is older than the site', true, PAGE_OUTDATED_MESSAGE],
    ['nobody answers', null, SPLITTER_NOT_LOADED_MESSAGE],
  ])('says so when %s', async (_why, outdated, message) => {
    vi.mocked(pageIsOutdated).mockResolvedValue(outdated)
    const initialization = new VocalSeparator().initialize('/models/v.onnx')
    MockWorker.instances[0].onerror?.({} as ErrorEvent)
    await expect(initialization).rejects.toThrow(message)
  })

  it('ends at once when it is given up while the page is looked into', async () => {
    vi.mocked(pageIsOutdated).mockReturnValue(new Promise(() => undefined))
    const separator = new VocalSeparator()
    const initialization = separator.initialize('/models/v.onnx')
    MockWorker.instances[0].onerror?.({} as ErrorEvent)
    separator.destroy()
    await expect(initialization).rejects.toThrow('destroyed')
  })

  it('ends a separation that the worker crashed in', async () => {
    const separator = new VocalSeparator()
    const worker = MockWorker.instances[0]
    const initialization = separator.initialize('/models/vocals.onnx')
    worker.onmessage?.({
      data: { type: 'ready', provider: 'wasm' },
    } as MessageEvent)
    await initialization

    const separation = separator.separate(new Float32Array([0]), 44100)
    worker.onerror?.({ message: 'out of memory' } as ErrorEvent)

    await expect(separation).rejects.toThrow(WORKER_CRASH_MESSAGE)
  })
})
