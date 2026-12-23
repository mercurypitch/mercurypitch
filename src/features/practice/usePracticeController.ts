// ============================================================
// usePracticeController — mic capture and scoring for the Singing tab
// ============================================================
//
// Owns one mic lease for the duration of the practice run. It calls
// `registerMicIndicator` on start and must release unconditionally on
// unmount -- the device itself is owned by @/lib/mic-manager.ts, and skipping
// the release leaks the mic into whatever page the user visits next.
//
// While Merc sings through the tab (sing-demo-host.ts) the frame loop draws
// his scripted pitch at the transport's beat in place of the mic's, and
// leaves the mic, its detector and every frame listener alone: a mic already
// on stays on, its line paused, and nothing downstream hears his frames.
//
// The controller lives for the whole session, but its frame loop runs only
// while something reads it (frame-loop.ts): the Singing tab on screen, a
// stage subscribed to the frame stream, the practice mic on or its audio
// engine holding the shared mic, a run or count-in, or Merc singing. With
// the Studio or any other tab up and none of those, it asks for no frames,
// even while that tab holds the mic under its own id (Studio's Record).

import type { Accessor, Setter } from 'solid-js'
import { createSignal, onCleanup } from 'solid-js'
import { micStartWords } from '@/components/room-kit/mic-start-words'
import type { RecordingController } from '@/features/recording/useRecordingController'
import type { AudioEngine } from '@/lib/audio-engine'
import { emitCoachEvent } from '@/lib/coach-events'
import { createFrameLoop } from '@/lib/frame-loop'
import { sungBeat } from '@/lib/mic-latency'
import { micManager } from '@/lib/mic-manager'
import { registerMicIndicator } from '@/lib/mic-sentinel'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import type { PlaybackRuntime } from '@/lib/playback-runtime'
import type { PracticeEngine } from '@/lib/practice-engine'
import { micActive, setMicActive, setMicError, showNotification, } from '@/stores'
import { micLatencyMs } from '@/stores/mic-latency-store'
import type { PitchSample } from '@/types'
import type { NoteResult, PitchResult, PracticeResult } from '@/types'
import type { SingDemo } from './sing-demo-host'
import { singDemo } from './sing-demo-host'

export interface PracticeFrame {
  /** Monotonic timestamp for this detection frame. */
  atMs: number
  /** Current transport position when the frame was detected. */
  beat: number
  /** The one result returned by PracticeEngine.update() for this frame. */
  pitch: PitchResult | null
  /** Snapshot of the shared microphone state for this frame. */
  micActive: boolean
}

export type PracticeFrameListener = (frame: PracticeFrame) => void

export interface PracticeController {
  pitchHistory: Accessor<PitchSample[]>
  setPitchHistory: Setter<PitchSample[]>
  currentPitch: Accessor<PitchResult | null>
  noteResults: Accessor<NoteResult[]>
  setNoteResults: Setter<NoteResult[]>
  practiceResult: Accessor<PracticeResult | null>
  setPracticeResult: Setter<PracticeResult | null>
  liveScore: Accessor<number | null>
  setLiveScore: Setter<number | null>
  frequencyData: Accessor<Float32Array | null>
  waveformData: Accessor<Float32Array | null>
  targetPitch: Accessor<number | null>
  setTargetPitch: Setter<number | null>
  countInBeat: Accessor<number>
  isCountingIn: Accessor<boolean>
  /**
   * Subscribe to the canonical app-level pitch frame stream.
   * Consumers must not call PracticeEngine.update() themselves.
   */
  subscribeFrames: (listener: PracticeFrameListener) => () => void
}

interface Deps {
  audioEngine: AudioEngine
  playbackRuntime: PlaybackRuntime
  practiceEngine: PracticeEngine
  recording: RecordingController
  isPlaying: Accessor<boolean>
  isPaused: Accessor<boolean>
  editorIsPlaying: Accessor<boolean>
  /** True while the Singing tab is on screen; its canvas draws every frame. */
  singingOnScreen: Accessor<boolean>
}

export function usePracticeController(deps: Deps): PracticeController {
  const {
    audioEngine,
    playbackRuntime,
    practiceEngine,
    recording,
    editorIsPlaying,
  } = deps

  const [pitchHistory, setPitchHistory] = createSignal<PitchSample[]>([])
  const [currentPitch, setCurrentPitch] = createSignal<PitchResult | null>(null)
  const [noteResults, setNoteResults] = createSignal<NoteResult[]>([])
  const [practiceResult, setPracticeResult] =
    createSignal<PracticeResult | null>(null)
  const [liveScore, setLiveScore] = createSignal<number | null>(null)
  const [frequencyData, setFrequencyData] = createSignal<Float32Array | null>(
    null,
  )
  const [waveformData, setWaveformData] = createSignal<Float32Array | null>(
    null,
  )
  const [targetPitch, setTargetPitch] = createSignal<number | null>(null)
  const [countInBeat, setCountInBeat] = createSignal(0)
  const [isCountingIn, setIsCountingIn] = createSignal(false)
  const frameListeners = new Set<PracticeFrameListener>()
  const [listenerCount, setListenerCount] = createSignal(0)

  const subscribeFrames = (listener: PracticeFrameListener): (() => void) => {
    frameListeners.add(listener)
    setListenerCount(frameListeners.size)
    return () => {
      frameListeners.delete(listener)
      setListenerCount(frameListeners.size)
    }
  }

  // Whether the practice engine's audio engine holds the shared mic, for
  // practice or for another owner of the same engine (guitar practice, the
  // piano game). The frame loop settles the engine's mic state against that
  // engine's every frame (PracticeEngine.isMicActive), so it runs while that
  // engine holds the mic. A feature that holds it under its own id (Studio's
  // recorder, the stem mixer, Ear Lab) changes nothing a frame reads, and
  // used to cost 60 frames a second all the same.
  const [engineHoldsMic, setEngineHoldsMic] = createSignal(false)
  onCleanup(
    micManager.subscribe((state) =>
      setEngineHoldsMic(
        state.active && state.consumers.includes(audioEngine.micConsumerId),
      ),
    ),
  )

  /**
   * Where the trace goes: the beat a frame arriving now was sung on. The scorer
   * already credits it to the note that was running a round trip ago, so a
   * trace drawn at the arrival beat would sit beside the note it was scored
   * against. A no-op until a device is measured.
   */
  const traceBeat = (beat: number): number =>
    sungBeat(beat, micLatencyMs(), audioEngine.getBpm?.() ?? 120)

  // Wire practice engine callbacks. This controller lives for the whole app
  // session and is the one place the shared mic-state signal gets updated,
  // so the subscription is never removed.
  practiceEngine.addCallbacks({
    onPitchDetected: (pitch) => {
      setCurrentPitch(pitch)
      if (pitch && pitch.frequency > 0 && pitch.clarity >= 0.2) {
        setFrequencyData(audioEngine.getFrequencyData())
        // A Merc tour's "sing any note" step waits for this; free otherwise.
        emitCoachEvent('pitch-detected')
      }
    },
    onNoteComplete: (result) => {
      setNoteResults((prev) => [...prev, result])
      const allResults = [...noteResults(), result]
      setLiveScore(practiceEngine.calculateScore(allResults))
    },
    onMicStateChange: (active, error, kind) => {
      setMicActive(active)
      // A Merc tour's "start the mic" step waits for the engine to have it,
      // not for the tap, and says how to let Merc hear when it could not
      // ("[PracticeEngine] Mic start failed"). Free while no tour listens.
      if (active) emitCoachEvent('mic-on')
      if (error !== undefined && error !== '') {
        const words =
          IS_NATIVE_BUILD && kind !== undefined ? micStartWords(kind) : error
        emitCoachEvent('mic-failed')
        setMicError(words)
        showNotification(words, 'error')
      } else {
        setMicError(null)
      }
    },
  })

  // Mic sentinel: the global singing/compose icon reads micActive — register
  // it so a confirmed "icon on with no live track" mismatch is reported and
  // healed through the engine's own stop path (which emits, so the signal
  // and the pipeline settle together). App-lifetime, like the callbacks.
  registerMicIndicator(
    'practice',
    () => micActive(),
    () => practiceEngine.stopMic(),
  )

  // A scored run is in progress whenever the transport is rolling with the mic
  // on. Nothing may take the device until it stops — a run cut off halfway
  // scores as a bad performance, which is a worse lie than a mic left open.
  micManager.registerRunGuard(
    'practice-run',
    () => micActive() && deps.isPlaying(),
  )

  // Count-in tracking
  playbackRuntime.on('countIn', (e: { countIn?: number }) => {
    setCountInBeat(e?.countIn ?? 0)
    setIsCountingIn(true)
  })
  playbackRuntime.on('countInComplete', () => {
    setIsCountingIn(false)
    setCountInBeat(0)
  })

  /** One frame of Merc's line: his pitch at the beat, drawn as a singer's is. */
  const drawDemoFrame = (demo: SingDemo): void => {
    const running = deps.isPlaying() && !isCountingIn()
    const beat = playbackRuntime.getCurrentBeat()
    const pitch = running ? demo.pitchAt(beat) : null
    setCurrentPitch(pitch)
    if (!running) return
    setPitchHistory((prev) => {
      // A rest closes his line with one gap, as a singer's silence does.
      const last = prev.at(-1)
      if (pitch === null && (last === undefined || last.freq === null)) {
        return prev
      }
      // His voice and his line share the transport's beat: no mic round trip.
      const sample: PitchSample =
        pitch === null
          ? { freq: null, time: beat }
          : { freq: pitch.frequency, time: beat, cents: pitch.cents }
      const next = [...prev, sample]
      return next.length > 2000 ? next.slice(-2000) : next
    })
  }

  // Animation loop. The Singing tab's canvas repaints from every frame's
  // pitch, even a silent one, so the loop runs while the tab is on screen.
  createFrameLoop({
    active: () =>
      deps.singingOnScreen() ||
      listenerCount() > 0 ||
      micActive() ||
      engineHoldsMic() ||
      deps.isPlaying() ||
      editorIsPlaying() ||
      isCountingIn() ||
      singDemo() !== null,
    frame: () => {
      const demo = singDemo()
      if (demo !== null) {
        drawDemoFrame(demo)
        return
      }
      const pitch = practiceEngine.update()
      const beat = playbackRuntime.getCurrentBeat()
      const micIsActive = practiceEngine.isMicActive()
      const frame: PracticeFrame = {
        atMs: performance.now(),
        beat,
        pitch,
        micActive: micIsActive,
      }

      // PracticeEngine.update() has exactly one app-level owner. Downstream
      // features observe that result through this stream instead of starting
      // competing detector loops. One faulty observer must not interrupt the
      // remaining listeners or the animation loop.
      for (const listener of [...frameListeners]) {
        try {
          listener(frame)
        } catch (error) {
          console.error(
            '[usePracticeController] pitch-frame listener failed:',
            error,
          )
        }
      }

      // Collect the trace only while the transport runs. Without the gate,
      // singing with the mic on after stop/pause kept appending samples at
      // the frozen/reset beat — a second glowing "live" dot parked at that
      // x (next to the left live marker, or mid-canvas when paused) that
      // still tracked pitch, plus a stray connector line into the
      // preserved run trace.
      const transportActive = deps.isPlaying() || editorIsPlaying()
      if (
        transportActive &&
        pitch &&
        pitch.frequency > 0 &&
        pitch.clarity >= 0.2
      ) {
        setPitchHistory((prev) => {
          const next = [
            ...prev,
            {
              freq: pitch.frequency,
              time: traceBeat(beat),
              cents: pitch.cents,
            },
          ]
          return next.length > 2000 ? next.slice(-2000) : next
        })
      } else if (transportActive) {
        // Unvoiced frame mid-run: close the current line segment with ONE
        // gap marker so silence renders as a gap — previously the last
        // sung note was connected straight across to the next detection
        // (often a breath/rumble artifact), a violent vertical spike.
        setPitchHistory((prev) => {
          const last = prev[prev.length - 1]
          if (last === undefined || last.freq === null) return prev
          return [...prev, { freq: null, time: traceBeat(beat) }]
        })
      }

      // Recording integration
      recording.processPitchFrame(pitch, beat, editorIsPlaying())

      // Capture waveform data when mic is active
      if (micIsActive) {
        setWaveformData(practiceEngine.getWaveformData())
      }
    },
  })

  onCleanup(() => {
    frameListeners.clear()
  })

  return {
    pitchHistory,
    setPitchHistory,
    currentPitch,
    noteResults,
    setNoteResults,
    practiceResult,
    setPracticeResult,
    liveScore,
    setLiveScore,
    frequencyData,
    waveformData,
    targetPitch,
    setTargetPitch,
    countInBeat,
    isCountingIn,
    subscribeFrames,
  }
}
