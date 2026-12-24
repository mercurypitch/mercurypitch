// ============================================================
// Karaoke Voice Capture Controller — temporary dry replay beside scoring
// ============================================================
//
// The controller follows playback rather than microphone ownership: enabling
// the scoring mic alone never starts a persistent recording. A scored stop
// prepares one in-memory take; only Keep writes it to Hear Yourself.
// A build without that page (HEAR_YOURSELF) records nothing.

import type { Accessor } from 'solid-js'
import { createSignal, onCleanup } from 'solid-js'
import { deviceNoun } from '@/lib/device-noun'
import type { KaraokeVoiceTakeCapture } from '@/lib/domain/karaoke-voice-take'
import { keepKaraokeVoiceTake } from '@/lib/domain/karaoke-voice-take'
import { KARAOKE_SCORE } from '@/lib/karaoke-score.messages'
import type { MicScore } from '@/lib/mic-scoring'
import { HEAR_YOURSELF, IS_NATIVE_BUILD } from '@/lib/native-build'
import type { TakeRecorder } from '@/lib/voice-capture'
import { createTakeRecorder, inspectVoiceTake } from '@/lib/voice-capture'
import type { VoiceAtlasRawFrame } from '@/lib/voice-contour'
import { encodeVoiceAtlasContour } from '@/lib/voice-contour'

export type KaraokeVoiceCaptureState =
  | 'idle'
  | 'recording'
  | 'paused'
  | 'processing'
  | 'ready'
  | 'saving'
  | 'saved'
  | 'unsupported'
  | 'error'

/** What became of the replay, by the message that says it. */
type ReplayNote =
  | 'replayPreparing'
  | 'replayReady'
  | 'replayKeeping'
  | 'replayKept'
  | 'replayNotKept'
  | 'replayNoSpace'
  | 'replayUnsupported'
  | 'replayNotStarted'
  | 'replayEmpty'
  | 'replayUnreadable'

/** The line itself, read where the card draws it, so it follows the language. */
function replayLine(note: ReplayNote): string {
  if (note === 'replayUnsupported') {
    return IS_NATIVE_BUILD
      ? KARAOKE_SCORE.replayUnsupported(deviceNoun())
      : 'Pitch scoring worked, but this browser cannot prepare an audio replay.'
  }
  if (note === 'replayUnreadable') {
    return IS_NATIVE_BUILD
      ? KARAOKE_SCORE.replayUnreadable(deviceNoun())
      : 'Your score is safe, but the replay could not be prepared in this browser.'
  }
  return KARAOKE_SCORE[note]
}

interface KaraokeVoiceCaptureDependencies {
  sessionId: string
  songTitle: string
  getStream: () => MediaStream | null
  getAudioContext: () => AudioContext | null
  createRecorder?: (stream: MediaStream) => TakeRecorder | null
  inspectTake?: typeof inspectVoiceTake
  saveTake?: typeof keepKaraokeVoiceTake
  nowMs?: () => number
  nowIso?: () => string
}

export interface KaraokeVoiceCaptureController {
  state: Accessor<KaraokeVoiceCaptureState>
  message: Accessor<string>
  startPlayback: () => void
  pausePlayback: () => void
  pushMicFrame: (frame: Omit<VoiceAtlasRawFrame, 't'>) => void
  finishScoredPlayback: (score: MicScore | null) => void
  keep: () => Promise<boolean>
  dismiss: () => void
}

export function syncKaraokeCaptureWithMic(
  capture: Pick<
    KaraokeVoiceCaptureController,
    'state' | 'startPlayback' | 'dismiss'
  >,
  micActive: boolean,
  playbackActive: boolean,
): void {
  if (!micActive) {
    if (capture.state() === 'recording' || capture.state() === 'paused') {
      capture.dismiss()
    }
    return
  }
  if (playbackActive) capture.startPlayback()
}

export function useKaraokeVoiceCaptureController(
  deps: KaraokeVoiceCaptureDependencies,
): KaraokeVoiceCaptureController {
  const [state, setState] = createSignal<KaraokeVoiceCaptureState>('idle')
  const [note, setNote] = createSignal<ReplayNote | null>(null)
  const message = (): string => {
    const current = note()
    return current === null ? '' : replayLine(current)
  }
  const recorderFactory = deps.createRecorder ?? createTakeRecorder
  const inspectTake = deps.inspectTake ?? inspectVoiceTake
  const saveTake = deps.saveTake ?? keepKaraokeVoiceTake
  const nowMs = deps.nowMs ?? (() => performance.now())
  const nowIso = deps.nowIso ?? (() => new Date().toISOString())

  let recorder: TakeRecorder | null = null
  let capture: KaraokeVoiceTakeCapture | null = null
  let frames: VoiceAtlasRawFrame[] = []
  let capturedAt = ''
  let activeDurationMs = 0
  let activeSegmentStartedAt: number | null = null
  let generation = 0
  let playbackRequested = false
  let transportTransitioning = false
  let transportTransitionId = 0
  let disposed = false
  /** The recording under way to a take, once it is one or cannot be. */
  let written: Promise<void> = Promise.resolve()
  // The recording they asked to keep while it was still being written: from then
  // on it is theirs, whether they leave the song or close the card.
  let keepAsked: number | null = null

  const beginClock = (): void => {
    activeSegmentStartedAt = nowMs()
  }

  const pauseClock = (): void => {
    if (activeSegmentStartedAt === null) return
    activeDurationMs += Math.max(0, nowMs() - activeSegmentStartedAt)
    activeSegmentStartedAt = null
  }

  const currentDurationMs = (): number =>
    activeDurationMs +
    (activeSegmentStartedAt === null
      ? 0
      : Math.max(0, nowMs() - activeSegmentStartedAt))

  const resetPreparedTake = (): void => {
    capture = null
    frames = []
    capturedAt = ''
    activeDurationMs = 0
    activeSegmentStartedAt = null
    setNote(null)
  }

  const discardRecorder = (): void => {
    recorder?.discard()
    recorder?.dispose()
    recorder = null
  }

  const invalidateTransportTransition = (): void => {
    transportTransitionId += 1
    transportTransitioning = false
  }

  /** Follow the latest playback intent only after MediaRecorder is ready. */
  const reconcileRecorderTransport = (): void => {
    const current = recorder
    if (disposed || current === null || transportTransitioning) return
    const shouldResume = playbackRequested && state() === 'paused'
    const shouldPause = !playbackRequested && state() === 'recording'
    if (!shouldResume && !shouldPause) return

    const run = generation
    const transitionId = ++transportTransitionId
    transportTransitioning = true
    const transition = shouldResume ? current.resume() : current.pause()
    void transition
      .catch(() => false)
      .then((ready) => {
        if (transitionId !== transportTransitionId) return
        transportTransitioning = false
        if (disposed || run !== generation || recorder !== current || !ready)
          return

        if (shouldResume) {
          beginClock()
          setState('recording')
        } else {
          pauseClock()
          setState('paused')
        }
        // Playback may have changed again while MediaRecorder queued its event.
        reconcileRecorderTransport()
      })
  }

  const startPlayback = (): void => {
    // The one way out of 'idle': no recorder, so no take and nothing to say.
    if (!HEAR_YOURSELF) return
    if (disposed || state() === 'processing' || state() === 'saving') return
    playbackRequested = true
    if (recorder !== null) {
      reconcileRecorderTransport()
      return
    }

    const stream = deps.getStream()
    if (stream === null) return
    generation += 1
    resetPreparedTake()
    const next = recorderFactory(stream)
    if (next === null) {
      setState('unsupported')
      setNote('replayUnsupported')
      return
    }
    if (!next.start()) {
      next.dispose()
      setState('error')
      setNote('replayNotStarted')
      return
    }
    invalidateTransportTransition()
    recorder = next
    capturedAt = nowIso()
    beginClock()
    setState('recording')
  }

  const pausePlayback = (): void => {
    playbackRequested = false
    reconcileRecorderTransport()
  }

  const pushMicFrame = (frame: Omit<VoiceAtlasRawFrame, 't'>): void => {
    if (state() !== 'recording') return
    frames.push({
      t: currentDurationMs() / 1000,
      f0: frame.f0,
      conf: frame.conf,
      rms: frame.rms,
    })
  }

  const finishScoredPlayback = (score: MicScore | null): void => {
    const current = recorder
    if (current === null) return
    playbackRequested = false
    invalidateTransportTransition()
    if (score === null) {
      generation += 1
      discardRecorder()
      resetPreparedTake()
      setState('idle')
      return
    }

    if (state() === 'recording') pauseClock()
    recorder = null
    const run = ++generation
    const fallbackDurationMs = Math.max(0, Math.round(activeDurationMs))
    const takeFrames = frames
    const takeCapturedAt = capturedAt
    setState('processing')
    setNote('replayPreparing')
    const dropped = (): boolean =>
      run !== keepAsked && (disposed || run !== generation)

    written = (async () => {
      const blob = await current.stop()
      current.dispose()
      if (dropped()) return
      if (blob === null || blob.size === 0) {
        resetPreparedTake()
        setState('error')
        setNote('replayEmpty')
        return
      }
      const inspection = await inspectTake(
        blob,
        deps.getAudioContext(),
        fallbackDurationMs,
      )
      if (dropped()) return
      if (inspection.durationMs <= 0) {
        resetPreparedTake()
        setState('error')
        setNote('replayUnreadable')
        return
      }
      capture = {
        blob,
        durationMs: inspection.durationMs,
        peaks: inspection.peaks,
        capturedAt: takeCapturedAt,
        contour: encodeVoiceAtlasContour(takeFrames, {
          source: 'f0-stream-yin-v1',
        }),
        score,
      }
      setState('ready')
      setNote('replayReady')
    })()
  }

  const keep = async (): Promise<boolean> => {
    if (state() === 'processing') {
      keepAsked = generation
      await written
    }
    const take = capture
    if (take === null || state() !== 'ready') return false
    setState('saving')
    setNote('replayKeeping')
    let result: Awaited<ReturnType<typeof saveTake>>
    try {
      result = await saveTake({
        sessionId: deps.sessionId,
        songTitle: deps.songTitle,
        take,
      })
    } catch {
      if (disposed) return false
      setState('ready')
      setNote('replayNotKept')
      return false
    }
    if (disposed) return false
    if (result.ok) {
      setState('saved')
      setNote('replayKept')
      return true
    }
    setState('ready')
    setNote(result.quotaExceeded ? 'replayNoSpace' : 'replayNotKept')
    return false
  }

  const dismiss = (): void => {
    // Keep owns the only durable copy while its write is in flight, or waits
    // for the recording. A score close, Escape, or transport callback must not
    // invalidate that promise and drop the temporary replay before a failed
    // write can offer Retry.
    if (state() === 'saving') return
    if (state() === 'processing' && keepAsked === generation) return
    generation += 1
    playbackRequested = false
    invalidateTransportTransition()
    discardRecorder()
    resetPreparedTake()
    setState('idle')
  }

  onCleanup(() => {
    disposed = true
    generation += 1
    playbackRequested = false
    invalidateTransportTransition()
    discardRecorder()
    capture = null
    frames = []
  })

  return {
    state,
    message,
    startPlayback,
    pausePlayback,
    pushMicFrame,
    finishScoredPlayback,
    keep,
    dismiss,
  }
}
