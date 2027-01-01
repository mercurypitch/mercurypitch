// ============================================================
// Vocal Separator Web Worker
// Runs ONNX inference off the main thread.
// Handles: init (load model), separate (process audio), cancel.
// ============================================================

import type * as OrtModule from 'onnxruntime-web'
import type { InferenceSession, Tensor } from 'onnxruntime-web'
import { computeChunkRanges, overlapAdd, UVR_CHUNK_CONFIG, } from '../lib/audio-chunker'
import { IS_DEV } from '../lib/defaults'
import { getCachedModel, setCachedModel } from '../lib/model-cache'
import { downloadModel } from '../lib/model-download'
import { configurePitchEngineAssetsFromEnv } from '../lib/pitch-engine-assets'
import { loadSplitterEngine } from '../lib/splitter-engine'
import { splitterSetupFailure } from '../lib/splitter-messages'
import { stftForward, stftInverse } from '../lib/stft-engine'

// A worker is its own module graph: the configuration the main thread gave
// the engine package is not visible in here, so this graph configures it too.
configurePitchEngineAssetsFromEnv()
// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface WorkerInitMessage {
  type: 'init'
  modelPath: string
  forceWebGpu?: boolean
}

export interface WorkerSeparateMessage {
  type: 'separate'
  audio: Float32Array
  sampleRate: number
  requestId: number
}

export interface WorkerCancelMessage {
  type: 'cancel'
}

export interface WorkerDestroyMessage {
  type: 'destroy'
}

export type WorkerInMessage =
  | WorkerInitMessage
  | WorkerSeparateMessage
  | WorkerCancelMessage
  | WorkerDestroyMessage

export interface WorkerProgressMessage {
  type: 'progress'
  pct: number
  requestId: number
}

export interface WorkerCompleteMessage {
  type: 'complete'
  requestId: number
  vocals: Float32Array
  instrumental: Float32Array
  metadata: {
    durationSec: number
    sampleRate: number
    numChunks: number
    provider?: string
  }
}

export interface WorkerErrorMessage {
  type: 'error'
  requestId: number
  message: string
}

export interface WorkerReadyMessage {
  type: 'ready'
  provider: string
}

/** How much of the model has been downloaded, from 0 to 1. */
export interface WorkerLoadMessage {
  type: 'load'
  part: number
}

/** The model is downloaded and the graphics card is being set up. */
export interface WorkerGpuStartMessage {
  type: 'gpu-start'
}

/** The GPU device was lost: a crashed or hung GPU process, a driver reset. */
export interface WorkerGpuLostMessage {
  type: 'gpu-lost'
  message: string
}

/** The worker moved to another provider by itself, after a GPU error. */
export interface WorkerProviderMessage {
  type: 'provider'
  provider: string
}

export type WorkerOutMessage =
  | WorkerProgressMessage
  | WorkerCompleteMessage
  | WorkerErrorMessage
  | WorkerReadyMessage
  | WorkerLoadMessage
  | WorkerGpuStartMessage
  | WorkerGpuLostMessage
  | WorkerProviderMessage

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const N_FFT = 6144 // Standard MDX FFT size
const HOP_LENGTH = 1024
const MODEL_BINS = 3072 // Model expects exactly 3072 frequency bins
const ZERO_BINS = 3 // zero first N frequency bins before ONNX

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

let session: InferenceSession | null = null
let ort: typeof OrtModule | null = null
let cancelled = false
let destroying = false

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

let activeProviders: string[] = []
let currentModelPath = ''

async function releaseSession(
  sessionToRelease: InferenceSession | null,
): Promise<void> {
  if (!sessionToRelease) return

  try {
    await sessionToRelease.release()
  } catch (err) {
    console.error('[vocal-separator] Failed to release session:', err)
  }
}

async function releaseActiveSession(): Promise<void> {
  const activeSession = session
  session = null
  await releaseSession(activeSession)
}

function assertWorkerActive(): void {
  if (destroying) {
    throw new DOMException('Vocal separator worker is closing', 'AbortError')
  }
}

let gpuWatched = false

/**
 * Hand ORT an adapter whose device reports its own loss. A GPU process that
 * crashes or hangs mid-setup can leave ORT's promises unsettled for good, so
 * the loss has to reach the main thread directly. False when the browser
 * offers no adapter.
 */
async function watchGpuDevice(ortModule: typeof OrtModule): Promise<boolean> {
  if (gpuWatched) return true
  let adapter: GPUAdapter | null
  try {
    adapter = await navigator.gpu.requestAdapter()
  } catch {
    return false
  }
  if (adapter === null) return false

  const requestDevice = adapter.requestDevice.bind(adapter)
  adapter.requestDevice = async (descriptor?: GPUDeviceDescriptor) => {
    const device = await requestDevice(descriptor)
    void device.lost.then((info) => {
      // 'destroyed' is our own release, not a failure.
      if (info.reason === 'destroyed') return
      postMessage({
        type: 'gpu-lost',
        message: info.message,
      } satisfies WorkerOutMessage)
    })
    return device
  }
  ortModule.env.webgpu.adapter = adapter
  gpuWatched = true
  return true
}

async function loadModel(
  modelPath: string,
  forceWebGpu?: boolean,
): Promise<void> {
  currentModelPath = modelPath
  // Try IndexedDB cache first
  let buffer = await getCachedModel(modelPath)

  if (!buffer) {
    // Fetch from server
    buffer = await downloadModel(modelPath, (part) =>
      postMessage({ type: 'load', part } satisfies WorkerOutMessage),
    )
    // Cache for next time
    try {
      await setCachedModel(modelPath, buffer)
    } catch {
      // IndexedDB may be unavailable — non-fatal
    }
  }

  // Asked for at every setup: a song whose graphics card fails goes on with
  // the processor, in this worker, and then the smaller engine will do.
  ort = await loadSplitterEngine(forceWebGpu === true && 'gpu' in navigator)

  // If activeProviders is already set to wasm (due to fallback), don't reset it
  if (activeProviders.length === 0 || activeProviders[0] !== 'wasm') {
    activeProviders = []

    if (forceWebGpu === true) {
      if (typeof navigator !== 'undefined' && 'gpu' in navigator) {
        activeProviders.push('webgpu')
      }
    }
    activeProviders.push('wasm')
    if (IS_DEV) {
      const uaData = (navigator as unknown as Record<string, unknown>)
        .userAgentData as { mobile?: boolean } | undefined
      console.log('[vocal-separator] provider detection:', {
        uaPrefix: navigator.userAgent.slice(0, 80),
        maxTouchPoints: navigator.maxTouchPoints,
        userAgentDataMobile: uaData?.mobile,
        forceWebGpu,
        providers: activeProviders.join(','),
      })
    }
  }

  if (activeProviders.includes('webgpu')) {
    // From here the main thread holds the GPU to a time limit.
    postMessage({ type: 'gpu-start' } satisfies WorkerOutMessage)
    if (!(await watchGpuDevice(ort))) {
      activeProviders = ['wasm']
      postMessage({
        type: 'provider',
        provider: 'wasm',
      } satisfies WorkerOutMessage)
    }
  }

  assertWorkerActive()
  await releaseActiveSession()
  assertWorkerActive()

  try {
    session = await ort.InferenceSession.create(buffer, {
      executionProviders: activeProviders,
      freeDimensionOverrides: {
        batch_size: 1, // Prevent WebGPU from allocating excessive memory for dynamic batch dimensions
      },
    })
  } catch (err) {
    if (activeProviders.includes('webgpu')) {
      assertWorkerActive()
      console.warn(
        '[vocal-separator] WebGPU session creation failed, falling back to WASM...',
        err,
      )
      activeProviders = ['wasm']
      postMessage({
        type: 'provider',
        provider: 'wasm',
      } satisfies WorkerOutMessage)
      session = await ort.InferenceSession.create(buffer, {
        executionProviders: activeProviders,
        freeDimensionOverrides: {
          batch_size: 1,
        },
      })
    } else {
      throw err
    }
  }

  if (destroying) {
    await releaseActiveSession()
    assertWorkerActive()
  }
}

function processStftForModel(
  stftData: Float32Array,
  nFreq: number,
  nFrames: number,
): Float32Array {
  // Zero the first ZERO_BINS frequency bins
  for (let frame = 0; frame < nFrames; frame++) {
    for (let f = 0; f < ZERO_BINS && f < nFreq; f++) {
      const idx = frame * nFreq * 2 + f * 2
      stftData[idx] = 0 // real
      stftData[idx + 1] = 0 // imag
    }
  }
  return stftData
}

function createModelInput(
  stftData: Float32Array,
  nFreq: number,
  nFrames: number,
): Float32Array {
  // Model expects [1, 4, MODEL_BINS, nFrames] where 4 = stereo × (real+imag)
  // PyTorch STFT concatenation is typically torch.cat([X.real, X.imag], dim=1)
  // For stereo (C=2), this yields: [Left_Real, Right_Real, Left_Imag, Right_Imag]
  // We produce mono → duplicate for left/right channels
  const totalBins = MODEL_BINS * nFrames
  const output = new Float32Array(4 * totalBins)

  // Channel 0: Left Real
  // Channel 1: Right Real
  // Channel 2: Left Imag
  // Channel 3: Right Imag
  for (let frame = 0; frame < nFrames; frame++) {
    for (let f = 0; f < MODEL_BINS; f++) {
      const srcIdx = frame * nFreq * 2 + f * 2
      const dstBase = f * nFrames + frame
      const real = stftData[srcIdx]
      const imag = stftData[srcIdx + 1]
      output[0 * totalBins + dstBase] = real // Left Real
      output[1 * totalBins + dstBase] = real // Right Real
      output[2 * totalBins + dstBase] = imag // Left Imag
      output[3 * totalBins + dstBase] = imag // Right Imag
    }
  }
  return output
}

async function runInference(
  stftData: Float32Array,
  nFreq: number,
  nFrames: number,
): Promise<Float32Array> {
  if (!ort || !session) throw new Error('Model not initialized')

  const inputData = createModelInput(stftData, nFreq, nFrames)
  const tensor = new ort.Tensor('float32', inputData, [
    1,
    4,
    MODEL_BINS,
    nFrames,
  ])

  const feeds: Record<string, Tensor> = {}
  // The ONNX model has a single input — use the first input name
  const inputName = session.inputNames[0]
  if (!inputName) throw new Error('Model has no inputs')
  feeds[inputName] = tensor

  try {
    const results = await session.run(feeds)
    const outputName = session.outputNames[0]
    if (!outputName) throw new Error('Model has no outputs')
    const output = results[outputName]
    return new Float32Array(output.data as Float32Array)
  } catch (err) {
    if (activeProviders.includes('webgpu')) {
      console.warn('WebGPU inference failed, falling back to wasm...', err)
      activeProviders = ['wasm']
      throw new Error('WEBGPU_CRASH')
    }
    console.error('ONNX inference failed:', err)
    throw err
  }
}

function modelOutputToStft(
  modelOutput: Float32Array,
  nFreq: number,
  nFrames: number,
): Float32Array {
  // Model outputs [1, 4, MODEL_BINS, nFrames] mapped as [Left_R, Right_R, Left_I, Right_I]
  // Average both stereo channels for mono reconstruction.
  const totalBins = MODEL_BINS * nFrames
  const result = new Float32Array(nFreq * nFrames * 2)

  for (let frame = 0; frame < nFrames; frame++) {
    for (let f = 0; f < MODEL_BINS; f++) {
      const srcBase = f * nFrames + frame
      const dstIdx = frame * nFreq * 2 + f * 2
      result[dstIdx] =
        (modelOutput[0 * totalBins + srcBase] +
          modelOutput[1 * totalBins + srcBase]) /
        2
      result[dstIdx + 1] =
        (modelOutput[2 * totalBins + srcBase] +
          modelOutput[3 * totalBins + srcBase]) /
        2
    }
  }
  return result
}

function subtractStft(
  originalStft: Float32Array,
  instrStft: Float32Array,
): { instrumental: Float32Array; vocal: Float32Array } {
  // The model output IS the instrumental stem. Vocal = Original - Instrumental
  // in the complex STFT domain. This avoids the phase artifacts that occur
  // when subtracting after separate iSTFT round-trips.
  const len = originalStft.length
  const instrumental = new Float32Array(len)
  const vocal = new Float32Array(len)

  for (let i = 0; i < len; i += 2) {
    const origR = originalStft[i]
    const origI = originalStft[i + 1]
    const instrR = instrStft[i]
    const instrI = instrStft[i + 1]

    instrumental[i] = instrR
    instrumental[i + 1] = instrI
    vocal[i] = origR - instrR
    vocal[i + 1] = origI - instrI
  }

  return { instrumental, vocal }
}

// ---------------------------------------------------------------------------
// Main processing
// ---------------------------------------------------------------------------

async function processChunk(
  audioChunk: Float32Array,
): Promise<{ instrumental: Float32Array; vocals: Float32Array }> {
  // STFT → save copy → zero bins → ONNX → instrument STFT → subtract → iSTFT both
  const stft = stftForward(audioChunk, N_FFT, HOP_LENGTH)
  const originalStft = new Float32Array(stft.data)
  processStftForModel(stft.data, stft.nFreq, stft.nFrames)
  const modelOutput = await runInference(stft.data, stft.nFreq, stft.nFrames)
  const instrStft = modelOutputToStft(modelOutput, stft.nFreq, stft.nFrames)

  const { instrumental, vocal: vocals } = subtractStft(originalStft, instrStft)

  const stftParams = {
    nFreq: stft.nFreq,
    nFrames: stft.nFrames,
    nFft: N_FFT,
    hopLength: HOP_LENGTH,
  }
  return {
    instrumental: stftInverse(
      { data: instrumental, ...stftParams },
      audioChunk.length,
    ),
    vocals: stftInverse({ data: vocals, ...stftParams }, audioChunk.length),
  }
}

async function separate(
  audio: Float32Array,
  sampleRate: number,
  requestId: number,
): Promise<void> {
  cancelled = false

  // Compute chunk ranges
  const ranges = computeChunkRanges(audio.length, UVR_CHUNK_CONFIG)
  const numChunks = ranges.length

  // Pad audio so chunks cover the full length
  const totalPadded =
    (numChunks - 1) * UVR_CHUNK_CONFIG.genSize + UVR_CHUNK_CONFIG.chunkSize
  const padded = new Float32Array(totalPadded)
  padded.set(audio)

  const instrChunks: Float32Array[] = []
  const vocalChunks: Float32Array[] = []

  for (let ci = 0; ci < numChunks; ci++) {
    if (cancelled) {
      postMessage({
        type: 'error',
        requestId,
        message: 'Cancelled',
      } satisfies WorkerOutMessage)
      return
    }

    const { start, end } = ranges[ci]
    const chunk = padded.slice(start, end)

    try {
      const { instrumental, vocals } = await processChunk(chunk)
      instrChunks.push(instrumental)
      vocalChunks.push(vocals)
    } catch (err) {
      if (err instanceof Error && err.message === 'WEBGPU_CRASH') {
        // Fallback to wasm and retry the chunk
        postMessage({
          type: 'provider',
          provider: 'wasm',
        } satisfies WorkerOutMessage)
        await loadModel(currentModelPath)
        const { instrumental, vocals } = await processChunk(chunk)
        instrChunks.push(instrumental)
        vocalChunks.push(vocals)
      } else {
        throw err
      }
    }

    const pct = Math.round(((ci + 1) / numChunks) * 100)
    postMessage({ type: 'progress', pct, requestId } satisfies WorkerOutMessage)
  }

  // Overlap-add all chunks
  const instrumental = overlapAdd(instrChunks, audio.length, UVR_CHUNK_CONFIG)
  const vocals = overlapAdd(vocalChunks, audio.length, UVR_CHUNK_CONFIG)

  // Transfer buffers to main thread (zero-copy)
  const vocalsBuf = vocals.buffer
  const instrBuf = instrumental.buffer

  postMessage(
    {
      type: 'complete',
      requestId,
      vocals: new Float32Array(vocalsBuf),
      instrumental: new Float32Array(instrBuf),
      metadata: {
        durationSec: audio.length / sampleRate,
        sampleRate,
        numChunks,
        provider: activeProviders[0],
      },
    } satisfies WorkerOutMessage,
    // Transfer ownership of the buffers
    [vocalsBuf, instrBuf],
  )
}

// ---------------------------------------------------------------------------
// Message handler
// ---------------------------------------------------------------------------

self.onmessage = async (e: MessageEvent<WorkerInMessage>) => {
  const msg = e.data

  switch (msg.type) {
    case 'init': {
      try {
        await loadModel(msg.modelPath, msg.forceWebGpu)
        postMessage({
          type: 'ready',
          provider: activeProviders[0],
        } satisfies WorkerOutMessage)
      } catch (err) {
        console.error('[vocal-separator] setup failed:', err)
        postMessage({
          type: 'error',
          requestId: -1,
          message: splitterSetupFailure(err),
        } satisfies WorkerOutMessage)
      }
      break
    }

    case 'separate': {
      try {
        await separate(msg.audio, msg.sampleRate, msg.requestId)
      } catch (err) {
        postMessage({
          type: 'error',
          requestId: msg.requestId,
          message: err instanceof Error ? err.message : String(err),
        } satisfies WorkerOutMessage)
      }
      break
    }

    case 'cancel': {
      cancelled = true
      break
    }

    case 'destroy': {
      cancelled = true
      destroying = true
      await releaseActiveSession()
      self.close()
      break
    }
  }
}
