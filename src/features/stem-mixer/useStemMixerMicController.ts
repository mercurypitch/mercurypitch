// ============================================================
// StemMixer Mic Controller — mic capture, pitch detection, scoring
// ============================================================

import type { Accessor, Setter } from 'solid-js'
import { createEffect, createMemo, createSignal, onCleanup } from 'solid-js'
import { KARAOKE_STAGE } from '@/components/karaoke-stage.messages'
import { micStartWords } from '@/components/room-kit/mic-start-words'
import { createHeardRun } from '@/lib/heard-run'
import type { MicError } from '@/lib/mic-errors'
import { publishMicLevel, resetMicLevel, rmsOfAnalyser } from '@/lib/mic-level'
import { micManager } from '@/lib/mic-manager'
import type { ComparisonPoint, MicScore } from '@/lib/mic-scoring'
import { computeScore as computeFrameScore } from '@/lib/mic-scoring'
import { registerMicIndicator } from '@/lib/mic-sentinel'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import type { DetectedPitch } from '@/lib/pitch-detector'
import { PitchDetector } from '@/lib/pitch-detector'
import { createPersistedSignal } from '@/lib/storage'
import { sliderToGain } from '@/lib/volume-curve'
import type { Heard, NoScore } from '@/lib/whose-voice'
import { whoSang } from '@/lib/whose-voice'
import { publishLiveMic } from '@/stores/live-mic-store'
import { micLatencySec } from '@/stores/mic-latency-store'
import { setSingingCaptureActive } from '@/stores/mic-store'
import { pitchAlgorithm, pitchBufferSize, settings, } from '@/stores/settings-store'

// ── Types ──────────────────────────────────────────────────────

interface PitchNote {
  time: number
  noteName: string
  frequency: number
  octave: number
}

export const PITCH_FFT_SIZE = 1024 // synced with PITCH_DETECT_CONFIG.bufferSize

export interface StemMixerMicDeps {
  getAudioCtx: () => AudioContext | null | undefined
  ensureAudioCtx: () => AudioContext
  /** Extra delay on the way to the speakers — the key shifter's latency. The
   *  singer answers what they hear, so the judge looks that much further back. */
  outputDelaySec?: () => number
  /** How loud the artist sings, 0 to 1: the judge asks (whose-voice.ts). */
  artistLevel?: () => number
}

export interface StemMixerMicController {
  // Signals
  micEnabled: Accessor<boolean>
  micActive: Accessor<boolean>
  micPitch: Accessor<DetectedPitch | null>
  setMicPitch: Setter<DetectedPitch | null>
  /** Live input level 0–1 (for the volume "fill" meter). */
  micLevel: Accessor<number>
  /** Why the mic is not on; null while it is, or was turned off. */
  micFault: Accessor<MicError | null>
  /** The fault's message, or nothing. */
  micError: Accessor<string>
  /** Mic monitoring — routes the mic to the speakers so the singer hears
   *  themselves over the backing track (true karaoke). Off by default to avoid
   *  speaker feedback; best with headphones. */
  micMonitorEnabled: Accessor<boolean>
  setMicMonitor: (enabled: boolean) => void
  micMonitorVolume: Accessor<number>
  setMicMonitorVolume: (volume: number) => void
  comparisonData: Accessor<ComparisonPoint[]>
  setComparisonData: Setter<ComparisonPoint[]>
  /** Comparison points of the current loop iteration only. */
  iterationComparisonData: Accessor<ComparisonPoint[]>
  toleranceCents: Accessor<number>
  score: Accessor<MicScore | null>
  setScore: Setter<MicScore | null>
  /** Why the run judged last has no score, or null for one that has. */
  noScore: Accessor<NoScore | null>
  showScore: Accessor<boolean>
  setShowScore: Setter<boolean>

  // Mic ref accessors (for audio controller RAF tick)
  getMicAnalyserNode: () => AnalyserNode | null
  getMicPitchDetector: () => PitchDetector | null
  getMicPitchHistory: () => PitchNote[]
  getMicStream: () => MediaStream | null
  resetMicPitchHistory: () => void

  // Scoring
  /** Feed one RAF frame into the compare engine (0 = unvoiced). */
  pushComparison: (timeSec: number, refFreq: number, micFreq: number) => void
  /** Start a new loop iteration for the live metrics bar. */
  markLoopIteration: () => void
  /** Drop accumulated comparison data (start of a fresh run). */
  clearComparisonData: () => void
  /**
   * For a device whose delay was never measured: reads how late its microphone
   * runs off what was sung between two moments of the song, and judges the run
   * at that, what is in and what is to come (heard-run.ts). A measured one
   * keeps its own.
   */
  settleDelay: (fromSec: number, toSec: number) => void
  /** The share of the song's rests in which the microphone hears a note. */
  restsHeard: () => number
  /** How loud the artist was over the run, 0 to 1. */
  artistLevel: () => number
  /** The score as the run stands, for whoever is heard. */
  computeScore: () => MicScore
  /**
   * The score of a run that is over: its delay settled first, and null where
   * there is no singer to score, which noScore then says more of.
   */
  judgeRun: () => MicScore | null
  /** A recording of the run ends here: the next one is a part of its own. */
  startPart: () => void
  /**
   * The score of the recording under way, from the run's own (`whole`), which
   * it is while no recording ended before it. Null where the run has none, or
   * where there is no singer on this recording to score.
   */
  partScore: (whole: MicScore | null) => MicScore | null
  resetScore: () => void

  // Mic toggle
  toggleMic: () => Promise<void>
}

// ── Controller ─────────────────────────────────────────────────

export const useStemMixerMicController = (
  deps: StemMixerMicDeps,
): StemMixerMicController => {
  const [micEnabled, setMicEnabled] = createSignal(false)
  const [micActive, setMicActive] = createSignal(false)
  const [micPitch, setMicPitch] = createSignal<DetectedPitch | null>(null)
  const [micLevel, setMicLevel] = createSignal(0)
  const [micFault, setMicFault] = createSignal<MicError | null>(null)
  const micError = (): string => micFault()?.message ?? ''
  const [comparisonData, setComparisonData] = createSignal<ComparisonPoint[]>(
    [],
  )
  const TOLERANCE_CENTS = 50
  const [toleranceCents] = createSignal(TOLERANCE_CENTS)
  const [score, setScore] = createSignal<MicScore | null>(null)
  const [noScore, setNoScore] = createSignal<NoScore | null>(null)
  const [showScore, setShowScore] = createSignal(false)

  // Octave-agnostic, transition-tolerant comparison core (see the engine's
  // header for the fairness rules), over a run that knows how late the
  // microphone is: the mic frame handed in at a playback position holds sound
  // made while the song was one round trip earlier (heard-run.ts). Signals
  // mirror its counters so the per-iteration slice below stays reactive.
  const heardRun = createHeardRun({ toleranceCents: TOLERANCE_CENTS })
  const [pointsTotal, setPointsTotal] = createSignal(0)
  const [iterationStart, setIterationStart] = createSignal(0)

  /** Read off the singing by `settleDelay`; none for a run nobody asked it of,
   *  so an unmeasured device behaves as it always did. */
  let settledDelaySec = 0

  /** How far behind the song the judge looks: the measured round trip, or the
   *  settled one, and whatever the way to the speakers adds. */
  const judgeDelaySec = (): number => {
    const measured = micLatencySec()
    return (
      (measured > 0 ? measured : settledDelaySec) +
      (deps.outputDelaySec?.() ?? 0)
    )
  }

  const pushComparison = (
    timeSec: number,
    refFreq: number,
    micFreq: number,
  ): void => {
    const point = heardRun.push(
      {
        time: timeSec,
        ref: refFreq,
        mic: micFreq,
        artist: deps.artistLevel?.(),
      },
      judgeDelaySec(),
    )
    if (point) {
      setComparisonData((prev) => [...prev.slice(-12000), point])
      setPointsTotal((n) => n + 1)
    }
  }

  const settleDelay = (fromSec: number, toSec: number): void => {
    if (micLatencySec() > 0) return
    // The fit is of the whole way round; the shifter's part is added back.
    settledDelaySec = Math.max(
      0,
      heardRun.fitDelay(fromSec, toSec) - (deps.outputDelaySec?.() ?? 0),
    )
    const points = heardRun.rejudge(judgeDelaySec())
    setComparisonData(points)
    setPointsTotal(points.length)
    setIterationStart(0)
  }

  const markLoopIteration = (): void => {
    setIterationStart(pointsTotal())
  }

  const clearComparisonData = (): void => {
    heardRun.reset()
    setComparisonData([])
    setPointsTotal(0)
    setIterationStart(0)
  }

  // The stored array is capped, so slice by "points since the iteration
  // started" from the tail instead of by absolute index.
  const iterationComparisonData = createMemo<ComparisonPoint[]>(() => {
    const data = comparisonData()
    const count = Math.min(data.length, pointsTotal() - iterationStart())
    return count >= data.length ? data : data.slice(data.length - count)
  })

  // Mic monitoring — persisted so the choice survives reloads/song switches.
  const [micMonitorEnabled, setMicMonitorEnabled] = createPersistedSignal(
    'sm-mic-monitor-enabled',
    false,
  )
  const [micMonitorVolume, setMicMonitorVolumeSignal] = createPersistedSignal(
    'sm-mic-monitor-volume',
    0.8,
  )

  // Mic refs (not signals — no reactivity needed in RAF loop). The capture
  // stream itself is owned by the shared MicManager, not held here.
  /** The song's context the nodes below are on. */
  let heardOn: AudioContext | null = null
  let micGainNode: GainNode | null = null
  let micAnalyserNode: AnalyserNode | null = null
  let monitorGainNode: GainNode | null = null
  let micPitchDetector: PitchDetector | null = null
  let micPitchHistory: PitchNote[] = []

  // Apply the global pitch settings to the live mic detector so Karaoke matches
  // the Singing pipeline (algorithm, buffer size, sensitivity, thresholds) and
  // the sidebar "Mic & Sensitivity" controls take effect here too.
  const applyDetectorSettings = (): void => {
    const algo = pitchAlgorithm()
    const buf = pitchBufferSize()
    const s = settings()
    if (!micPitchDetector || !micAnalyserNode) return
    micAnalyserNode.fftSize = buf
    micPitchDetector.setAlgorithm(algo)
    micPitchDetector.setSensitivity(s.sensitivity)
    micPitchDetector.setMinConfidence(s.minConfidence)
    micPitchDetector.setMinAmplitude(s.minAmplitude)
  }
  // Re-apply whenever the global settings change while the mic is live.
  createEffect(applyDetectorSettings)

  // Drive the input-level "fill" meter from the mic analyser while active.
  createEffect(() => {
    if (!micActive()) {
      setMicLevel(0)
      return
    }
    let raf = 0
    const loop = (): void => {
      followSong()
      const rms = rmsOfAnalyser(micAnalyserNode)
      // The mixer runs its own analyser rather than the shared one in
      // AudioEngine, so it has to publish the level itself for the meter and
      // the silence watchdog to see it.
      publishMicLevel(rms)
      setMicLevel(Math.min(1, rms * 4))
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    onCleanup(() => {
      cancelAnimationFrame(raf)
      resetMicLevel()
    })
  })

  /** Wire or unwire the monitor branch (micGain → monitorGain → destination)
   *  based on the enabled flag. Safe to call repeatedly. */
  const applyMonitorRouting = () => {
    const ctx = deps.getAudioCtx()
    if (!ctx || !micGainNode) return
    if (micMonitorEnabled()) {
      if (!monitorGainNode) {
        monitorGainNode = ctx.createGain()
        monitorGainNode.gain.value = sliderToGain(micMonitorVolume())
        micGainNode.connect(monitorGainNode)
        monitorGainNode.connect(ctx.destination)
      }
    } else if (monitorGainNode) {
      try {
        monitorGainNode.disconnect()
      } catch (_) {
        /* already disconnected */
      }
      monitorGainNode = null
    }
  }

  /** Hear `stream` on `ctx`, the song's: its gain, analyser and detector. */
  const hearOn = (ctx: AudioContext, stream: MediaStream): void => {
    heardOn = ctx
    const source = ctx.createMediaStreamSource(stream)
    micGainNode = ctx.createGain()
    micGainNode.gain.value = 1.0
    micAnalyserNode = ctx.createAnalyser()
    micAnalyserNode.fftSize = pitchBufferSize()
    micAnalyserNode.smoothingTimeConstant = 0.3
    source.connect(micGainNode)
    micGainNode.connect(micAnalyserNode)

    // Route mic to speakers if monitoring is enabled (hear yourself).
    applyMonitorRouting()

    micPitchDetector = new PitchDetector({
      sampleRate: ctx.sampleRate,
      bufferSize: pitchBufferSize(),
      algorithm: pitchAlgorithm(),
    })
    // Apply sensitivity/confidence/amplitude via the setters (which carry
    // the correct 1–10 → RMS scaling), matching the Singing pipeline.
    applyDetectorSettings()
  }

  /**
   * The song can get another context while the mic is on: the iOS app closes
   * them all when nothing else brings the phone's output back
   * (output-keeper.ts). Nodes left on a closed one hear nothing, so they are
   * made again on the song's next one, as soon as there is one.
   */
  const followSong = (): void => {
    const ctx = deps.getAudioCtx()
    const stream = micManager.getStream()
    if (!ctx || ctx === heardOn || !stream || !micAnalyserNode) return
    micGainNode?.disconnect()
    micAnalyserNode.disconnect()
    monitorGainNode?.disconnect()
    monitorGainNode = null
    hearOn(ctx, stream)
  }

  const setMicMonitor = (enabled: boolean) => {
    setMicMonitorEnabled(enabled)
    applyMonitorRouting()
  }

  const setMicMonitorVolume = (volume: number) => {
    const v = Math.max(0, Math.min(1, volume))
    setMicMonitorVolumeSignal(v)
    if (monitorGainNode) monitorGainNode.gain.value = sliderToGain(v)
  }

  const getMicAnalyserNode = () => micAnalyserNode
  const getMicPitchDetector = () => micPitchDetector
  const getMicPitchHistory = () => micPitchHistory
  const getMicStream = () => micManager.getStream()
  const resetMicPitchHistory = () => {
    micPitchHistory = []
  }

  // ── Scoring ─────────────────────────────────────────────────
  const computeScore = (): MicScore => {
    const frameScore = computeFrameScore(comparisonData())
    const notes = heardRun.noteStats()
    return {
      ...frameScore,
      notesTotal: notes.notesTotal,
      notesHit: notes.notesHit,
    }
  }

  const whoseVoice = (
    points: readonly ComparisonPoint[],
    artistLevel: number,
  ): Heard => whoSang(points, heardRun.restsHeard(), artistLevel)

  const judgeRun = (): MicScore | null => {
    settleDelay(-Infinity, Infinity)
    const heard = whoseVoice(comparisonData(), heardRun.artistLevel())
    setNoScore(heard === 'singer' ? null : heard)
    return heard === 'singer' ? computeScore() : null
  }

  const partScore = (whole: MicScore | null): MicScore | null => {
    if (whole === null) return null
    const points = heardRun.judgePart(judgeDelaySec())
    if (points === null) return whole
    const heard = whoseVoice(points, heardRun.partArtistLevel())
    return heard === 'singer' ? computeFrameScore(points) : null
  }

  // What the microphone heard, for a reader outside the mixer: a TV that
  // draws the Karaoke room's stage (live-mic-store.ts). The readings run as
  // far behind the song as the judge looks back. Taken back with the mixer.
  onCleanup(
    publishLiveMic({
      readings: () => micPitchHistory,
      readingLagSec: judgeDelaySec,
      score: computeScore,
    }),
  )

  const resetScore = () => {
    clearComparisonData()
    setScore(null)
    setNoScore(null)
    setShowScore(false)
  }

  // ── Mic Toggle ──────────────────────────────────────────────
  // Set when the owning component is disposed: the next song's mixer may have
  // the microphone by then, under the same name.
  let disposed = false
  // A toggle in flight. A further tap waits for that one's answer, and builds
  // no second, orphaned node graph over the same stream.
  let toggling: Promise<void> | null = null

  const toggleMic = async (): Promise<void> => {
    if (disposed) return
    toggling ??= doToggleMic().finally(() => {
      toggling = null
    })
    await toggling
  }

  const doToggleMic = async () => {
    if (micActive()) {
      // Disconnect our own nodes; the MicManager owns the device and stops the
      // tracks once no other feature holds them.
      micGainNode?.disconnect()
      micAnalyserNode?.disconnect()
      monitorGainNode?.disconnect()
      micGainNode = null
      micAnalyserNode = null
      monitorGainNode = null
      micPitchDetector = null
      micPitchHistory = []
      micManager.release('stem-mixer')
      setMicActive(false)
      setMicEnabled(false)
      setMicPitch(null)
      setMicFault(null)
    } else {
      try {
        const ctx = deps.getAudioCtx() ?? deps.ensureAudioCtx()
        const stream = await micManager.acquire('stem-mixer')
        // Gone while the browser asked. Its cleanup gave the microphone back
        // already, queued behind this very acquire (mic-manager.ts): once more
        // from here took it from the next song's mixer.
        if (disposed) return
        hearOn(ctx, stream)

        micPitchHistory = []
        resetScore()
        setMicActive(true)
        setMicEnabled(true)
        setMicPitch(null)
        setMicFault(null)
      } catch (err: unknown) {
        // MicManager rejects with a classified { kind, message }. The
        // message is the website's; a phone has a line by the kind.
        const fault = err as Partial<MicError> | null | undefined
        const kind = fault?.kind ?? 'unknown'
        setMicFault({
          kind,
          get message() {
            return IS_NATIVE_BUILD
              ? micStartWords(kind)
              : (fault?.message ?? KARAOKE_STAGE.micUnavailable)
          },
        })
        setMicEnabled(false)
      }
    }
  }

  // The shared stream can die under us (OS revoke, a device switch tearing
  // the manager's stream down). Reflect reality: tear down our nodes, drop
  // the stale hold, and flip the signals the mic button and pitch ribbon
  // read — the "icon on over a dead mic" state must be impossible.
  // Deliberately non-reactive: the manager notifies this callback itself.
  // eslint-disable-next-line solid/reactivity
  const unsubscribeManager = micManager.subscribe((state) => {
    if (micActive() && !state.active) {
      // forceReleaseAll clears consumers before it emits (cross-tab handoff or
      // intentional background release). That is a normal off transition,
      // not a red device-error state. An unexpected track/OS loss keeps the
      // consumer registered, so it still gets the useful retry treatment.
      const intentionallyReleased = !state.consumers.includes('stem-mixer')
      micGainNode?.disconnect()
      micAnalyserNode?.disconnect()
      monitorGainNode?.disconnect()
      micGainNode = null
      micAnalyserNode = null
      monitorGainNode = null
      micPitchDetector = null
      micPitchHistory = []
      micManager.release('stem-mixer')
      setMicActive(false)
      setMicEnabled(false)
      setMicPitch(null)
      setMicFault(
        intentionallyReleased
          ? null
          : {
              kind: 'unknown',
              get message() {
                return KARAOKE_STAGE.micLost
              },
            },
      )
      return
    }

    // A refused cross-tab acquire copies MicManager's error into this
    // controller. The root handoff prompt later clears the manager error when
    // it wins the lock, but this controller used to keep the stale copy and
    // leave the mixer mic button red/disabled until a reload.
    if (
      !micActive() &&
      micFault() !== null &&
      state.error === null &&
      state.blockedBy === null
    ) {
      setMicFault(null)
    }
  })

  // Tell the app a voice is being scored, so voice control stands its
  // recognizer down for as long as it is (see mic-store). Mirrored from
  // micActive rather than set inside toggleMic: micActive is also flipped by
  // the manager-state watcher and the sentinel's heal path, and each of
  // those is just as much a start or an end of singing.
  createEffect(() => {
    setSingingCaptureActive(micActive())
  })

  // Watchdog registration: the karaoke mic button + pitch ribbon read
  // micActive — a confirmed icon-on-with-no-live-track mismatch is healed
  // through the normal toggle-off path.
  const unregisterSentinel = registerMicIndicator(
    'stem-mixer',
    // Deliberately non-reactive: the sentinel polls these accessors on its
    // own low-frequency interval — no tracked scope involved.
    // eslint-disable-next-line solid/reactivity
    () => micActive(),
    // eslint-disable-next-line solid/reactivity
    () => {
      if (micActive()) void toggleMic()
    },
  )

  // Release the shared mic device when this panel unmounts (navigating away
  // from Karaoke, playlist advancing to the next song). Unconditional: the
  // manager treats releasing an unheld id as a no-op, and the old
  // `if (!micActive())` guard leaked the hold when unmount raced a pending
  // acquire (micActive flips true only after the acquire resolves).
  onCleanup(() => {
    disposed = true
    // Unconditional, like the device release below: leaving this true would
    // disable voice control app-wide with nothing left mounted to clear it.
    setSingingCaptureActive(false)
    unsubscribeManager()
    unregisterSentinel()
    micGainNode?.disconnect()
    micAnalyserNode?.disconnect()
    monitorGainNode?.disconnect()
    micManager.release('stem-mixer')
  })

  return {
    micEnabled,
    micActive,
    micPitch,
    setMicPitch,
    micLevel,
    micFault,
    micError,
    micMonitorEnabled,
    setMicMonitor,
    micMonitorVolume,
    setMicMonitorVolume,
    comparisonData,
    setComparisonData,
    iterationComparisonData,
    toleranceCents,
    score,
    setScore,
    noScore,
    showScore,
    setShowScore,
    getMicAnalyserNode,
    getMicPitchDetector,
    getMicPitchHistory,
    getMicStream,
    resetMicPitchHistory,
    pushComparison,
    markLoopIteration,
    clearComparisonData,
    settleDelay,
    restsHeard: heardRun.restsHeard,
    artistLevel: heardRun.artistLevel,
    computeScore,
    judgeRun,
    startPart: heardRun.startPart,
    partScore,
    resetScore,
    toggleMic,
  }
}
