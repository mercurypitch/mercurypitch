// ============================================================
// UVR Processing Pipeline — Unified abstraction over:
//   • Server mode  → upload → poll /status → download stems
//   • Local mode   → VocalSeparator (ONNX in Web Worker)
// ============================================================

import { createEffect, createRoot } from 'solid-js'
import { ensurePersistentStorage } from '@/db/persistent-storage'
import { deleteStemBlobById, saveStemBlobDurable, } from '@/db/services/uvr-service'
import { SONG_NEEDS_SERVER } from '@/lib/song-needs-server.messages'
import { experimentalFeatureOn } from '@/stores/experimental-features-store'
import type { UvrProcessingMode, UvrSession } from '@/stores/uvr-store'
import { clearUvrSessionApiId, getUvrSession, setFinalizingUvrSession, setUvrModelError, setUvrModelStatus, setUvrSessionApiIdDurable, setUvrSessionChunkCount, setUvrSessionProvider, showUvrModelNotice, updateUvrSessionProgress, uvrForceWebGpu, } from '@/stores/uvr-store'
import { computeChunkRanges, UVR_CHUNK_CONFIG } from './audio-chunker'
import { audioDurationSecs } from './audio-duration'

export { audioDurationSecs } from './audio-duration'
import { UVR_MODEL_PATH } from './defaults'
import { deviceNoun } from './device-noun'
import { IS_NATIVE_BUILD } from './native-build'
import { splitsHere } from './splits-here'
import type { OutputFile, UploadProgress } from './uvr-api'
import { DEFAULT_PROCESS_REQUEST, deleteSession, getOutputFile, KEEP_POLLING, pollForCompletion, processAudio, TerminalPollError, } from './uvr-api'
import { RunReplaced } from './uvr-run-replaced'
import { VocalSeparator } from './vocal-separator'
import type { LyricsLines, WordTimesLine } from './word-times-contract'
import type * as WordTimesSong from './word-times-song'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ProcessingCallbacks {
  onProgress: (pct: number) => void
  // May be async — the pipeline awaits it so the whole run (including the
  // caller's durable session-record write) finishes before it resolves.
  onComplete: (result: ProcessingResult) => void | Promise<void>
  onError: (message: string) => void
}

/** Our server has one of the two parts, and the other is not coming. */
const HALF_A_SONG_MESSAGE =
  'Our servers have only part of this song. Separating it again costs credits.'
/** How long the second part may come after the first. The server lists a song
 *  from its storage while the parts are still being put there, one by one
 *  (the same wait as EMPTY_SPLIT_LISTING_PATIENCE_MS). */
const HALF_A_SONG_PATIENCE_MS = 90_000
/** MONEY: the song is separated and paid for; another try only fetches it. */
export const STEMS_NOT_DOWNLOADED_MESSAGE =
  'Your song is ready, but its download stopped. Try again: it uses no second credit.'

export interface ProcessingResult {
  outputs: UvrSession['outputs']
  stemMeta: Record<string, { duration?: number; size?: number }>
}

// ---------------------------------------------------------------------------
// Singleton separator (lazy init)
// ---------------------------------------------------------------------------

let separator: VocalSeparator | null = null

async function getSeparator(): Promise<VocalSeparator> {
  // The one way to a separator, so no page loads one where it can't work.
  if (!splitsHere())
    throw new Error(
      IS_NATIVE_BUILD
        ? 'This build separates no songs.'
        : SONG_NEEDS_SERVER.why(deviceNoun()),
    )
  // Capture a local reference. setUvrModelStatus() below is a store write that
  // can synchronously run reactive effects (e.g. UvrPanel's server-mode
  // cleanup effect), and one of those may call destroyPipeline() → null the
  // module-level `separator`. Dereferencing the module var after the write
  // would then crash ("can't access property initialize, <sep> is null"), so
  // everything past this point uses the stable local `sep`.
  let sep = separator
  if (sep === null) {
    sep = new VocalSeparator()
    sep.onNotice = (message) => showUvrModelNotice(message)
    separator = sep
  }

  // If already ready or currently processing, return as is.
  if (sep.status === 'ready' || sep.status === 'processing') {
    return sep
  }

  // If idle, error, or already initializing, call initialize().
  // VocalSeparator.initialize handles waiting for the promise if already initializing.
  setUvrModelStatus('loading')
  setUvrModelError('')

  try {
    const forceWebGpu = uvrForceWebGpu()
    await sep.initialize(UVR_MODEL_PATH, forceWebGpu)
    setUvrModelStatus('ready')
    return sep
  } catch (err) {
    setUvrModelStatus('error')
    const msg = err instanceof Error ? err.message : String(err)
    setUvrModelError(msg)
    throw err
  }
}

export function getActiveProvider(): string | null {
  return separator?.provider ?? null
}

// ---------------------------------------------------------------------------
// Local helpers
// ---------------------------------------------------------------------------

function float32ToWavBlob(audio: Float32Array, sampleRate: number): Blob {
  const bitsPerSample = 16
  const byteRate = sampleRate * (bitsPerSample / 8)
  const blockAlign = bitsPerSample / 8
  const dataSize = audio.length * blockAlign
  const buffer = new ArrayBuffer(44 + dataSize)
  const view = new DataView(buffer)

  const writeStr = (o: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i))
  }
  writeStr(0, 'RIFF')
  view.setUint32(4, 36 + dataSize, true)
  writeStr(8, 'WAVE')
  writeStr(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, byteRate, true)
  view.setUint16(32, blockAlign, true)
  view.setUint16(34, bitsPerSample, true)
  writeStr(36, 'data')
  view.setUint32(40, dataSize, true)

  for (let i = 0; i < audio.length; i++) {
    const s = Math.max(-1, Math.min(1, audio[i]))
    view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true)
  }
  return new Blob([buffer], { type: 'audio/wav' })
}

/**
 * Whether the song was deleted while it was being separated. Nothing of such
 * a song is fetched or kept: its session is gone, so no screen would list its
 * stems, and only the next "Delete all songs" would remove them.
 */
const isDeleted = (sessionId: string): boolean =>
  getUvrSession(sessionId) === undefined

/** Deleted, or cancelled on a screen that holds no signal of this run. */
const isGivenUp = (sessionId: string): boolean =>
  isDeleted(sessionId) || getUvrSession(sessionId)?.status === 'cancelled'

/** Take back what a run saved of a song that does not complete. */
async function dropStems(
  ids: ReadonlyArray<string | undefined>,
): Promise<void> {
  for (const id of ids) {
    if (id !== undefined) await deleteStemBlobById(id)
  }
}

async function processLocal(
  file: File,
  sessionId: string,
  callbacks: ProcessingCallbacks,
  signal?: AbortSignal,
): Promise<void> {
  const startTime = Date.now()
  const sep = await getSeparator()
  if (signal?.aborted ?? false) {
    throw new DOMException('Processing cancelled', 'AbortError')
  }

  // Decode audio
  const ctx = new AudioContext()
  let audioBuffer: AudioBuffer
  try {
    audioBuffer = await ctx.decodeAudioData(await file.arrayBuffer())
  } finally {
    ctx.close()
  }
  if (signal?.aborted ?? false) {
    throw new DOMException('Processing cancelled', 'AbortError')
  }

  // Mono mixdown
  const audio = new Float32Array(audioBuffer.length)
  if (audioBuffer.numberOfChannels > 1) {
    for (let ch = 0; ch < audioBuffer.numberOfChannels; ch++) {
      const chData = audioBuffer.getChannelData(ch)
      for (let i = 0; i < audioBuffer.length; i++) audio[i] += chData[i]
    }
    const scale = 1 / audioBuffer.numberOfChannels
    for (let i = 0; i < audio.length; i++) audio[i] *= scale
  } else {
    audio.set(audioBuffer.getChannelData(0))
  }

  if (
    sep.provider !== undefined &&
    sep.provider !== null &&
    sep.provider !== ''
  )
    setUvrSessionProvider(sessionId, sep.provider)

  // Store chunk count for UI
  setUvrSessionChunkCount(
    sessionId,
    computeChunkRanges(audio.length, UVR_CHUNK_CONFIG).length,
  )

  sep.onProgress = (pct) => {
    const elapsed = Date.now() - startTime
    updateUvrSessionProgress(sessionId, pct, elapsed)
    callbacks.onProgress(pct)
  }

  const result = await sep.separate(audio, audioBuffer.sampleRate)
  if (isDeleted(sessionId)) return

  const vocalBlob = float32ToWavBlob(result.vocals, result.sampleRate)
  const instrBlob = float32ToWavBlob(result.instrumental, result.sampleRate)

  // Stems are separated — persist them durably BEFORE reporting complete, so a
  // reload can never leave a "completed" session with no local audio.
  setFinalizingUvrSession(sessionId)
  const [vocalRes, instrRes] = await Promise.all([
    saveStemBlobDurable(
      sessionId,
      'vocal',
      vocalBlob,
      `${file.name}_vocal.wav`,
    ),
    saveStemBlobDurable(
      sessionId,
      'instrumental',
      instrBlob,
      `${file.name}_instrumental.wav`,
    ),
  ])
  const deleted = isDeleted(sessionId)
  if (deleted || !vocalRes.ok || !instrRes.ok) {
    await dropStems([vocalRes.value, instrRes.value])
    if (deleted) return
    callbacks.onError(
      vocalRes.quotaExceeded || instrRes.quotaExceeded
        ? 'Storage is full. Free up space and try again.'
        : 'Could not save the separated stems. Please try again.',
    )
    return
  }

  await callbacks.onComplete({
    outputs: {
      vocal: URL.createObjectURL(vocalBlob),
      instrumental: URL.createObjectURL(instrBlob),
    },
    stemMeta: {
      vocal: { duration: result.durationSec, size: vocalBlob.size },
      instrumental: { duration: result.durationSec, size: instrBlob.size },
    },
  })

  if (
    sep.provider !== undefined &&
    sep.provider !== null &&
    sep.provider !== ''
  ) {
    setUvrSessionProvider(sessionId, sep.provider)
  }
}

// ---------------------------------------------------------------------------
// Server helpers
// ---------------------------------------------------------------------------

// Duration-scaled ETA per model, plus fixed overhead. Divisors from the
// 2026-07-06 11-song RTX-4090 measurements (handler wall vs song length):
// RoFormer ran ~10-16x realtime, MDX ~7-9x — 8 and 7 keep a safety margin
// so the bar under-promises rather than stalls at 95%. Keys match the
// server model registry (runpod/handler.py); unknown models use the
// roformer profile.
const SERVER_ETA_PROFILES: Record<
  string,
  { realtimeDivisor: number; capSecs: number }
> = {
  mdx: { realtimeDivisor: 7, capSecs: 240 },
  roformer: { realtimeDivisor: 8, capSecs: 300 },
  karaoke: { realtimeDivisor: 8, capSecs: 300 },
  ensemble: { realtimeDivisor: 4, capSecs: 480 },
}

/**
 * The code for word times, asked for once: with this file as soon as the
 * `word-times` switch is on, not when a song is sent. A tab that outlived a
 * deploy would miss it then, and a missing file reloads the page
 * (chunk-load-recovery.ts), in the middle of a paid upload. Nor is it asked
 * for offline, where the same reload would meet the singer at the start.
 * Without the file a song is separated as ever.
 */
let wordTimesCode: Promise<typeof WordTimesSong | undefined> | undefined

function loadWordTimesCode(): Promise<typeof WordTimesSong | undefined> {
  wordTimesCode ??= import('./word-times-song').catch((error: unknown) => {
    console.warn('[uvr] no word times until the next visit:', error)
    return undefined
  })
  return wordTimesCode
}
queueMicrotask(() => {
  createRoot(() => {
    createEffect(() => {
      if (experimentalFeatureOn('word-times') && navigator.onLine) {
        void loadWordTimesCode()
      }
    })
  })
})

/** How long a song's upload may wait for its lyrics. */
const LYRICS_WAIT_MS = 8_000

/** The lyrics to send along, which the server times word by word. Nothing in
 *  here fails a separation, or holds it up for longer than LYRICS_WAIT_MS. */
async function lyricsToSend(
  sessionId: string,
  file: File,
  signal?: AbortSignal,
): Promise<LyricsLines | undefined> {
  if (!experimentalFeatureOn('word-times')) return undefined
  const ctrl = new AbortController()
  const stop = () => ctrl.abort()
  const timer = setTimeout(stop, LYRICS_WAIT_MS)
  signal?.addEventListener('abort', stop, { once: true })
  const stopped = new Promise<undefined>((resolve) => {
    ctrl.signal.addEventListener('abort', () => resolve(undefined))
  })
  // Only what is there: see loadWordTimesCode.
  const look = async () =>
    (await wordTimesCode)?.lyricsForJob(sessionId, file, ctrl.signal)
  try {
    return await Promise.race([look(), stopped])
  } catch (error) {
    console.warn('[uvr] separating without lyrics:', error)
    return undefined
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', stop)
  }
}

/** Keep the word times a job brought back with the song's lyrics. The song
 *  is separated either way, and plays with its lyrics as they were. */
async function keepWordTimes(
  sessionId: string,
  lines: readonly WordTimesLine[] | undefined,
): Promise<void> {
  if (lines === undefined) return
  try {
    await (await loadWordTimesCode())?.addWordTimes(sessionId, lines)
  } catch (error) {
    console.warn('[uvr] word times not kept:', error)
  }
}

// Jobs currently being polled (keyed by the RunPod apiSessionId → last tick
// timestamp), so an auto-resume on load and a foreground/online re-kick can't
// run two poll loops against the same job at once. Entries EXPIRE when the
// loop stops ticking (a hung await, a killed timer chain): otherwise a dead
// loop would block every re-kick forever and the session would sit at "still
// separating" until a full page reload — the exact stuck state this guards
// against. Cleared when the poll settles.
const activeServerPolls = new Map<string, number>()
const POLL_LIVENESS_MS = 120_000

function renewServerPoll(apiSessionId: string): void {
  activeServerPolls.set(apiSessionId, Date.now())
}

/** Whether a LIVE poll loop is already running for this RunPod job. A loop
 *  that hasn't ticked for POLL_LIVENESS_MS is treated as dead so a
 *  foreground/online re-kick can take the job over. */
export function isServerPollActive(apiSessionId: string): boolean {
  const lastTick = activeServerPolls.get(apiSessionId)
  if (lastTick === undefined) return false
  if (Date.now() - lastTick > POLL_LIVENESS_MS) {
    activeServerPolls.delete(apiSessionId)
    return false
  }
  return true
}

/** Ends the poll of a job, and the download of its stems, at once. */
const pollStops = new Map<string, () => void>()
/** Call-offs on their way to the server. */
const callOffs = new Map<string, Promise<void>>()

/** Resolves once the server has been told, or could not be. Until then its
 *  answer about the job is an old one. */
export async function serverJobCalledOff(apiSessionId: string): Promise<void> {
  await callOffs.get(apiSessionId)
}

/** Jobs whose last answer said that they wait or work. */
const unfinishedJobs = new Set<string>()

/** Whether the server has said, in this page, that it is still at the job. */
export function isServerJobUnfinished(apiSessionId: string): boolean {
  return unfinishedJobs.has(apiSessionId)
}

/** Pauses before a stem's second and third download. */
const STEM_RETRY_MS = [1_000, 3_000]
/** A download that brought nothing for this long has stalled. */
const STEM_SILENCE_MS = 120_000
/** A stem is up to 85 MB. What has come is handed to the browser in parts of
 *  this size, which it can keep outside a phone's small memory. */
const STEM_PART_BYTES = 8_000_000

/** A file's bytes as they come, with a word about each piece. */
async function readStem(resp: Response, onPiece: () => void): Promise<Blob> {
  // Where the answer can't be read in pieces, it is read whole.
  if (!resp.body) return resp.blob()
  const reader = resp.body.getReader()
  const parts: Blob[] = []
  let pieces: BlobPart[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    pieces.push(value)
    size += value.byteLength
    if (size >= STEM_PART_BYTES) {
      parts.push(new Blob(pieces))
      pieces = []
      size = 0
    }
    onPiece()
  }
  return new Blob([...parts, ...pieces], {
    type: resp.headers.get('content-type') ?? '',
  })
}

/**
 * One stem from the server. The connection is often only just back when the
 * song is ready, and the song is paid for, so one that breaks off is asked
 * for again. A slow line may take as long as it needs; only silence ends a
 * download, which would otherwise hold the song at "saving" until a reload.
 *
 * MONEY. No answer here ends the paid job, a 404 included: our server also
 * sends one while its storage is away for a moment. Whether a song has expired
 * is for its status to say, which the next try asks first.
 */
async function downloadStem(
  apiSessionId: string,
  path: string,
  /** Ends with a cancel: the song is free for the next try at once. */
  cancel?: AbortSignal,
): Promise<Blob> {
  for (let attempt = 0; ; attempt += 1) {
    cancel?.throwIfAborted()
    const ctrl = new AbortController()
    const giveUp = () => ctrl.abort()
    cancel?.addEventListener('abort', giveUp)
    let silence = setTimeout(giveUp, STEM_SILENCE_MS)
    try {
      const resp = await getOutputFile(apiSessionId, path, ctrl.signal)
      if (!resp.ok) throw new Error(`stem download: ${resp.status}`)
      return await readStem(resp, () => {
        clearTimeout(silence)
        silence = setTimeout(giveUp, STEM_SILENCE_MS)
        renewServerPoll(apiSessionId)
      })
    } catch (err) {
      // One that stalled for two minutes is not worth two more.
      if (ctrl.signal.aborted || attempt >= STEM_RETRY_MS.length) throw err
      renewServerPoll(apiSessionId)
      await new Promise((again) => setTimeout(again, STEM_RETRY_MS[attempt]))
    } finally {
      clearTimeout(silence)
      cancel?.removeEventListener('abort', giveUp)
    }
  }
}

/**
 * Poll a submitted RunPod job to completion, then download + durably persist
 * its stems. Shared by a fresh submit (processServer) and a reload/foreground
 * re-attach (resumeServerSession) — the re-attach path is what makes a job that
 * finished while the client was backgrounded recoverable for free, instead of
 * orphaned and re-charged.
 */
async function pollAndPersistServer(
  sessionId: string,
  apiSessionId: string,
  callbacks: ProcessingCallbacks,
  estimatedSecs?: number,
  cancel?: AbortSignal,
): Promise<void> {
  if (isServerPollActive(apiSessionId)) return
  renewServerPoll(apiSessionId)
  const run = new AbortController()
  const { signal } = run
  const stop = () => run.abort()
  if (cancel?.aborted === true) stop()
  cancel?.addEventListener('abort', stop, { once: true })
  pollStops.set(apiSessionId, stop)

  const startTime = Date.now()
  // Deleted, or cancelled while an answer or the stems were on their way.
  const unwanted = () => isDeleted(sessionId) || signal.aborted
  let halfSince: number | null = null

  try {
    await pollForCompletion(
      apiSessionId,
      (progress, indeterminate, phase) => {
        renewServerPoll(apiSessionId)
        unfinishedJobs.add(apiSessionId)
        halfSince = null
        const elapsed = Date.now() - startTime
        updateUvrSessionProgress(
          sessionId,
          progress,
          elapsed,
          indeterminate,
          phase,
        )
        callbacks.onProgress(progress)
      },
      async (files: OutputFile[], wordTimes) => {
        if (unwanted()) return undefined
        const both = (['vocal', 'instrumental'] as const).every((stem) =>
          files.some((f) => f.stem === stem),
        )
        if (!both) {
          halfSince ??= Date.now()
          // Thrown, the job is given up: no further try would bring the rest.
          if (Date.now() - halfSince >= HALF_A_SONG_PATIENCE_MS)
            throw new Error(HALF_A_SONG_MESSAGE)
          renewServerPoll(apiSessionId)
          return KEEP_POLLING
        }
        unfinishedJobs.delete(apiSessionId)
        // The completed status arrives without a progress tick, and the stem
        // downloads below can legitimately run toward their 120s deadlines —
        // renew ownership here so a foreground re-kick can't start a second
        // download pass mid-way.
        renewServerPoll(apiSessionId)
        const outputs: UvrSession['outputs'] = {}
        const meta: Record<string, { duration?: number; size?: number }> = {}

        // Stems live on the server only temporarily — its output / presigned R2
        // link expire within hours — so download + persist each durably BEFORE
        // reporting complete. The local blob is what the mixer re-hydrates from
        // on every load; the server URL is a same-session fallback that will 404
        // later, so we only keep it when the durable save fails.
        setFinalizingUvrSession(sessionId)
        const saved = new Map<string, string | undefined>()
        let quotaHit = false
        let arrived = true
        await Promise.all(
          files.map(async (f) => {
            if (f.stem !== 'vocal' && f.stem !== 'instrumental') return
            meta[f.stem] = { duration: f.duration, size: f.size }
            try {
              const blob = await downloadStem(apiSessionId, f.path, signal)
              if (!signal.aborted) renewServerPoll(apiSessionId)
              const res = await saveStemBlobDurable(
                sessionId,
                f.stem,
                blob,
                f.filename,
              )
              if (res.ok) {
                saved.set(f.stem, res.value)
                outputs[f.stem] = URL.createObjectURL(blob)
              } else {
                if (res.quotaExceeded) quotaHit = true
                outputs[f.stem] = f.path
              }
            } catch (err) {
              console.error('[uvr] stem download/persist failed:', f.stem, err)
              arrived = false
              outputs[f.stem] = f.path
            }
          }),
        )

        const dropped = unwanted()
        if (dropped || !saved.has('vocal') || !saved.has('instrumental')) {
          // A song is both stems. With either one missing on this device a
          // "completed" session is a ready song that cannot play once the
          // server URL expires, and a failed save keeps the job: the import
          // queue collects it again for free. The stem that did land goes
          // too, or the next try would save it a second time, on a device
          // that may be full.
          await dropStems([...saved.values()])
          if (dropped) return undefined
          callbacks.onError(
            quotaHit
              ? 'Storage is full. Free up space and try again.'
              : !arrived
                ? STEMS_NOT_DOWNLOADED_MESSAGE
                : 'Could not save the separated stems locally. Please try again.',
          )
          return undefined
        }

        // Before the song counts as done, so the stage opens with them.
        await keepWordTimes(sessionId, wordTimes)
        await callbacks.onComplete({ outputs, stemMeta: meta })
        return undefined
      },
      callbacks.onError,
      1000,
      signal,
      estimatedSecs,
    )
  } catch (err) {
    // Server-confirmed dead job (failed / expired, or a completion-handler
    // throw): drop its RunPod id so the recovery UI stops offering a hopeless
    // re-attach. Transient/network rejections keep the id — the job may still
    // be alive and recover on the next foreground/online re-kick.
    if (err instanceof TerminalPollError) clearUvrSessionApiId(sessionId)
    throw err
  } finally {
    cancel?.removeEventListener('abort', stop)
    pollStops.delete(apiSessionId)
    activeServerPolls.delete(apiSessionId)
    unfinishedJobs.delete(apiSessionId)
  }
}

/** The last run that was started for a song. */
const latestRun = new Map<string, object>()

async function processServer(
  file: File,
  sessionId: string,
  callbacks: ProcessingCallbacks,
  model?: string,
  signal?: AbortSignal,
  onUploadProgress?: UploadProgress,
): Promise<void> {
  // Server mode targets the metered RunPod GPU tier. The worker rejects an
  // unconfigured tier instead of falling through to unmetered container work.
  const requestedModel = model ?? DEFAULT_PROCESS_REQUEST.model ?? 'roformer'
  const eta =
    SERVER_ETA_PROFILES[requestedModel] ?? SERVER_ETA_PROFILES.roformer
  const wanted = !isGivenUp(sessionId)
  const run = {}
  latestRun.set(sessionId, run)
  /** Cancelled, and then asked for once more while this run went on. */
  const replaced = () => latestRun.get(sessionId) !== run
  const [durationSecs, lyricsLines] = await Promise.all([
    audioDurationSecs(file),
    lyricsToSend(sessionId, file, signal),
  ])
  if (signal?.aborted ?? false) {
    throw new DOMException('Processing cancelled', 'AbortError')
  }
  // Looking up the lyrics takes seconds: long enough to change one's mind, and
  // nothing has been sent or paid for yet.
  if (replaced()) throw new RunReplaced()
  if (wanted && isGivenUp(sessionId)) return
  const estimatedSecs =
    durationSecs !== null
      ? Math.min(
          eta.capSecs,
          Math.max(30, 20 + durationSecs / eta.realtimeDivisor),
        )
      : undefined

  const response = await processAudio(
    file,
    {
      ...DEFAULT_PROCESS_REQUEST,
      model: requestedModel,
      provider: 'runpod',
      // Long songs are priced by declared length (handler-verified);
      // a failed duration probe just omits it and songs past the base
      // window are rejected server-side as before.
      ...(durationSecs !== null ? { duration_seconds: durationSecs } : {}),
      ...(lyricsLines !== undefined ? { lyrics_lines: lyricsLines } : {}),
    },
    signal,
    onUploadProgress,
  )

  if (response.status !== 'processing') {
    throw new Error('Failed to start processing')
  }

  // Persist the RunPod job id DURABLY before polling. A full-page teardown (a
  // reload, or navigating to the standalone /karaoke entry via location.assign)
  // in the window before the first progress tick would otherwise lose the id,
  // stranding the job as unrecoverable and forcing a re-billed fresh
  // separation. Awaited so recovery is guaranteed once the job is submitted.
  const again = replaced()
  if (!again) await setUvrSessionApiIdDurable(sessionId, response.session_id)
  const stopped = signal?.aborted ?? false
  // MONEY. Given up while it was sent, on a screen that holds no signal of this
  // run: it still waits there, and is called off, so its credit comes back.
  if (again || (!stopped && wanted && isGivenUp(sessionId))) {
    cancelUvrPipeline('server', response.session_id)
    await serverJobCalledOff(response.session_id)
    throw again
      ? new RunReplaced()
      : new DOMException('Processing cancelled', 'AbortError')
  }
  if (stopped) {
    try {
      await deleteSession(response.session_id)
      clearUvrSessionApiId(sessionId)
    } catch {
      // Keep the persisted ID when cancellation is unconfirmed so the
      // existing job can still be recovered without another submission.
    }
    throw new DOMException('Processing cancelled', 'AbortError')
  }

  await pollAndPersistServer(
    sessionId,
    response.session_id,
    callbacks,
    estimatedSecs,
    signal,
  )
}

/**
 * Re-attach to an in-flight (or just-finished) RunPod job by its persisted
 * apiSessionId — no new job, no new debit. Used on load and on foreground to
 * recover a server separation whose client polling was lost to an iOS
 * app-switch or a page reload. Resolves once the job completes (stems
 * downloaded + persisted) or errors; a no-op if the job is already being
 * polled.
 */
export async function resumeServerSession(
  sessionId: string,
  apiSessionId: string,
  callbacks: ProcessingCallbacks,
  signal?: AbortSignal,
): Promise<void> {
  // Liveness-aware (NOT a bare .has): a poll loop that stopped ticking must
  // not block the re-attach — that was the stuck-until-reload state.
  if (isServerPollActive(apiSessionId)) return
  await pollAndPersistServer(
    sessionId,
    apiSessionId,
    callbacks,
    undefined,
    signal,
  )
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export async function preInitModel(): Promise<void> {
  await getSeparator()
}

export interface UvrPipelineOptions {
  /** Server-mode quality tier (registry name: 'roformer' | 'mdx' |
   *  'karaoke' | 'ensemble'). Omitted = the default request's model.
   *  Ignored in local mode (the on-device separator is MDX-only). */
  model?: string
  /** Cancels model preparation, upload, or polling for queue-owned runs. */
  signal?: AbortSignal
  /** How much of a server upload has been sent, from 0 to 1. Asking for it
   *  sends the upload with XMLHttpRequest (see processAudio). */
  onUploadProgress?: UploadProgress
}

export async function runUvrPipeline(
  file: File,
  sessionId: string,
  mode: UvrProcessingMode,
  callbacks: ProcessingCallbacks,
  options: UvrPipelineOptions = {},
): Promise<void> {
  if (mode === 'local') {
    await processLocal(file, sessionId, callbacks, options.signal)
  } else {
    await processServer(
      file,
      sessionId,
      callbacks,
      options.model,
      options.signal,
      options.onUploadProgress,
    )
  }
  // Request eviction protection only after stems have been saved
  // successfully. The web's request, with its "allow ... when prompted": the
  // app has no browser, and no prompt would ever come (review V2).
  if (!IS_NATIVE_BUILD) void ensurePersistentStorage()
}

export function cancelUvrPipeline(
  mode: UvrProcessingMode,
  apiSessionId?: string,
): void {
  if (mode === 'local') {
    separator?.cancel()
  } else if (apiSessionId !== undefined && apiSessionId !== '') {
    pollStops.get(apiSessionId)?.()
    // Server mode cancellation: delete the session on the backend
    const told = deleteSession(apiSessionId)
      .then(() => undefined)
      .catch((err) => {
        console.warn('Failed to delete server session on cancel:', err)
      })
      .finally(() => callOffs.delete(apiSessionId))
    callOffs.set(apiSessionId, told)
  }
}

export function destroyPipeline(): void {
  if (separator) {
    separator.destroy()
    separator = null
    setUvrModelStatus('unloaded')
    setUvrModelError('')
  }
}
