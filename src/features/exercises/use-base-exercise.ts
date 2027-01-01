import { batch, createSignal, onCleanup } from 'solid-js'
import type { AudioEngine } from '@/lib/audio-engine'
import type { ExerciseSessionVoiceTake, ExerciseVoiceCaptureController, ExerciseVoiceCaptureOutcome, ExerciseVoiceCaptureState, } from '@/lib/domain/exercise-voice-capture'
import type { PracticeEngine } from '@/lib/practice-engine'
import { soundMayStand } from '@/lib/sound-start'
import type { TakeRecorder } from '@/lib/voice-capture'
import { createTakeRecorder, inspectVoiceTake } from '@/lib/voice-capture'
import type { VoiceAtlasRawFrame } from '@/lib/voice-contour'
import { encodeVoiceAtlasContour } from '@/lib/voice-contour'
import { EXERCISE_SHELL } from './exercise-shell.messages'
import type { TracePoint } from './last-run-trace'
import { downsampleTrace, publishRunTrace } from './last-run-trace'
import type { ExerciseConfig, ExerciseResult, ExerciseState } from './types'

const MAX_PITCH_HISTORY = 2000
const MAX_EXERCISE_CAPTURE_MS = 5 * 60 * 1000

export type {
  ExerciseSessionVoiceTake,
  ExerciseVoiceCaptureController,
  ExerciseVoiceCaptureOutcome,
  ExerciseVoiceCaptureState,
} from '@/lib/domain/exercise-voice-capture'

interface BaseExerciseDeps {
  audioEngine: AudioEngine
  practiceEngine: PracticeEngine
  config: ExerciseConfig | (() => ExerciseConfig)
  /** The drill hears a target in any octave: the run's trace says so
   *  (`RunTrace.folded`), so the result card measures in the voice's. */
  foldsOctaves?: boolean
  /** The drill moves on when the singer has held a note, not on a clock:
   *  the run's trace says so (`RunTrace.selfPaced`), so the voice still on
   *  the last note at the start of the next is not read as off it. */
  selfPaced?: boolean
}

export interface BaseExerciseStartOptions {
  /** Optional preparation window after mic acquisition, before capture. */
  leadInMs?: number
  /** Remaining preparation time, updated while the lead-in is visible. */
  onLeadInProgress?: (remainingMs: number) => void
}

/**
 * Shared exercise infrastructure. Wraps the practice engine's pitch detection
 * and mic lifecycle so individual exercise controllers only define scoring.
 */
export function useBaseExercise(deps: BaseExerciseDeps) {
  const { audioEngine, practiceEngine } = deps

  const [state, setState] = createSignal<ExerciseState>({
    status: 'idle',
    currentScore: 0,
    elapsedMs: 0,
    metrics: {},
  })

  const [getPitchHistory, setPitchHistory] = createSignal<
    Array<{
      freq: number
      time: number
      cents: number
      clarity?: number
      noteName?: string
      /** Linear RMS loudness 0-1 of this frame (real amplitude, not a proxy).
       *  Optional so every other consumer is unaffected. */
      rms?: number
    }>
  >([])
  const [getCurrentPitch, setCurrentPitch] = createSignal<{
    freq: number
    clarity: number
    noteName: string
  } | null>(null)
  const [getFrequencyData, setFrequencyData] =
    createSignal<Float32Array | null>(null)
  const [getTargetPitch, setTargetPitch] = createSignal<number | null>(null)
  const [getResult, setResult] = createSignal<ExerciseResult | null>(null)
  // The microphone was refused. What the shell says of it is read where it is
  // drawn.
  const [micRefused, setMicRefused] = createSignal(false)
  const [getVoiceCaptureState, setVoiceCaptureState] =
    createSignal<ExerciseVoiceCaptureState>('idle')
  const [getVoiceTake, setVoiceTake] =
    createSignal<ExerciseSessionVoiceTake | null>(null)

  let animId = 0
  let startTime = 0
  let running = false
  let voiceRecorder: TakeRecorder | null = null
  let cappedVoiceBlob: Promise<Blob | null> | null = null
  let pendingVoiceOutcome: Promise<ExerciseVoiceCaptureOutcome> | null = null
  let voiceCaptureTimer: ReturnType<typeof setTimeout> | undefined
  let voiceCaptureGeneration = 0
  let cancelLeadInWait: (() => void) | null = null
  let activeVoiceConfig: ExerciseConfig | null = null
  let voiceContourFrames: VoiceAtlasRawFrame[] = []
  let cappedVoiceContourFrames: VoiceAtlasRawFrame[] | null = null
  let voiceContourRecording = false
  // Target-pitch timeline of the current run: one point per reference-tone
  // change, on the same elapsed-seconds epoch as pitchHistory `.time`. Feeds
  // the published run trace (pitch-race share / duet-with-past-self).
  let targetTimeline: TracePoint[] = []
  // Controller cleanup callbacks. Registrations are PERSISTENT for the
  // component's lifetime: controllers register once at creation (closing
  // over their mutable timer handles / cancellation flags), and the base
  // re-runs the callbacks at every teardown point. They used to be emptied
  // after the first run, which left every later run of the same mounted
  // exercise without cleanup — zombie timers and tones after a second
  // stop/reset. Callbacks must therefore be idempotent (all are: they
  // clear timers and set flags).
  const disposeFns: Array<() => void> = []
  const runDisposers = (): void => {
    for (const fn of disposeFns) {
      try {
        fn()
      } catch {
        /* ignore */
      }
    }
  }

  // Re-entrancy guards. If a reactive cycle causes these functions to be
  // called recursively, we log and bail instead of cascading.
  let completeDepth = 0
  let resetDepth = 0
  let startDepth = 0

  const resolveConfig = (): ExerciseConfig => {
    const config =
      typeof deps.config === 'function' ? deps.config() : deps.config
    return {
      ...config,
      targetNotes:
        config.targetNotes === undefined ? undefined : [...config.targetNotes],
    }
  }

  const clearVoiceCaptureTimer = (): void => {
    if (voiceCaptureTimer !== undefined) clearTimeout(voiceCaptureTimer)
    voiceCaptureTimer = undefined
  }

  const waitForLeadIn = (
    options: BaseExerciseStartOptions,
  ): Promise<boolean> => {
    const durationMs = options.leadInMs ?? 0
    if (!Number.isFinite(durationMs) || durationMs <= 0) {
      return Promise.resolve(true)
    }

    return new Promise((resolve) => {
      const deadline = performance.now() + durationMs
      let settled = false

      const settle = (completed: boolean): void => {
        if (settled) return
        settled = true
        clearInterval(ticker)
        clearTimeout(finishTimer)
        if (cancelLeadInWait === cancel) cancelLeadInWait = null
        if (completed) options.onLeadInProgress?.(0)
        resolve(completed)
      }
      const cancel = (): void => settle(false)
      const update = (): void => {
        const remainingMs = Math.max(0, deadline - performance.now())
        options.onLeadInProgress?.(remainingMs)
        if (remainingMs <= 0) settle(true)
      }

      const ticker = setInterval(update, 100)
      const finishTimer = setTimeout(() => settle(true), durationMs)
      cancelLeadInWait = cancel
      options.onLeadInProgress?.(durationMs)
    })
  }

  /**
   * Whether the sound runs, started before the run's first note: on an
   * iPhone's browser the tap let it in too early to be heard (sound-start.ts).
   * False at once for a start given up meanwhile, which must not end with the
   * next one's under way.
   */
  const waitForSound = (): Promise<boolean> =>
    new Promise((resolve) => {
      const settle = (runs: boolean): void => {
        if (cancelLeadInWait === cancel) cancelLeadInWait = null
        resolve(runs)
      }
      const cancel = (): void => settle(false)
      cancelLeadInWait = cancel
      void practiceEngine.soundReady().then(settle)
    })

  function finishVoiceContourCapture(): VoiceAtlasRawFrame[] {
    voiceContourRecording = false
    const frames = voiceContourFrames
    voiceContourFrames = []
    return frames
  }

  function discardVoiceTake(): void {
    voiceCaptureGeneration++
    clearVoiceCaptureTimer()
    voiceRecorder?.discard()
    voiceRecorder = null
    cappedVoiceBlob = null
    voiceContourFrames = []
    cappedVoiceContourFrames = null
    voiceContourRecording = false
    pendingVoiceOutcome = null
    activeVoiceConfig = null
    setVoiceTake(null)
    setVoiceCaptureState('idle')
  }

  function beginVoiceCapture(config: ExerciseConfig): void {
    discardVoiceTake()
    activeVoiceConfig = config
    const stream = audioEngine.getMicStream()
    if (stream === null) {
      setVoiceCaptureState('error')
      return
    }
    const recorder = createTakeRecorder(stream)
    if (recorder === null) {
      setVoiceCaptureState('unsupported')
      return
    }
    voiceRecorder = recorder
    voiceRecorder.start()
    voiceContourFrames = []
    cappedVoiceContourFrames = null
    voiceContourRecording = true
    setVoiceCaptureState('recording')
    voiceCaptureTimer = setTimeout(() => {
      const current = voiceRecorder
      voiceRecorder = null
      if (current !== null) cappedVoiceBlob = current.stop()
      cappedVoiceContourFrames = finishVoiceContourCapture()
      voiceCaptureTimer = undefined
    }, MAX_EXERCISE_CAPTURE_MS)
  }

  function finishVoiceCapture(
    exerciseResult: ExerciseResult,
    fallbackDurationMs: number,
  ): void {
    if (getVoiceCaptureState() !== 'recording') return
    const generation = voiceCaptureGeneration
    const config = activeVoiceConfig ?? resolveConfig()
    const current = voiceRecorder
    voiceRecorder = null
    clearVoiceCaptureTimer()
    const blobPromise =
      cappedVoiceBlob ?? current?.stop() ?? Promise.resolve(null)
    cappedVoiceBlob = null
    const contourFrames =
      cappedVoiceContourFrames ?? finishVoiceContourCapture()
    cappedVoiceContourFrames = null
    setVoiceCaptureState('processing')

    const outcomePromise = (async (): Promise<ExerciseVoiceCaptureOutcome> => {
      const blob = await blobPromise
      if (generation !== voiceCaptureGeneration) {
        return { state: 'discarded', take: null }
      }
      if (blob === null || blob.size === 0) {
        setVoiceCaptureState('error')
        return { state: 'error', take: null }
      }
      const inspection = await inspectVoiceTake(
        blob,
        audioEngine.getAudioContext(),
        Math.max(0, Math.round(fallbackDurationMs)),
      )
      if (generation !== voiceCaptureGeneration) {
        return { state: 'discarded', take: null }
      }
      const take: ExerciseSessionVoiceTake = {
        blob,
        durationMs: inspection.durationMs,
        peaks: inspection.peaks,
        capturedAt: new Date(exerciseResult.completedAt).toISOString(),
        contour: encodeVoiceAtlasContour(contourFrames, {
          source: 'practice-engine-v1',
        }),
        config,
        result: exerciseResult,
      }
      setVoiceTake(take)
      setVoiceCaptureState('ready')
      return { state: 'ready', take }
    })()
    pendingVoiceOutcome = outcomePromise
    void outcomePromise.finally(() => {
      if (pendingVoiceOutcome === outcomePromise) pendingVoiceOutcome = null
    })
  }

  function awaitVoiceCaptureOutcome(): Promise<ExerciseVoiceCaptureOutcome> {
    const state = getVoiceCaptureState()
    const take = getVoiceTake()
    if (state === 'ready' && take !== null) {
      return Promise.resolve({ state: 'ready', take })
    }
    if (state === 'processing' && pendingVoiceOutcome !== null) {
      return pendingVoiceOutcome
    }
    if (state === 'unsupported') {
      return Promise.resolve({ state: 'unsupported', take: null })
    }
    if (state === 'error') {
      return Promise.resolve({ state: 'error', take: null })
    }
    return Promise.resolve({ state: 'discarded', take: null })
  }

  // NOTE: exercises deliberately do NOT subscribe to practice-engine
  // callbacks — they poll practiceEngine.update() in their own rAF loop.
  // A previous version registered a no-op onMicStateChange here via the
  // replace-wholesale setCallbacks(), which disconnected the app-level
  // listener that keeps the shared mic-state signal in sync: after visiting
  // any exercise, mic toggles on other tabs stopped updating the UI.

  /**
   * Acquire the mic and enter the active state. Returns true only when the
   * exercise actually started — callers must gate their controller's step
   * logic on it, or a denied mic / concurrent start would kick off timer
   * chains on an exercise that is still idle.
   */
  function start(options: BaseExerciseStartOptions = {}): Promise<boolean> {
    const voiceConfig = resolveConfig()
    return startWithConfig(voiceConfig, options)
  }

  async function startWithConfig(
    voiceConfig: ExerciseConfig,
    options: BaseExerciseStartOptions,
  ): Promise<boolean> {
    // Guard against concurrent starts — reset() fires the autoStart effect
    // which races with explicit handleStart() calls from click handlers.
    if (state().status !== 'idle') return false

    if (startDepth > 0) {
      console.warn('[useBaseExercise] re-entrant start() call — bailing')
      return false
    }
    startDepth++

    batch(() => {
      setState({
        status: 'count-in',
        currentScore: 0,
        elapsedMs: 0,
        metrics: {},
      })
      setPitchHistory([])
      setCurrentPitch(null)
      setResult(null)
    })
    targetTimeline = []

    const micWasActive = practiceEngine.isMicActive()
    if (!micWasActive) {
      const ok = await practiceEngine.startMic()
      if (!ok) {
        setMicRefused(true)
        batch(() => {
          setState((s) => ({ ...s, status: 'idle' }))
        })
        startDepth--
        return false
      }
    }

    // If a reset()/dispose ran while we awaited the mic (e.g. the singer hit
    // Back or switched exercise during the permission prompt), abort: the loop
    // below would otherwise run forever with nothing left to stop it, and we
    // would leave the mic on that reset() just released.
    if (state().status !== 'count-in') {
      if (!micWasActive) practiceEngine.stopMic()
      startDepth--
      return false
    }

    // A sound past help fails the start, as a mic that will not open does.
    // The engine has said so.
    if (soundMayStand() && !(await waitForSound())) {
      if (!micWasActive) practiceEngine.stopMic()
      setState((s) => ({ ...s, status: 'idle' }))
      startDepth--
      return false
    }

    const leadInCompleted = await waitForLeadIn(options)
    if (!leadInCompleted || state().status !== 'count-in') {
      if (!micWasActive) practiceEngine.stopMic()
      startDepth--
      return false
    }

    setMicRefused(false)

    startTime = performance.now()
    running = true
    beginVoiceCapture(voiceConfig)
    setState((s) => ({ ...s, status: 'active' }))

    const loop = () => {
      if (!running) return

      const pitch = practiceEngine.update()
      const now = performance.now()
      const elapsed = now - startTime
      const inputLevel = practiceEngine.getInputLevel()

      if (voiceContourRecording) {
        voiceContourFrames.push({
          t: elapsed / 1000,
          f0: pitch?.frequency ?? 0,
          conf: pitch?.clarity ?? 0,
          rms: inputLevel,
        })
      }

      batch(() => {
        if (pitch && pitch.frequency > 0 && pitch.clarity >= 0.2) {
          setCurrentPitch({
            freq: pitch.frequency,
            clarity: pitch.clarity,
            noteName: pitch.noteName,
          })
          setFrequencyData(audioEngine.getFrequencyData())

          setPitchHistory((prev) => {
            const next = [
              ...prev,
              {
                freq: pitch.frequency,
                time: elapsed / 1000,
                cents: pitch.cents,
                clarity: pitch.clarity,
                // Real per-frame loudness so dynamics exercises can score
                // actual crescendo/decrescendo (reuses the mic RMS the engine
                // already computes for its input-level meter).
                rms: inputLevel,
              },
            ]
            return next.length > MAX_PITCH_HISTORY
              ? next.slice(-MAX_PITCH_HISTORY)
              : next
          })
        }

        setState((s) => ({ ...s, elapsedMs: elapsed }))
      })
      animId = requestAnimationFrame(loop)
    }
    animId = requestAnimationFrame(loop)
    startDepth--
    return true
  }

  function stop(): void {
    running = false
    cancelAnimationFrame(animId)
    // Clear controller timers registered via _registerDispose — mirrors
    // reset()/_setRunning(false) so a caller using stop() doesn't leak
    // pending setInterval/setTimeout chains from the exercise controller.
    runDisposers()
    const finalElapsed = performance.now() - startTime
    discardVoiceTake()
    setState((s) => ({ ...s, status: 'complete', elapsedMs: finalElapsed }))
  }

  function completeWithResult(exerciseResult: ExerciseResult): void {
    if (completeDepth > 0) {
      console.warn(
        '[useBaseExercise] re-entrant completeWithResult() call — bailing',
      )
      return
    }
    completeDepth++
    running = false
    cancelAnimationFrame(animId)
    const finalElapsed = performance.now() - startTime
    finishVoiceCapture(exerciseResult, finalElapsed)
    // Publish the run's contour BEFORE the result signal fires: the
    // component's result effect calls recordExerciseResult, whose challenge
    // return path reads the trace synchronously.
    publishRunTrace({
      type: exerciseResult.type,
      completedAt: exerciseResult.completedAt,
      durationMs: Math.round(finalElapsed),
      samples: downsampleTrace(
        getPitchHistory().map((p) => ({ t: p.time, f: p.freq })),
      ),
      targets: targetTimeline,
      ...(deps.foldsOctaves === true ? { folded: true } : {}),
      ...(deps.selfPaced === true ? { selfPaced: true } : {}),
    })
    batch(() => {
      setResult(exerciseResult)
      setState({
        status: 'complete',
        currentScore: exerciseResult.score,
        elapsedMs: finalElapsed,
        metrics: exerciseResult.metrics,
      })
    })
    completeDepth--
  }

  function reset(): void {
    if (resetDepth > 0) {
      console.warn('[useBaseExercise] re-entrant reset() call — bailing')
      return
    }
    resetDepth++
    cancelLeadInWait?.()
    running = false
    cancelAnimationFrame(animId)

    // Stop any currently-playing tone immediately
    audioEngine.stopTone()

    // Clear all controller timers registered via _registerDispose
    runDisposers()

    practiceEngine.stopMic()
    discardVoiceTake()
    batch(() => {
      setState({ status: 'idle', currentScore: 0, elapsedMs: 0, metrics: {} })
      setPitchHistory([])
      setCurrentPitch(null)
      setResult(null)
      setTargetPitch(null)
    })
    resetDepth--
  }

  function commitResult(exerciseResult: ExerciseResult): void {
    setResult(exerciseResult)
  }

  function updateScore(score: number): void {
    setState((s) => ({ ...s, currentScore: score }))
  }

  function updateMetrics(metrics: Record<string, number>): void {
    setState((s) => {
      const next = { ...s.metrics, ...metrics }
      // Stamp phase transitions on the run clock so UI can animate the
      // response window (remaining = matchWindowMs − (elapsedMs −
      // phaseStartedMs)) without every controller threading timing through.
      if ('phase' in metrics && metrics.phase !== s.metrics.phase) {
        next.phaseStartedMs = performance.now() - startTime
      }
      return { ...s, metrics: next }
    })
  }

  onCleanup(() => {
    cancelLeadInWait?.()
    running = false
    cancelAnimationFrame(animId)
    // Dispose controller timers (setInterval, rAF loops) to prevent leaks
    runDisposers()
    practiceEngine.stopMic()
    discardVoiceTake()
  })

  const voiceCapture: ExerciseVoiceCaptureController = {
    state: getVoiceCaptureState,
    take: getVoiceTake,
    awaitOutcome: awaitVoiceCaptureOutcome,
    discard: discardVoiceTake,
  }

  return {
    state,
    start,
    stop,
    reset,
    result: getResult,
    pitchHistory: getPitchHistory,
    currentPitch: getCurrentPitch,
    frequencyData: getFrequencyData,
    targetPitch: getTargetPitch,
    error: () => (micRefused() ? EXERCISE_SHELL.micRefused : null),
    voiceCapture,
    // Expose internals for exercise controllers
    _commitResult: commitResult,
    _updateScore: updateScore,
    _updateMetrics: updateMetrics,
    _completeWithResult: completeWithResult,
    // `freq` is Hz, never a MIDI number. A MIDI 69 recorded as 69 Hz puts
    // the result card's "Furthest off" thousands of cents from a note the
    // drill never asked for — four controllers made exactly that mistake.
    _setTargetPitch: (freq: number | null) => {
      setTargetPitch(freq)
      // Record reference-tone changes on the run's elapsed epoch (running
      // only — controllers may pre-set a target before start()).
      if (running && freq !== null && freq > 0) {
        targetTimeline.push({
          t: (performance.now() - startTime) / 1000,
          f: freq,
        })
      }
    },
    _getElapsed: () => performance.now() - startTime,
    _isRunning: () => running,
    _setRunning: (v: boolean) => {
      running = v
      if (!v) {
        // When external caller sets running=false, clear controller timers
        runDisposers()
        audioEngine.stopTone()
      }
    },
    /**
     * Register a cleanup callback for controller timers/flags. Call ONCE at
     * controller creation — the registration is permanent and re-runs at
     * every stop/reset/unmount, so the callback must be idempotent.
     */
    _registerDispose: (fn: () => void) => {
      disposeFns.push(fn)
    },
    _getDepths: () => ({ completeDepth, resetDepth, startDepth }),
  }
}

/** Scoring controllers do not depend on the optional audio-capture sidecar. */
export type BaseExerciseController = Omit<
  ReturnType<typeof useBaseExercise>,
  'voiceCapture'
>
