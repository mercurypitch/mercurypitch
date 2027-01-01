// Which engine the worker sets up. A song whose graphics card fails goes on
// with the processor: the same worker then sets itself up a second time.

import { expect, it, vi } from 'vitest'
import type { WorkerInMessage } from '@/workers/vocal-separator.worker'

const { plain, full } = vi.hoisted(() => {
  const engine = () => ({
    env: { wasm: {}, webgpu: {} },
    InferenceSession: {
      create: vi.fn(() => Promise.resolve({ release: () => undefined })),
    },
  })
  return { plain: engine(), full: engine() }
})
vi.mock('onnxruntime-web/wasm', () => plain)
vi.mock('onnxruntime-web', () => full)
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

it('goes on with the smaller engine once the graphics card is out', async () => {
  const scope: { onmessage?: (event: { data: WorkerInMessage }) => unknown } =
    {}
  vi.stubGlobal('self', scope)
  vi.stubGlobal('location', new URL('http://localhost/worker.js'))
  vi.stubGlobal('postMessage', () => undefined)
  vi.stubGlobal('navigator', {
    userAgent: 'Safari',
    gpu: {
      requestAdapter: () => Promise.resolve({ requestDevice: () => undefined }),
    },
  })
  await import('@/workers/vocal-separator.worker')
  const setUp = async (forceWebGpu: boolean) =>
    scope.onmessage?.({
      data: { type: 'init', modelPath: '/model.onnx', forceWebGpu },
    })

  await setUp(true)
  expect(full.InferenceSession.create).toHaveBeenCalledOnce()
  expect(plain.InferenceSession.create).not.toHaveBeenCalled()

  await setUp(false)
  expect(full.InferenceSession.create).toHaveBeenCalledOnce()
  expect(plain.InferenceSession.create).toHaveBeenCalledOnce()
  vi.unstubAllGlobals()
})
