// ============================================================
// StemMixer Audio Controller — audio engine, transport, RAF tick
// ============================================================

import { fetchAssetBytes } from '@irchiinnuss/mobile-runtime/asset-fetch'
import type { Accessor, Setter } from 'solid-js'
import { batch, createEffect, createMemo, createSignal, on, onCleanup, } from 'solid-js'
import { KARAOKE_STAGE } from '@/components/karaoke-stage.messages'
import type { AudioContextLease } from '@/lib/audio-context-lease'
import { audioReporter, describeAudioError } from '@/lib/audio-diagnostics'
import { stripAudioExtension } from '@/lib/audio-file-name'
import { installAudioUnlock, unlockForPlayback } from '@/lib/audio-unlock'
import { IS_DIAGNOSTIC_BUILD } from '@/lib/defaults'
import { analysisFps, deviceClass as sessionDeviceClass, presentationFps, readDeviceProbe, recordAnimationFrame, } from '@/lib/device-tier'
import type { DownloadProgress } from '@/lib/fetch-progress'
import { aggregateProgress, fetchArrayBufferWithProgress, } from '@/lib/fetch-progress'
import { rmsOfTimeData } from '@/lib/mic-level'
import type { ComparisonPoint, MicScore } from '@/lib/mic-scoring'
import { hasJudgedComparisons } from '@/lib/mic-scoring'
import type { MidiNoteEvent } from '@/lib/midi-generator'
import { buildMidiFile, DEFAULT_BPM, detectNotes, MIDI_NOTE_RANGE, PITCH_DETECTOR_DEFAULTS, synthesizeMidiBuffer, } from '@/lib/midi-generator'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { hearOutput, outputKept, outputStarting, restartOutput, } from '@/lib/output-keeper'
import type { DetectedPitch } from '@/lib/pitch-detector'
import { PitchDetector } from '@/lib/pitch-detector'
import { freqToMidiFloat } from '@/lib/pitch-pipeline/log-pitch'
import { createOctaveCorrector } from '@/lib/pitch-pipeline/octave-corrector'
import { createRunningMedian } from '@/lib/pitch-pipeline/running-median'
import { getPitchWindowResumeState } from '@/lib/pitch-window'
import { platform } from '@/lib/platform'
import { asPlaybackCause, playbackCause } from '@/lib/playback-cause'
import { freqToMidi, midiToFreq, midiToNote } from '@/lib/scale-data'
import { readCachedSongAudio, writeCachedSongAudio, } from '@/lib/song-audio-cache'
import { safeBpm, shownNotesToMidiEvents } from '@/lib/vocal-notation'
import { sliderToGain } from '@/lib/volume-curve'
import { audioRoute } from '@/stores/audio-route-store'
import { streamFeed, watchSongClock } from './clock-watchdog'
import { createStemMixerFrameScheduler } from './frame-scheduler'
import { createHiddenClock } from './hidden-clock'
import type { LoopPointPlacement } from './loop-points'
import { LOOP_MIN_GAP, loopSpan, placeLoopPoint as placeLoop, } from './loop-points'
import { buildSoftClipCurve, loadMusicLevel, MUSIC_LEVEL, persistMusicLevel, } from './master-headroom'
import type { StemMixerPerformanceSnapshot } from './performance-diagnostics'
import { createStemMixerPerformanceDiagnostics, hasStemMixerPerformanceActivity, selectLatestActivePerformanceSnapshot, } from './performance-diagnostics'
import type { EditableNote } from './pitch-edit-model'
import { START_CHECK_MS, watchClockMoves, watchPlaybackReturn, } from './playback-return-watch'
import { createStemKeyControl } from './stem-key-control'
import { audibleSongTime as songTimeHeard, shiftDetectedPitch, } from './stem-key-timing'
import type { SongPathLog } from './stem-load-path'
import { createSongPathLog, PATH_SOURCE } from './stem-load-path'
import type { StreamRefusal } from './stem-memory'
import { decodedBudgetBytes, decodedStemBytes, fitStems, HOSTED_WHOLE_DECODE_MAX_BYTES, mb, needsStreamingMessage, stemLoadConcurrency, streamedStemBytes, } from './stem-memory'
import { stemTrackIsAudible } from './stem-mix-state'
import { fillPeakEnvelopeWindow, markEnvelopeWritten, } from './stem-peak-envelope'
import type { StemStream } from './stem-stream-source'
import { canStreamStems, readStemShape } from './stem-stream-source'
import type { StreamedStem } from './stem-streaming-load'
import { loadStreamedStem } from './stem-streaming-load'
import { decodePastGuard, noStreamForced } from './stream-switches'
import type { StreamingStemVoice } from './streaming-stem-voice'
import { createStreamingStemVoice } from './streaming-stem-voice'
import type { PitchNote } from './types'

// ── Types ──────────────────────────────────────────────────────

/**
 * Stages of a stem load, in order. Split out because they fail differently
 * for the user: `connecting` and `downloading` are the network's fault and can
 * be waited out, `decoding` is the device's and cannot.
 */
export type StemLoadPhase = 'connecting' | 'downloading' | 'decoding'

interface StemTrack {
  label: string
  url: string
  color: string
  /**
   * On the buffered path this is the audio. On the streamed path it is only
   * the waveform's peak envelope — mono, a few kilohertz — and the audio comes
   * from `stream`. Everything that draws reads it either way; nothing that
   * draws can tell the difference.
   */
  buffer: AudioBuffer | null
  gainNode: GainNode | null
  analyserNode: AnalyserNode | null
  sourceNode: AudioBufferSourceNode | null
  /** Streamed path only: the decoder playback pulls its windows from. */
  stream?: StemStream | null
  /** Streamed path only: what `sourceNode` is on the buffered one. */
  streamVoice?: StreamingStemVoice | null
  muted: boolean
  soloed: boolean
  volume: number
}

/** `Promise.allSettled`'s result shape, for one awaited call at a time. */
async function settleOne<T>(
  run: () => Promise<T>,
): Promise<PromiseSettledResult<T>> {
  try {
    return { status: 'fulfilled', value: await run() }
  } catch (reason) {
    return { status: 'rejected', reason }
  }
}

/** What one stem load produced, whichever path produced it. */
interface LoadedStem {
  /** Audio on the buffered path, the waveform's envelope on the streamed one. */
  buffer: AudioBuffer
  stream?: StemStream
  /** The song's real length — the envelope's is rounded to a bucket. */
  durationSeconds: number
  residentBytes: number
}

interface CanvasView {
  syncCanvasSizes: () => void
  drawWaveformOverview: () => void
  drawLiveWaveform: () => void
  drawPitchCanvas: () => void
  drawMidiCanvas: () => void
  isUserPanning?: () => boolean
}

export interface StemMixerAudioDeps {
  // Track signals
  vocal: Accessor<StemTrack>
  setVocal: Setter<StemTrack>
  instrumental: Accessor<StemTrack>
  setInstrumental: Setter<StemTrack>
  midi: Accessor<StemTrack>
  setMidi: Setter<StemTrack>
  /** Dynamic extra tracks (instrument parts like drums/bass/guitar) —
   *  loaded and reset alongside the named three; the transport already
   *  handles any number of tracks via tracks(). */
  extras: Accessor<StemTrack[]>
  setExtras: Setter<StemTrack[]>
  tracks: Accessor<StemTrack[]>
  anySoloed: Accessor<boolean>

  // Window
  PITCH_WINDOW_FILL_RATIO: number

  // MIDI state setters
  midiNotes: Accessor<MidiNoteEvent[]>
  setMidiNotes: Setter<MidiNoteEvent[]>
  /**
   * The MIDI Melody panel's melody (vocal-notation.ts `panelMelody`), which
   * Download MIDI saves: notes in seconds, written at `bpm`. Absent, or
   * null: the raw detection is saved at 120, as before the panel had one.
   */
  shownMelody?: () => { notes: readonly EditableNote[]; bpm: number } | null

  // Canvas (for RAF tick)
  canvas: CanvasView

  // Lyrics (for RAF tick)
  updateCurrentLine: () => void
  setCurrentLineIdx: (idx: number) => void
  setUserScrolled: (v: boolean) => void
  /** Plain snapshot accessor: true while the lyric mapper owns interaction. */
  lyricsMappingActive?: () => boolean

  // Mic comparison (for RAF tick) — simplified in Phase 5a
  micActive: Accessor<boolean>
  getMicAnalyserNode: () => AnalyserNode | null
  getMicPitchDetector: () => PitchDetector | null
  getMicPitchHistory: () => PitchNote[]
  setMicPitch: Setter<DetectedPitch | null>
  comparisonData: Accessor<ComparisonPoint[]>
  /** Feed one RAF frame into the compare engine (0 = unvoiced side). */
  pushComparison: (timeSec: number, refFreq: number, micFreq: number) => void
  /** New loop iteration begins (loop wrap) — scopes the live metrics bar. */
  markLoopIteration: () => void
  /** Drop accumulated comparison data (fresh run after a stop). */
  clearComparisonData: () => void
  resetMicPitchHistory: () => void

  // Scoring (called by handleStop / handleRestart)
  /** The score of the run that stops here, or null for one that has none. */
  computeScore: () => MicScore | null
  setScore: Setter<MicScore | null>
  setShowScore: Setter<boolean>
  resetScore: () => void

  // Props
  stems: { vocal?: string; instrumental?: string; vocalMidi?: string }
  practiceMode?: 'vocal' | 'instrumental' | 'full' | 'midi'
  requestedStems?: { midi?: boolean }
  songTitle: string

  /** Karaoke mode: the vocal starts silent, and its pitch is on the screen all
   *  the same, the microphone on or off. */
  karaokeReferenceVocal?: Accessor<boolean>
  /** Fired only when playback reaches the end of the track naturally (not on a
   *  manual stop). Used by the karaoke playlist to advance to the next song. */
  onPlaybackEnded?: () => void
  /** First detector-validated live mic pitch in the supported singing range. */
  onValidMicPitch?: () => void
  /** A score built from at least one judged reference/mic comparison frame. */
  onScoreCreated?: (score: MicScore) => void
  /** Karaoke voice-history capture follows the transport without owning it. */
  onPlaybackStarted?: () => void
  onPlaybackPaused?: () => void
  onPlaybackStopped?: (score: MicScore | null) => void
  onPlaybackDiscarded?: () => void
  onMicFrame?: (frame: { f0: number; conf: number; rms: number }) => void

  /** Karaoke key, −6..+6 semitones; speed never changes it. */
  keyShift?: Accessor<number>
  /** Drums skip the shifter (delayed to stay in time). Default true. */
  keepDrums?: Accessor<boolean>
  /** The guide vocal reaches the speakers; a silent guide is not shifted. */
  vocalAudible?: Accessor<boolean>
  /** Pitch Studio edits the song's own notes: play the original key. */
  keyShiftSuspended?: Accessor<boolean>

  showNotification: (
    msg: string,
    type?: 'info' | 'success' | 'warning' | 'error',
  ) => void

  /**
   * Stream the stems whatever the device class says. The native Karaoke room
   * asks for it: an Android tablet's user agent reads as a desktop and a phone
   * on its side is not narrow, and the full decode either one was handed is
   * the 180 MB a phone cannot hold (K9).
   */
  forceStream?: boolean
  /**
   * Build on a room's lent context instead of constructing one. The room
   * gives the claim back, and the broker suspends the clock when nobody
   * holds one (REQ-NRM-039).
   */
  audioLease?: AudioContextLease
  /**
   * Keep noticing the song's end while the page is hidden: a room that lets
   * a song play behind another app (hidden-clock.ts).
   */
  followEndWhileHidden?: boolean
  /**
   * The room keeps the song playing behind another app ("Keep playing in the
   * background", or the lyrics window). On iOS the trip there parks Web
   * Audio, and the clock is then resumed rather than the song paused.
   */
  keepsPlayingHidden?: () => boolean
}

export interface StemMixerAudioController {
  // Signals (accessors only — controller owns the signals)
  loading: Accessor<boolean>
  /** The stems play from a stream (a phone, the app's hosted room), so the
   *  vocal is never decoded whole and nothing here can read its samples. */
  streamsStems: boolean
  loadError: Accessor<string>
  /** False when loading again cannot change the answer (the device, not
   *  the network, is what stands in the way): no Retry is offered. */
  loadErrorRetryable: Accessor<boolean>
  /**
   * Why the song was refused rather than decoded whole, when it was: the
   * stage then offers the way to the switch that can change it, where there
   * is one (a test build's Developer screen). Null for any other outcome.
   */
  loadRefusal: Accessor<StreamRefusal | null>
  loadProgress: Accessor<number>
  /**
   * What the load is doing right now. `connecting` is the wait for the first
   * response header, which on a slow link used to be several silent minutes of
   * "0%"; `decoding` is `decodeAudioData`, which has no progress of its own.
   */
  loadPhase: Accessor<StemLoadPhase>
  /** Bytes downloaded so far across every stem in this load. */
  loadedBytes: Accessor<number>
  /** Expected total, or `null` when no stem declared a `Content-Length`. */
  totalBytes: Accessor<number | null>
  midiGenerating: Accessor<boolean>
  midiProgress: Accessor<number>
  midiPhase: Accessor<'detecting' | 'synthesizing' | 'rendering'>
  playing: Accessor<boolean>
  /**
   * The system took the sound while the song played (a call, Siri, another
   * app), and the song paused for it. Until the singer next plays, pauses or
   * stops it.
   */
  interrupted: Accessor<boolean>
  /**
   * The song's clock stopped while it played and stood still after it was
   * asked back, so the song was paused (clock-watchdog.ts). A room that
   * hosts the mixer says why. Until the singer next plays, pauses or stops.
   */
  stalled: Accessor<boolean>
  elapsed: Accessor<number>
  /** Song position that has reached the output device, for lyric visuals. */
  audibleElapsed: Accessor<number>
  /**
   * Goes up by one each time the position jumps rather than runs on: a seek,
   * a tap on a lyric line, a loop going round, a stop or a restart. Lets a
   * listener that must not follow every frame (the system's media controls)
   * hear about the moves that matter.
   */
  jumps: Accessor<number>
  /**
   * Goes up by one each time the song's clock starts running while the song
   * plays: a press of play, its resume behind the app, its cycle on the way
   * back. WebKit then counts the clock as the sound that started last, and
   * the lock screen's carrier has to be put back in front of it
   * (packages/mobile-runtime/src/carrier-in-front.ts).
   */
  clockStarts: Accessor<number>
  duration: Accessor<number>
  currentPitch: Accessor<DetectedPitch | null>

  // Window signals
  windowStart: Accessor<number>
  setWindowStart: Setter<number>
  windowDuration: Accessor<number>
  setWindowDuration: Setter<number>

  /** How loud the mix runs, 0.35..2. Persisted; 0.7 is the historic fixed value. */
  musicLevel: Accessor<number>
  /** Sets and stores the music level, ramping the live bus. Returns what stuck. */
  setMusicLevel: (value: number) => number
  /** The slider's own bounds, so the control cannot disagree with the store. */
  musicLevelRange: {
    min: number
    max: number
    step: number
    defaultValue: number
  }

  // Audio engine
  ensureAudioCtx: () => AudioContext
  disconnectSources: () => void
  loadStems: () => Promise<void>
  /** Incremental single-stem add for the "Add stem" pills — no loading
   *  overlay, joins a running mix in sync. Resolves false on failure. */
  addExtraStem: (input: {
    label: string
    color: string
    url: string
  }) => Promise<boolean>

  // Transport
  handlePlay: () => void
  handlePause: () => void
  handleFadeOut: () => void
  /**
   * The shared clock is about to stop: a playing song pauses with its fade.
   * Returns the milliseconds the fade needs before the clock may stop, the
   * key shifter's tail included.
   */
  prepareToSuspend: () => number
  /**
   * The milliseconds left of the fade the last stop started (a pause, or
   * the sources let go), the key shifter's tail included: the graph and the
   * clock wait that long.
   */
  releaseLeft: () => number
  handleStop: () => void
  handleRestart: () => void
  seekTo: (time: number) => void
  /**
   * Seconds into the song by the audio clock this instant: `elapsed` moves
   * with the frames, and behind another app once a second.
   */
  positionNow: () => number
  speed: Accessor<number>
  setSpeed: (speed: number) => void

  // Key shift
  /** Extra delay the key shifter adds on the way to the speakers; 0 unshifted. */
  keyShiftLatencySec: () => number
  /** False without AudioWorklet, or once the engine failed to load. */
  keyShiftAvailable: Accessor<boolean>
  /** The key the listener hears: 0 in Pitch Studio or without the engine. */
  effectiveShift: Accessor<number>

  // Loop: A and B in seconds, null until set (see loop-points.ts)
  loopEnabled: Accessor<boolean>
  setLoopEnabled: Setter<boolean>
  loopStart: Accessor<number | null>
  setLoopStart: Setter<number | null>
  loopEnd: Accessor<number | null>
  setLoopEnd: Setter<number | null>
  /**
   * Set A or B at `time` by the loop-point rule, or refuse it with the
   * reason. A placed B turns the loop on.
   */
  placeLoopPoint: (which: 'A' | 'B', time: number) => LoopPointPlacement
  /**
   * Move a mark along the timeline by the same rule. The loop stays on or
   * off as it was: a dragged or stepped B reshapes the loop, it does not
   * turn one on.
   */
  moveLoopPoint: (which: 'A' | 'B', time: number) => LoopPointPlacement
  /** The least time between A and B that placeLoopPoint accepts. */
  loopMinGap: number
  clearLoop: () => void
  loopCount: Accessor<number>
  resetLoopCount: () => void

  // Download
  handleDownload: (track: StemTrack) => Promise<void>

  // Pitch history (read by canvas)
  getPitchHistory: () => PitchNote[]
  setPitchHistory: (history: PitchNote[]) => void

  // Opt-in playback diagnostics (exposed through window.__stemMixerDebug)
  startPerformanceDebug: () => void
  stopPerformanceDebug: () => StemMixerPerformanceSnapshot
  getPerformanceSnapshot: () => StemMixerPerformanceSnapshot

  // Ref accessors (for onCleanup)
  getAudioCtx: () => AudioContext | null
  getRafId: () => number
  /**
   * Take the mixer's own nodes off the context and forget it, without
   * closing it: the way out for a mixer on a lent context. The next
   * `ensureAudioCtx` builds a fresh graph on whatever the lease lends.
   * A fade still running is cut off with the nodes: wait `releaseLeft()`.
   * The key graph is let go here and nowhere else, so the fade plays through it.
   */
  detachGraph: () => void
}

// ── Constants ──────────────────────────────────────────────────

const FFT_SIZE = 256
const PITCH_FFT_SIZE = 1024

/** Somewhere to read a stem's sound for its pitch. */
function createPitchTap(ctx: AudioContext): AnalyserNode {
  const tap = ctx.createAnalyser()
  tap.fftSize = PITCH_FFT_SIZE
  tap.smoothingTimeConstant = 0.3
  return tap
}
const FADE_OUT_MS = 50
/**
 * iOS parks Web Audio as the app goes behind another and the page hides,
 * in either order and within moments. An interruption this soon after the
 * page hid is that trip; one later is another app taking the sound.
 */
export const ENTERING_BACKGROUND_MS = 1500
/** How long an interruption in front waits for the page to hide. */
export const LEAVE_WAIT_MS = 700
/** Slack after the fade before a source may stop (tail below -40 dB). */
export const STEM_STOP_SLACK_SECS = 0.03
/**
 * A fade out and its slack, by the wall clock: what a stopping clock waits,
 * before the key shifter's own latency is added (disconnectSources).
 */
const releaseMs = (fadeMs: number): number =>
  Math.round(fadeMs + STEM_STOP_SLACK_SECS * 1000)
/** A pause the song makes by itself, for a card: the music goes, not stops. */
const SLOW_FADE_OUT_MS = 1200

/**
 * Close one stem's gain with the documented release shape
 * (docs/agent/MISTAKES.md, pop-free audio): anchor, then asymptotic decay —
 * the 50 ms LINEAR fade this replaced is the "squeezed pop" at a silence
 * boundary. Tolerates nodes whose context is already gone. Exported for
 * tests: jsdom cannot host the whole controller, and this arithmetic is
 * what regressions attack.
 */
export function closeStemGain(
  gain: AudioParam,
  now: number,
  fadeOutSecs: number,
): void {
  try {
    gain.cancelScheduledValues(now)
    gain.setValueAtTime(gain.value, now)
    gain.setTargetAtTime(0, now, fadeOutSecs / 5)
  } catch (_) {
    /* already disconnected */
  }
}
/** Ceiling for pitch detection and scoring. The device tier lowers it. */
const MAX_ANALYSIS_FRAMES_PER_SECOND = 30
const PERFORMANCE_LOG_INTERVAL_MS = 2000

/** The live-pitch activation milestone uses the same supported range as the
 * scorer, so detector noise outside the product's singing range cannot count. */
export function isSupportedLiveMicPitch(
  pitch: DetectedPitch | null | undefined,
): pitch is DetectedPitch {
  if (
    pitch === null ||
    pitch === undefined ||
    !Number.isFinite(pitch.frequency) ||
    pitch.frequency <= 0
  ) {
    return false
  }
  const midi = freqToMidi(pitch.frequency)
  return midi >= MIDI_NOTE_RANGE.min && midi <= MIDI_NOTE_RANGE.max
}

// ── Controller ─────────────────────────────────────────────────

export const useStemMixerAudioController = (
  deps: StemMixerAudioDeps,
): StemMixerAudioController => {
  // ── Signals (owned by controller) ─────────────────────────────
  const [loading, setLoading] = createSignal(true)
  // Why the song cannot play: kept as the reader of a line, not as its words,
  // so the card that shows it follows the app language.
  const [loadErrorLine, setLoadErrorLine] = createSignal<{
    read: () => string
  }>({ read: () => '' })
  const loadError = createMemo(() => loadErrorLine().read())
  const setLoadErrorLocal = (read: () => string): void => {
    setLoadErrorLine({ read })
  }
  const [loadErrorRetryable, setLoadErrorRetryable] = createSignal(true)
  const [loadRefusal, setLoadRefusal] = createSignal<StreamRefusal | null>(null)
  const [loadProgress, setLoadProgressLocal] = createSignal(0)
  const [loadPhase, setLoadPhaseLocal] =
    createSignal<StemLoadPhase>('connecting')
  const [loadedBytes, setLoadedBytesLocal] = createSignal(0)
  const [totalBytes, setTotalBytesLocal] = createSignal<number | null>(null)
  const [midiGenerating, setMidiGeneratingLocal] = createSignal(false)
  const [midiProgress, setMidiProgressLocal] = createSignal(0)
  const [midiPhase, setMidiPhaseLocal] = createSignal<
    'detecting' | 'synthesizing' | 'rendering'
  >('detecting')
  const [playing, setPlayingLocal] = createSignal(false)
  const [interrupted, setInterrupted] = createSignal(false)
  const reportPlayback = audioReporter(PATH_SOURCE)
  const [elapsed, setElapsed] = createSignal(0)
  const [audibleElapsed, setAudibleElapsed] = createSignal(0)
  const [jumps, setJumps] = createSignal(0)
  const [clockStarts, setClockStarts] = createSignal(0)
  const jumped = (): void => {
    setJumps((count) => count + 1)
  }
  const [duration, setDuration] = createSignal(0)
  const [currentPitch, setCurrentPitch] = createSignal<DetectedPitch | null>(
    null,
  )
  const [windowStart, setWindowStart] = createSignal(0)
  const [windowDuration, setWindowDuration] = createSignal(30)
  const [speed, setSpeedLocal] = createSignal(1.0)

  // ── Key shift ─────────────────────────────────────────────────
  // Stems reach the master through the key graph's buses; at key 0 and
  // speed 1 those buses go straight through. See stem-key-control.ts.
  const keyControl = createStemKeyControl({
    keyShift: () => deps.keyShift?.() ?? 0,
    suspended: () => deps.keyShiftSuspended?.() ?? false,
    vocalAudible: () => deps.vocalAudible?.() ?? true,
    speed,
    playing: () => playing(),
    keepDrums: () => deps.keepDrums?.() ?? true,
    hasDrums: () => deps.tracks().some((track) => track.label === 'Drums'),
    // Phones and televisions take the lighter engine setting.
    preset: sessionDeviceClass() === 'desktop' ? 'default' : 'cheaper',
    onUnavailable: (error) => {
      console.warn('[StemMixer] key change unavailable:', error)
      deps.showNotification(KARAOKE_STAGE.keyUnavailable, 'warning')
    },
  })

  // ── Music level ─────────────────────────────────────────────
  // The master used to be a hardcoded 0.7 with no way to reach it. On iOS a
  // live mic drops the whole page's output and nothing in the app can undo
  // that; this is the singer's way to take the level back.
  const [musicLevel, setMusicLevelLocal] = createSignal(loadMusicLevel())

  const setMusicLevel = (value: number): number => {
    const stored = persistMusicLevel(value)
    setMusicLevelLocal(stored)
    if (mainGain && audioCtx) {
      const now = audioCtx.currentTime
      try {
        mainGain.gain.cancelScheduledValues(now)
        mainGain.gain.setValueAtTime(mainGain.gain.value, now)
        // A ramp, not a write: a step on a live bus is a click.
        mainGain.gain.linearRampToValueAtTime(stored, now + 0.05)
      } catch {
        mainGain.gain.value = stored
      }
    }
    return stored
  }

  // ── Loop signals ────────────────────────────────────────────
  const [loopEnabled, setLoopEnabled] = createSignal(false)
  const [loopStart, setLoopStart] = createSignal<number | null>(null)
  const [loopEnd, setLoopEnd] = createSignal<number | null>(null)
  const [loopCount, setLoopCount] = createSignal(0)
  /** The span the clock wraps in, or null when it plays straight on. */
  const activeLoop = () =>
    loopSpan(loopEnabled(), { start: loopStart(), end: loopEnd() }, duration())

  // When the user manually seeks outside the loop region, we stop
  // enforcing the loop boundary until playback re-enters A–B.
  let seekedOutsideLoop = false

  // ── Mutable refs ─────────────────────────────────────────────
  let audioCtx: AudioContext | null = null
  let mainGain: GainNode | null = null
  let softClipNode: WaveShaperNode | null = null
  /** The vocal after its volume control, as one hears it... */
  let vocalAnalyser: AnalyserNode | null = null
  /** ...and before it: the song a singer is scored against. */
  let songAnalyser: AnalyserNode | null = null
  let pitchDetector: PitchDetector | null = null
  let rafId = 0
  let wallPlayStart = 0
  let bufferPlayStart = 0
  let playbackSpeed = 1.0
  let pauseOffset = 0
  let pitchHistory: PitchNote[] = []
  let mappingWasActive = false
  let validMicPitchReported = false
  // Read once per controller, not per frame: the tier is stable for a session
  // apart from a one-way demotion, and the mixer is remounted on every song.
  // A capable device keeps the historical behaviour exactly — an uncapped
  // presentation rate and 30 Hz analysis.
  const frameScheduler = createStemMixerFrameScheduler(
    Math.min(MAX_ANALYSIS_FRAMES_PER_SECOND, analysisFps()),
    presentationFps(),
    () => deps.micActive(),
  )
  const performanceDiagnostics = createStemMixerPerformanceDiagnostics()
  let performanceLogTimer: ReturnType<typeof setInterval> | null = null
  let lastActivePerformanceSnapshot: StemMixerPerformanceSnapshot | null = null
  const vocalTimeData = new Float32Array(PITCH_FFT_SIZE)
  let micTimeData: Float32Array<ArrayBuffer> | null = null
  // Stable callbacks avoid allocating four new closures per animation frame
  // while diagnostics are disabled (the normal production path).
  const drawOverviewFrame = () => deps.canvas.drawWaveformOverview()
  const drawPitchFrame = () => deps.canvas.drawPitchCanvas()
  const drawMidiFrame = () => deps.canvas.drawMidiCanvas()
  const drawLiveFrame = () => deps.canvas.drawLiveWaveform()

  const logPerformanceSnapshot = (
    snapshot: StemMixerPerformanceSnapshot,
  ): void => {
    const rows: Record<
      string,
      {
        ratePerSecond: string
        averageMs: string
        worstMs: string
        calls: number
        longFrames: number | string
      }
    > = {
      animation: {
        ratePerSecond: snapshot.animation.fps.toFixed(1),
        averageMs: snapshot.animation.averageIntervalMs.toFixed(2),
        worstMs: snapshot.animation.worstIntervalMs.toFixed(2),
        calls: snapshot.animation.frames,
        longFrames: snapshot.animation.longFrames,
      },
    }

    for (const [stage, stats] of Object.entries(snapshot.stages)) {
      rows[stage] = {
        ratePerSecond: stats.callsPerSecond.toFixed(1),
        averageMs: stats.averageMs.toFixed(2),
        worstMs: stats.worstMs.toFixed(2),
        calls: stats.calls,
        longFrames: '—',
      }
    }

    console.info(
      `[StemMixer performance] ${snapshot.sampledMs.toFixed(0)} ms sample`,
    )
    console.table(rows)
  }

  const getPerformanceSnapshot = (): StemMixerPerformanceSnapshot =>
    selectLatestActivePerformanceSnapshot(
      performanceDiagnostics.snapshot(),
      lastActivePerformanceSnapshot,
    )

  const startPerformanceDebug = (): void => {
    if (performanceLogTimer !== null) clearInterval(performanceLogTimer)
    lastActivePerformanceSnapshot = null
    performanceDiagnostics.start()
    console.info(
      '[StemMixer performance] Recording. Call window.__stemMixerDebug.performance.stop() to finish.',
    )
    performanceLogTimer = setInterval(() => {
      const snapshot = performanceDiagnostics.snapshot()
      if (hasStemMixerPerformanceActivity(snapshot)) {
        lastActivePerformanceSnapshot = snapshot
      }
      logPerformanceSnapshot(snapshot)
      performanceDiagnostics.reset()
    }, PERFORMANCE_LOG_INTERVAL_MS)
  }

  const stopPerformanceDebug = (): StemMixerPerformanceSnapshot => {
    if (performanceLogTimer !== null) {
      clearInterval(performanceLogTimer)
      performanceLogTimer = null
    }
    const currentSnapshot = performanceDiagnostics.enabled()
      ? performanceDiagnostics.stop()
      : performanceDiagnostics.snapshot()
    const snapshot = selectLatestActivePerformanceSnapshot(
      currentSnapshot,
      lastActivePerformanceSnapshot,
    )
    logPerformanceSnapshot(snapshot)
    lastActivePerformanceSnapshot = null
    return snapshot
  }

  // Leaving mid-download is a normal thing to do now that the phone's load
  // overlay has a Go back button. The fetch already in flight still lands,
  // by which time the context is closed and the decode throws — so without
  // this the visitor gets a toast about a song they walked away from, on a
  // page that no longer has a mixer on it.
  let disposed = false

  const probe = readDeviceProbe()
  // The session's verdict, not a fresh `classifyDevice(probe)`. Same answer on
  // real hardware, but `?device=mobile` only reaches this one — and the
  // streaming path below is exactly what that override exists to let someone
  // exercise on a machine that is not a phone.
  const deviceClass = sessionDeviceClass()
  /**
   * Mobile only. A desktop holds a decoded song without noticing, starts
   * faster from one `decodeAudioData` than from a demux-and-decode pass, and
   * keeps raw samples available for the features that want them (MIDI note
   * detection, sample-exact waveform zoom). A phone cannot hold two of them at
   * all: 180 MB of decoded PCM is where iOS kills the tab.
   */
  const streamStems = deps.forceStream === true || deviceClass === 'mobile'

  onCleanup(() => {
    disposed = true
    if (performanceLogTimer !== null) clearInterval(performanceLogTimer)
    // A stream holds a demuxer and a WebCodecs decoder. Leaving one open on a
    // room the visitor has left is the same leak the whole streamed path was
    // built to avoid, one layer down.
    for (const track of deps.tracks()) {
      try {
        track.streamVoice?.dispose()
      } catch (_) {
        /* already disposed */
      }
      try {
        track.stream?.dispose()
      } catch (_) {
        /* already disposed */
      }
    }
  })

  // ── Live pitch smoothing ─────────────────────────────────────
  // Raw per-frame detection flickers (single-frame octave/harmonic errors,
  // consonant scrapes) — the same defence the Singing tab's live pipeline
  // uses: a short median plus the shared octave corrector, applied to both
  // the stem reference and the mic before drawing or scoring. Filters reset
  // after a silence gap so a new phrase may start in any octave.
  const SMOOTH_SILENCE_RESET_SEC = 0.25
  interface PitchSmoother {
    median: ReturnType<typeof createRunningMedian>
    octave: ReturnType<typeof createOctaveCorrector>
    lastVoicedAt: number
  }
  const makeSmoother = (): PitchSmoother => ({
    median: createRunningMedian(3),
    octave: createOctaveCorrector({ confirmFrames: 3 }),
    lastVoicedAt: -1,
  })
  let stemSmoother = makeSmoother()
  let micSmoother = makeSmoother()
  const resetSmoothers = (): void => {
    stemSmoother = makeSmoother()
    micSmoother = makeSmoother()
  }

  /** Median + octave-corrected copy of a raw detection; null when unvoiced. */
  const smoothPitch = (
    s: PitchSmoother,
    raw: DetectedPitch,
    timeSec: number,
  ): DetectedPitch | null => {
    if (raw.frequency <= 0) return null
    if (
      s.lastVoicedAt >= 0 &&
      timeSec - s.lastVoicedAt > SMOOTH_SILENCE_RESET_SEC
    ) {
      s.median.reset()
      s.octave.reset()
    }
    s.lastVoicedAt = timeSec
    const midiFloat = s.octave.correct(
      s.median.push(freqToMidiFloat(raw.frequency)),
    )
    const rounded = Math.round(midiFloat)
    const { name, octave } = midiToNote(rounded)
    return {
      frequency: midiToFreq(midiFloat),
      clarity: raw.clarity,
      noteName: name,
      octave,
      cents: Math.round((midiFloat - rounded) * 100),
    }
  }

  // ── The system taking the sound ──────────────────────────────
  //
  // iOS moves the clock to 'interrupted' for a call, Siri, or another app
  // taking the sound. The song pauses with it, so the transport says what is
  // true, and nothing here resumes the clock: the singer's next press of play
  // does, the session first (handlePlay). A call that ends with the word to
  // resume brings the song back through the lock screen's carrier
  // (docs/plans/mobile-native/ios-audio-handoff.md).
  //
  // One interruption is not another app. WebKit parks Web Audio on every
  // trip to the background (its background restriction), as the page hides.
  // A room that keeps the song playing back there resumes the clock at once:
  // that is the song the singer asked to keep, and no other app has the
  // sound. The page hides within moments of it, in either order.
  let watchedClock: AudioContext | null = null
  let hiddenAt = Number.NEGATIVE_INFINITY
  let leaveWait: ReturnType<typeof setTimeout> | undefined
  const pageIsHidden = (): boolean =>
    typeof document !== 'undefined' && document.visibilityState === 'hidden'
  const clockInterrupted = (): boolean =>
    audioCtx !== null && String(audioCtx.state) === 'interrupted'
  const stopLeaveWait = (): void => {
    clearTimeout(leaveWait)
    leaveWait = undefined
  }
  const pauseForInterruption = (): void => {
    stopLeaveWait()
    // Paused before it is marked: a report that found the song still playing
    // would play the lock screen's carrier into the interruption.
    asPlaybackCause('interruption', handlePause)
    setInterrupted(true)
  }
  const playOnBehindTheApp = (): void => {
    stopLeaveWait()
    reportPlayback('background-resume', {
      hiddenForMs: Math.max(0, Math.round(Date.now() - hiddenAt)),
    })
    ensureAudioCtx()
  }
  const onClockState = (): void => {
    const ctx = audioCtx
    if (ctx === null) return
    const state = String(ctx.state)
    reportPlayback('statechange', {
      state,
      playing: playing(),
      hidden: pageIsHidden(),
      clock: Math.round(ctx.currentTime * 1000) / 1000,
    })
    if (state !== 'interrupted') {
      stopLeaveWait()
      if (state === 'running' && playing()) setClockStarts((n) => n + 1)
      return
    }
    if (!playing()) return
    if (deps.keepsPlayingHidden?.() === true) {
      if (!pageIsHidden()) {
        // The page may be about to hide: the trip to the background, then.
        leaveWait ??= setTimeout(() => {
          leaveWait = undefined
          if (clockInterrupted() && playing()) pauseForInterruption()
        }, LEAVE_WAIT_MS)
        return
      }
      if (Date.now() - hiddenAt <= ENTERING_BACKGROUND_MS) {
        playOnBehindTheApp()
        return
      }
    }
    pauseForInterruption()
  }
  const onPageVisibility = (): void => {
    if (!pageIsHidden()) return
    hiddenAt = Date.now()
    if (leaveWait === undefined) return
    // The interruption came first and the page is hiding now.
    stopLeaveWait()
    if (clockInterrupted() && playing()) playOnBehindTheApp()
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onPageVisibility)
    onCleanup(() => {
      document.removeEventListener('visibilitychange', onPageVisibility)
      stopLeaveWait()
    })
  }
  const unwatchClock = (): void => {
    if (typeof watchedClock?.removeEventListener === 'function') {
      watchedClock.removeEventListener('statechange', onClockState)
    }
    watchedClock = null
  }
  const watchClock = (ctx: AudioContext): void => {
    if (watchedClock === ctx) return
    unwatchClock()
    if (typeof ctx.addEventListener !== 'function') return
    ctx.addEventListener('statechange', onClockState)
    watchedClock = ctx
  }
  onCleanup(unwatchClock)

  // ── Audio Context ────────────────────────────────────────────
  const ensureAudioCtx = () => {
    // Closed under the song: the iOS app builds a new output that way, when
    // no restart brings the old one back (output-keeper.ts).
    if (audioCtx?.state === 'closed') detachGraph()
    if (!audioCtx) {
      audioCtx = deps.audioLease?.ensure() ?? new AudioContext()
      watchClock(audioCtx)
      mainGain = audioCtx.createGain()
      mainGain.gain.value = musicLevel()
      // The master ends in a soft clipper, not the raw destination: the music
      // level goes well past unity now, and a two-stem mix at 2.0 would break
      // up without it. Identity below 0.8, so an untouched slider is bit-exact.
      const softClip = audioCtx.createWaveShaper()
      softClip.curve = buildSoftClipCurve()
      softClip.oversample = 'none'
      mainGain.connect(softClip)
      softClip.connect(audioCtx.destination)
      softClipNode = softClip
      keyControl.attach(audioCtx, mainGain)
      vocalAnalyser = createPitchTap(audioCtx)
      songAnalyser = createPitchTap(audioCtx)
      pitchDetector = new PitchDetector({
        sampleRate: audioCtx.sampleRate,
        ...PITCH_DETECTOR_DEFAULTS,
      })
    }
    if (audioCtx.state !== 'running') {
      if (deps.audioLease !== undefined) {
        // The broker's own resume: it also clears a suspension the app's
        // trip to the background left behind (packages/audio-io).
        void deps.audioLease.unlock().catch(() => false)
      } else {
        void audioCtx.resume().catch(() => {
          // Outside a user gesture (iOS) — audio-unlock retries on the next tap.
        })
      }
    }
    return audioCtx
  }

  const detachGraph = (): void => {
    // The key graph goes too: attach() skips a context it already holds, so a
    // lent context handed back again would keep it wired to the old master.
    keyControl.dispose()
    for (const node of [mainGain, softClipNode, vocalAnalyser, songAnalyser]) {
      try {
        node?.disconnect()
      } catch (_) {
        /* already off the context */
      }
    }
    mainGain = null
    softClipNode = null
    vocalAnalyser = null
    songAnalyser = null
    pitchDetector = null
    audioCtx = null
    unwatchClock()
  }

  // iOS: first tap anywhere primes the playback audio session (the ring/silent
  // switch mutes plain WebAudio) and re-resumes a context iOS suspended while
  // the tab was hidden. See src/lib/audio-unlock.ts.
  onCleanup(installAudioUnlock(() => audioCtx))

  // ── Load Stems ───────────────────────────────────────────────
  //
  // The download is the whole wait on a slow link — a demo song's stems come
  // from R2, and on a television that is minutes. Progress is therefore
  // measured in *bytes*, streamed as they arrive, not in stems finished: the
  // old count-based version could only ever read 0 / 50 / 100 for a two-stem
  // song, so the entire download looked like a hang at 0%.
  //
  // The bar is the download only. `decodeAudioData` cannot report progress, so
  // it gets its own phase and label instead of a share of the percentage —
  // better an honest "Decoding audio" than a bar that stalls near the end.
  const loadStems = async () => {
    setLoading(true)
    setLoadErrorLocal(() => '')
    setLoadErrorRetryable(true)
    setLoadRefusal(null)
    setLoadProgressLocal(0)
    setLoadPhaseLocal('connecting')
    setLoadedBytesLocal(0)
    setTotalBytesLocal(null)

    const ctx = ensureAudioCtx()
    const extraTracks = deps.extras().filter((t) => t.url !== '')
    const urls = [
      deps.stems.vocal,
      deps.stems.instrumental,
      ...extraTracks.map((t) => t.url),
    ].filter(Boolean) as string[]
    let loadedCount = 0

    // Parallel downloads share one bar, so each keeps its own byte tally and
    // the aggregate is recomputed on every chunk. Every url is seeded up front
    // — including the extras, which are fetched in a later batch — so the bar
    // is weighted across the whole load from the first chunk and can never
    // jump backwards when a new stem joins.
    const byUrl = new Map<string, DownloadProgress>(
      urls.map((u) => [u, { received: 0, total: null, fraction: null }]),
    )
    let inFlight = 0
    const publish = (): void => {
      const agg = aggregateProgress([...byUrl.values()])
      setLoadProgressLocal(Math.round(agg.fraction * 100))
      setLoadedBytesLocal(agg.received)
      setTotalBytesLocal(agg.total)
      // Nothing left on the wire and bytes already in hand: the only wait left
      // is decodeAudioData, which is one opaque call per stem.
      setLoadPhaseLocal(
        inFlight === 0 && agg.received > 0
          ? 'decoding'
          : agg.received > 0
            ? 'downloading'
            : 'connecting',
      )
    }

    // Every stem's arithmetic, in order, for a device whose console cannot be
    // read live. iOS kills the content process for memory during
    // `decodeAudioData` — not a JavaScript error, nothing to catch, the tab
    // simply restarts — so the only evidence of how far a load got, and of
    // how much was resident when it died, is what was already written down.
    // The line before a decode is therefore the one that matters: if it is
    // the last line of a page load, the decode it announced is what killed
    // the tab, and the megabytes are on it.
    let residentBytes = 0
    /** What one streamed stem cost, for the budget the extras are fitted to. */
    let streamedStemCost = 0
    /** Why a stem was refused rather than decoded whole, when one was. */
    let refused: (() => string) | null = null
    let refusedWhy: StreamRefusal | null = null
    // Which way each stem is held, for the Developer screen's Karaoke audio
    // section and the audio record (stem-load-path.ts). A native test build's
    // hosted room only: the web and the store build fold all of it away.
    const pathLog: SongPathLog | null =
      IS_NATIVE_BUILD &&
      import.meta.env.VITE_PORTABLE_CONSOLE === 'true' &&
      deps.forceStream === true
        ? createSongPathLog({ streams: canStreamStems() })
        : null
    /** What a whole decode of a stem holds, from its container alone. */
    const shapeOf = async (
      bytes: ArrayBuffer,
    ): Promise<{
      wholeDecodeBytes: number | null
      codec: string | null
      sampleRate: number | null
      channelCount: number | null
    }> => {
      const shape = await readStemShape(new Blob([bytes]))
      if (shape === null) {
        return {
          wholeDecodeBytes: null,
          codec: null,
          sampleRate: null,
          channelCount: null,
        }
      }
      return {
        wholeDecodeBytes: decodedStemBytes(
          shape.durationSeconds,
          ctx.sampleRate,
          shape.channelCount,
        ),
        codec: shape.codec,
        sampleRate: shape.sampleRate,
        channelCount: shape.channelCount,
      }
    }
    const trace = (line: string): void => {
      if (!IS_DIAGNOSTIC_BUILD) return
      console.info(`[stem-mixer] ${line}`)
    }
    // The verdict this whole path hangs on, said once and up front. Without it
    // a log that goes straight to "decoding" is ambiguous between "this device
    // is not a phone" and "streaming was tried and could not be done", which
    // are opposite problems.
    trace(`device=${deviceClass} streaming=${String(streamStems)}`)

    /** Last path segment, which is what tells two stems of one song apart. */
    const stemName = (url: string): string =>
      url.split('?')[0].split('/').filter(Boolean).slice(-1)[0] ?? url
    const noteDecoded = (name: string, buf: AudioBuffer): void => {
      const bytes = decodedStemBytes(
        buf.duration,
        buf.sampleRate,
        buf.numberOfChannels,
      )
      residentBytes += bytes
      trace(
        `${name} decoded ${buf.duration.toFixed(1)}s @ ${buf.sampleRate}Hz x${buf.numberOfChannels} = ` +
          `${mb(bytes)}MB · ${mb(residentBytes)}MB resident`,
      )
    }
    const noteStreamed = (name: string, stem: StreamedStem): void => {
      // The window is what playback holds; the envelope is what the waveform
      // holds. Neither grows with the song the way a decode does, and the
      // arithmetic is written out here because the line it replaces — the one
      // reading "180MB resident" — is what killed the tab.
      const windowBytes = streamedStemBytes(stem.sampleRate, stem.channelCount)
      residentBytes += stem.displayBytes + windowBytes
      streamedStemCost = Math.max(
        streamedStemCost,
        stem.displayBytes + windowBytes,
      )
      trace(
        `${name} streaming ${stem.durationSeconds.toFixed(1)}s @ ${stem.sampleRate}Hz x${stem.channelCount} = ` +
          `${mb(stem.displayBytes)}MB envelope + ${mb(windowBytes)}MB window · ` +
          `${mb(residentBytes)}MB resident`,
      )
    }

    const loadOne = async (url: string): Promise<LoadedStem> => {
      const name = stemName(url)
      /** Refused by the guard and decoded anyway, by the crash test. */
      let pastGuard = false
      // A stem the visitor has already downloaded once. R2 serves these
      // with no Cache-Control at all, so the browser re-fetched all six
      // megabytes on every open — the whole wait, paid again, for a song
      // that had not changed. A hit still reports its bytes so the bar
      // reads as finished rather than as never having started.
      let bytes = await readCachedSongAudio(url)
      if (bytes !== null) {
        byUrl.set(url, {
          received: bytes.byteLength,
          total: bytes.byteLength,
          fraction: 1,
        })
        publish()
        trace(`${name} opening ${mb(bytes.byteLength)}MB from cache`)
      } else {
        trace(`${name} downloading`)
        inFlight++
        try {
          bytes = await fetchArrayBufferWithProgress(url, {
            onProgress: (p) => {
              byUrl.set(url, p)
              publish()
            },
          })
        } finally {
          inFlight--
        }
        publish()
        // Kept before the decode, because decodeAudioData detaches the
        // buffer it is given. The copy is taken synchronously inside the
        // call, so this does not have to be awaited here.
        // Opaque on purpose: nothing reads the type back — the bytes go
        // straight to a decoder that sniffs the container itself — and the
        // stems are variously m4a and mp3 depending on the song.
        void writeCachedSongAudio(url, bytes, 'application/octet-stream')
        trace(`${name} opening ${mb(bytes.byteLength)}MB just downloaded`)
      }

      if (streamStems) {
        // A Blob rather than the ArrayBuffer: the demuxer reads it in slices,
        // and this keeps the compressed bytes out of the path that detaches
        // them, so the fallback below still has something to decode.
        trace(`${name} opening the container`)
        const streamed = await loadStreamedStem({
          context: ctx,
          blob: new Blob([bytes]),
        })
        if (streamed !== null) {
          loadedCount++
          noteStreamed(name, streamed)
          if (IS_NATIVE_BUILD && pathLog !== null) {
            const shape = await shapeOf(bytes)
            pathLog.decided({
              name,
              path: 'stream',
              bytes: bytes.byteLength,
              wholeDecodeBytes: decodedStemBytes(
                streamed.durationSeconds,
                ctx.sampleRate,
                streamed.channelCount,
              ),
              codec: shape.codec,
              sampleRate: streamed.sampleRate,
              channelCount: streamed.channelCount,
            })
            pathLog.held(
              name,
              streamed.displayBytes +
                streamedStemBytes(streamed.sampleRate, streamed.channelCount),
            )
          }
          return {
            buffer: streamed.displayBuffer,
            stream: streamed.stream,
            durationSeconds: streamed.durationSeconds,
            residentBytes:
              streamed.displayBytes +
              streamedStemBytes(streamed.sampleRate, streamed.channelCount),
          }
        }
        // No AudioDecoder at all, in a room that asked for the stream. A song
        // decoded whole is what kills the phone (plan S8 §7 rule 2), so only a
        // stem up to the guard is (stem-memory.ts), and a song with a bigger
        // one is refused with the reason.
        if (
          deps.forceStream === true &&
          !canStreamStems() &&
          bytes.byteLength > HOSTED_WHOLE_DECODE_MAX_BYTES
        ) {
          if (IS_NATIVE_BUILD && decodePastGuard()) {
            // The Developer screen's crash test: decode it whole anyway, to
            // learn whether this phone survives what the guard refuses.
            pastGuard = true
          } else {
            trace(
              `${name} cannot be streamed here, and ${mb(bytes.byteLength)}MB is too much to decode whole`,
            )
            if (IS_NATIVE_BUILD && pathLog !== null) {
              pathLog.decided({
                name,
                path: 'refused',
                bytes: bytes.byteLength,
                ...(await shapeOf(bytes)),
              })
            }
            // The Developer switch said "no streaming" on a phone that has
            // a decoder: say that, not "update the phone" (it is up to date).
            const why: StreamRefusal =
              IS_NATIVE_BUILD && noStreamForced()
                ? 'switched-off'
                : 'no-decoder'
            refused = () => needsStreamingMessage(why)
            refusedWhy = why
            throw new Error(refused())
          }
        }
        // A codec this platform will not decode, or a container mediabunny
        // cannot walk. Better a whole decode than no song.
        trace(`${name} cannot be streamed; decoding all of it`)
      }

      trace(`${name} decoding ${mb(bytes.byteLength)}MB`)
      if (IS_NATIVE_BUILD && pathLog !== null) {
        // Written down before the decode: if it kills the app, this is the
        // line that says what it was holding (stem-load-path.ts).
        pathLog.decided({
          name,
          path: 'whole',
          bytes: bytes.byteLength,
          ...(await shapeOf(bytes)),
          pastGuard,
        })
      }
      const buf = await ctx.decodeAudioData(bytes)
      // Counted after the decode, not after the download. The guard below
      // treats `loadedCount === 0` as "nothing usable arrived", and a stem that
      // downloads but will not decode — a truncated blob from a stale session
      // is the case that message was written for — has produced no audio at
      // all. Counting it at download time silenced that warning and left a
      // mixer with no sound and no explanation.
      loadedCount++
      noteDecoded(name, buf)
      if (IS_NATIVE_BUILD && pathLog !== null) {
        pathLog.held(
          name,
          decodedStemBytes(buf.duration, buf.sampleRate, buf.numberOfChannels),
        )
      }
      return {
        buffer: buf,
        durationSeconds: buf.duration,
        residentBytes: decodedStemBytes(
          buf.duration,
          buf.sampleRate,
          buf.numberOfChannels,
        ),
      }
    }

    // A phone locking its screen is how this download dies: the OS freezes
    // the page, the fetch is torn down, and the visitor comes back to
    // "Stems could not be loaded". The lock is best effort — refused on
    // a hidden page or a low battery, and absent on older WebKit — so it
    // narrows the window rather than closing it. Held for the download and
    // released with it, and the count in platform.keepAwake is what stops
    // this release from dropping a Drive backup's lock at the same time.
    void platform.keepAwake.enable()
    try {
      // One at a time on a phone. The extras path has said so since the first
      // memory fix, and the named pair went on ignoring it — which is how two
      // demuxers, two decoders and two compressed downloads came to be open
      // at the same moment on the device with the least room for any of it.
      const openVocal = (): Promise<LoadedStem> =>
        deps.stems.vocal !== undefined
          ? loadOne(deps.stems.vocal)
          : Promise.reject('no vocal')
      const openInstrumental = (): Promise<LoadedStem> =>
        deps.stems.instrumental !== undefined
          ? loadOne(deps.stems.instrumental)
          : Promise.reject('no inst')
      const results =
        stemLoadConcurrency(deviceClass) === 1
          ? [
              await settleOne(openVocal),
              disposed
                ? ({ status: 'rejected', reason: 'disposed' } as const)
                : await settleOne(openInstrumental),
            ]
          : await Promise.allSettled([openVocal(), openInstrumental()])

      const [vocalResult, instResult] = results

      if (vocalResult.status === 'fulfilled') {
        const loaded = vocalResult.value
        deps.setVocal((prev) => ({
          ...prev,
          buffer: loaded.buffer,
          stream: loaded.stream ?? null,
        }))
        if (loaded.durationSeconds > duration()) {
          setDuration(loaded.durationSeconds)
        }
      } else if (deps.stems.vocal !== undefined) {
        console.warn('Failed to load vocal stem:', vocalResult.reason)
      }

      if (instResult.status === 'fulfilled') {
        const loaded = instResult.value
        deps.setInstrumental((prev) => ({
          ...prev,
          buffer: loaded.buffer,
          stream: loaded.stream ?? null,
        }))
        if (loaded.durationSeconds > duration()) {
          setDuration(loaded.durationSeconds)
        }
      } else if (deps.stems.instrumental !== undefined) {
        console.warn('Failed to load instrumental stem:', instResult.reason)
      }

      // Extra tracks (instrument parts) — same load path, keyed by label.
      //
      // This is where a phone died. `decodeAudioData` returns uncompressed
      // Float32 audio, so a 3.5-minute stereo stem is ~74 MB resident, and
      // the play-along part presets select vocal plus EVERY isolated band
      // stem — six of them for a full-band song, ~440 MB, held at once
      // because they all have to play together. Loading them in parallel
      // doubled the peak again: each in-flight stem holds its compressed
      // download AND its decoded buffer at the same moment. iOS kills the
      // content process for that, which no catch block can see; WebKit
      // reloads, and after a few rounds shows its own "a problem repeatedly
      // occurred" page. It dies during the decode, which is exactly when
      // this mixer is showing "Decoding audio".
      if (extraTracks.length > 0) {
        const klass = deviceClass
        const budgetBytes = decodedBudgetBytes({
          deviceClass: klass,
          deviceMemoryGb: probe.deviceMemoryGb,
        })
        // Measured, not guessed: the named stems have loaded by now, so their
        // real duration and the context's real sample rate are known, and
        // every stem of one song is the same length. What a stem costs
        // depends on how it is being held — a streamed one is its envelope
        // plus its window, and does not grow with the song.
        const perStemBytes =
          streamStems && streamedStemCost > 0
            ? streamedStemCost
            : decodedStemBytes(
                duration(),
                ctx.sampleRate,
                deps.vocal().buffer?.numberOfChannels ??
                  deps.instrumental().buffer?.numberOfChannels ??
                  2,
              )
        const fit = fitStems({
          loaded: loadedCount,
          pending: extraTracks.length,
          perStemBytes,
          budgetBytes,
        })
        // Findable in Safari's Web Inspector when this is attached to a
        // phone, which is the only place the failure happens — so it has to
        // survive into the dev site's production build, and stop there.
        if (IS_DIAGNOSTIC_BUILD) {
          console.info(
            `[stem-mixer] ${klass} budget ${mb(budgetBytes)}MB · ${mb(perStemBytes)}MB per stem · ` +
              `${loadedCount} loaded + ${extraTracks.length} pending = ${mb(fit.projectedBytes)}MB projected · ` +
              `loading ${fit.allowed}, skipping ${fit.skipped}`,
          )
        }

        if (fit.skipped > 0) {
          const msg =
            `This device cannot hold all ${loadedCount + extraTracks.length} stems of this song in memory ` +
            `(about ${mb(fit.projectedBytes)}MB), so ${fit.skipped} were left out. ` +
            `Pick fewer stems for a full mix.`
          deps.showNotification(msg, 'warning')
        }

        // Serial on anything but a desktop. Concurrency here is a memory
        // decision, not a speed one -- it multiplies the peak by the number
        // of stems in flight -- and the wall-clock it costs is the price of
        // the tab surviving.
        const limit = stemLoadConcurrency(klass)
        const wanted = extraTracks.slice(0, fit.allowed)
        const settled: Array<PromiseSettledResult<LoadedStem>> = []
        for (let start = 0; start < wanted.length; start += limit) {
          const batchTracks = wanted.slice(start, start + limit)
          settled.push(
            ...(await Promise.allSettled(
              batchTracks.map((t) => loadOne(t.url)),
            )),
          )
          if (disposed) break
        }
        settled.forEach((res, i) => {
          const label = wanted[i].label
          if (res.status === 'fulfilled') {
            const loaded = res.value
            deps.setExtras((list) =>
              list.map((t) =>
                t.label === label
                  ? {
                      ...t,
                      buffer: loaded.buffer,
                      stream: loaded.stream ?? null,
                    }
                  : t,
              ),
            )
            if (loaded.durationSeconds > duration()) {
              setDuration(loaded.durationSeconds)
            }
          } else {
            console.warn(`Failed to load ${label} stem:`, res.reason)
          }
        })
      }

      // Deliberately not `total > 0 &&`: a session opened with no stem urls
      // at all — evicted blobs, or a run that errored before separating —
      // has produced no audio either, and counting the request instead of
      // the result left that room silent behind a working transport, with
      // no error and no retry.
      if (refused !== null && !disposed) {
        // Terminal: loading it again cannot stream either.
        setLoadErrorRetryable(false)
        setLoadRefusal(refusedWhy)
        setLoadErrorLocal(refused)
        deps.showNotification(loadError(), 'warning')
      } else if (loadedCount === 0 && !disposed) {
        setLoadErrorLocal(() => KARAOKE_STAGE.stemsLost)
        deps.showNotification(loadError(), 'warning')
      }

      // MIDI processing
      const needsMidi =
        deps.practiceMode === 'midi' || deps.requestedStems?.midi === true
      // A streamed vocal's `buffer` is a peak envelope, not audio — running a
      // pitch detector over it would produce confident nonsense. MIDI needs
      // real samples, so on that path it stays unavailable rather than wrong.
      if (needsMidi && deps.vocal().stream != null) {
        // Say so: the vocal loaded, so the "could not be loaded" error never
        // fired, and the singer got an empty, silent mixer with no reason.
        const msg =
          'This device streams the song to stay within memory, and the MIDI practice track needs the vocal decoded. Open this song on a computer to practice with MIDI.'
        // Terminal: a Retry would stream both stems again and land here.
        setLoadErrorRetryable(false)
        setLoadErrorLocal(() => msg)
        deps.showNotification(msg, 'warning')
      } else if (needsMidi && deps.vocal().buffer) {
        setMidiGeneratingLocal(true)
        setMidiPhaseLocal('detecting')
        setMidiProgressLocal(0)
        try {
          const vocalBuf = deps.vocal().buffer!
          const sampleRate = vocalBuf.sampleRate
          const monoData = vocalBuf.getChannelData(0)
          const notes = await detectNotes(monoData, sampleRate, (pct) =>
            setMidiProgressLocal(pct),
          )
          deps.setMidiNotes(notes)
          if (notes.length > 0) {
            // Reset progress for synthesis phase so user sees activity
            setMidiPhaseLocal('synthesizing')
            setMidiProgressLocal(0)
            const midiBuf = await synthesizeMidiBuffer(
              notes,
              DEFAULT_BPM,
              sampleRate,
              vocalBuf.duration,
              (pct) => {
                setMidiProgressLocal(pct)
                if (pct >= 100) setMidiPhaseLocal('rendering')
              },
            )
            deps.setMidi((prev) => ({ ...prev, buffer: midiBuf }))
          }
        } catch (e) {
          console.error('MIDI generation failed:', e)
        } finally {
          setMidiGeneratingLocal(false)
        }
      }
    } catch (e) {
      if (!disposed) {
        const told = e instanceof Error ? e.message : null
        setLoadErrorLocal(() => told ?? KARAOKE_STAGE.loadFailed)
        const said =
          told === null
            ? KARAOKE_STAGE.loadFailed
            : KARAOKE_STAGE.loadFailedWhy({ reason: told })
        deps.showNotification(said, 'error')
      }
    } finally {
      setLoading(false)
      void platform.keepAwake.disable()
      if (IS_NATIVE_BUILD && pathLog !== null) pathLog.finished()
    }
  }

  /**
   * Add ONE more stem to a running mix — the in-place path behind the
   * "Add stem" pills. Unlike loadStems this is incremental: no loading
   * overlay, nothing refetched, and if playback is running the new
   * track joins IN SYNC via a seek to the current position (which
   * rebuilds every source with the house fade dips, so no pop).
   */
  const addExtraStem = async (input: {
    label: string
    color: string
    url: string
  }): Promise<boolean> => {
    try {
      const ctx = ensureAudioCtx()
      // Through the packaged-media rule (K2): a stem inside the native app
      // answers status 0 on iOS, with its bytes.
      const bytes = await fetchAssetBytes(input.url)

      // The same fork as a stem loaded with the song: adding one by hand on a
      // phone must not be the ninety megabytes the load path now avoids.
      const streamed = streamStems
        ? await loadStreamedStem({ context: ctx, blob: new Blob([bytes]) })
        : null
      const buf = streamed?.displayBuffer ?? (await ctx.decodeAudioData(bytes))
      const addedDuration = streamed?.durationSeconds ?? buf.duration

      deps.setExtras((list) => [
        ...list,
        {
          label: input.label,
          url: input.url,
          color: input.color,
          buffer: buf,
          stream: streamed?.stream ?? null,
          gainNode: null,
          analyserNode: null,
          sourceNode: null,
          muted: false,
          soloed: false,
          volume: 0.8,
        },
      ])
      if (addedDuration > duration()) setDuration(addedDuration)
      if (playing()) {
        seekTo(elapsed())
      } else {
        // The source graph is rebuilt by Play, but stopped canvases have no
        // RAF loop. Redraw now so the new lane and monitor count do not stay
        // stuck on the pre-add mix until playback begins.
        requestAnimationFrame(() => {
          deps.canvas.syncCanvasSizes()
          deps.canvas.drawWaveformOverview()
          deps.canvas.drawLiveWaveform()
        })
      }
      return true
    } catch (err) {
      console.warn('[StemMixer] add stem failed:', err)
      return false
    }
  }

  // ── Create Source Nodes ──────────────────────────────────────
  const createSources = (offset: number) => {
    const ctx = audioCtx!
    const now = ctx.currentTime

    if (mainGain) {
      try {
        mainGain.gain.cancelScheduledValues(now)
        mainGain.gain.setValueAtTime(mainGain.gain.value, now)
        mainGain.gain.linearRampToValueAtTime(musicLevel(), now + 0.01)
      } catch (_) {
        mainGain.gain.value = musicLevel()
      }
    }

    for (const track of deps.tracks()) {
      if (!track.buffer) continue

      const isAudible = stemTrackIsAudible(track, deps.anySoloed())

      // The vocal is what a singer is scored against, and turning the artist
      // off or down is how karaoke is sung. So it is tapped twice below:
      // before its gain, for the score, and after it, for what one hears.
      const isVocal = track.label === 'Vocal'

      const gain = ctx.createGain()
      const targetGain = isAudible ? sliderToGain(track.volume) : 0
      gain.gain.setValueAtTime(0, now)
      gain.gain.linearRampToValueAtTime(targetGain, now + 0.03)

      const analyser = ctx.createAnalyser()
      analyser.fftSize = FFT_SIZE
      analyser.smoothingTimeConstant = 0.8

      gain.connect(analyser)
      analyser.connect(keyControl.busFor(track.label) ?? mainGain!)

      // A streamed stem has no whole buffer to hand a source node. Its voice
      // schedules windows against this same `ctx.currentTime`, which is what
      // keeps it locked to the stems beside it — the reason two <audio>
      // elements were never an option here.
      const stream = track.stream ?? null
      let src: AudioBufferSourceNode | null = null
      let voice: StreamingStemVoice | null = null

      if (stream !== null) {
        // The lane starts empty and fills in as the song plays. Building it up
        // front meant decoding the whole song for a picture, and that is what
        // killed the phone — twice, in two different browsers.
        const lane = track.buffer
        voice = createStreamingStemVoice({
          context: ctx,
          destination: gain,
          open: (fromSeconds) => stream.chunks(fromSeconds),
          atContextTime: now,
          sourceOffsetSeconds: offset,
          playbackRate: playbackSpeed,
          onWindow:
            lane === null
              ? undefined
              : (atSeconds, samples, sampleRate) => {
                  fillPeakEnvelopeWindow(
                    lane.getChannelData(0),
                    lane.sampleRate,
                    atSeconds,
                    samples,
                    sampleRate,
                  )
                  markEnvelopeWritten(lane)
                },
          onRetry: (error, attempt) => {
            reportPlayback('stream-retry', {
              stem: track.label,
              attempt,
              error: describeAudioError(error),
            })
          },
          onSkip: (behindSeconds) => {
            reportPlayback('stream-skip', {
              stem: track.label,
              behind: Math.round(behindSeconds * 1000) / 1000,
            })
          },
          onError: (error) => {
            reportPlayback(
              'stream-failed',
              { stem: track.label, error: describeAudioError(error) },
              true,
            )
            // After this call returns: `voice` is not assigned yet if the
            // stream failed before its first await.
            queueMicrotask(() => {
              if (voice !== null) stopForLostSound(voice)
            })
          },
        })
        if (isVocal && vocalAnalyser && songAnalyser) {
          voice.envelope.connect(songAnalyser)
          gain.connect(vocalAnalyser)
        }
      } else {
        src = ctx.createBufferSource()
        src.buffer = track.buffer
        src.connect(gain)

        if (isVocal && vocalAnalyser && songAnalyser) {
          src.connect(songAnalyser)
          gain.connect(vocalAnalyser)
        }

        src.start(now, offset)
        src.playbackRate.value = playbackSpeed
        src.onended = () => {
          try {
            src?.disconnect()
            gain.disconnect()
            analyser.disconnect()
          } catch (_) {
            /* already disconnected */
          }
        }
      }

      // Store the live nodes on the exact track they belong to. The extras
      // fallback matters: without it their sources are started but never
      // recorded, so stop() can't reach them and every play layers a new
      // copy over the still-running old ones.
      const live = {
        sourceNode: src,
        streamVoice: voice,
        gainNode: gain,
        analyserNode: analyser,
      }
      if (track.label === 'Vocal') {
        deps.setVocal((prev) => ({ ...prev, ...live }))
      } else if (track.label === 'Instrumental') {
        deps.setInstrumental((prev) => ({ ...prev, ...live }))
      } else if (track.label === 'MIDI') {
        deps.setMidi((prev) => ({ ...prev, ...live }))
      } else {
        deps.setExtras((list) =>
          list.map((t) => (t.label === track.label ? { ...t, ...live } : t)),
        )
      }
    }
  }

  /** When the last fade of a playing song ends, by the wall clock. */
  let releaseUntil = 0
  const disconnectSources = (fadeOutMs: number = FADE_OUT_MS) => {
    const ctx = audioCtx

    const nodesToDisconnect = deps.tracks().map((track) => ({
      sourceNode: track.sourceNode,
      streamVoice: track.streamVoice ?? null,
      gainNode: track.gainNode,
      analyserNode: track.analyserNode,
    }))

    if (ctx) {
      const now = ctx.currentTime
      const fadeOutSecs = fadeOutMs / 1000
      const stopTime = now + fadeOutSecs + STEM_STOP_SLACK_SECS
      if (playing()) {
        // The fade is on the stem gains, upstream of the key shifter, which
        // plays on for its own latency after they shut: waiting for the stems
        // alone stops the clock with the shifter's output still at level.
        const shifterTailMs = Math.ceil(keyControl.latencySec() * 1000)
        releaseUntil = Date.now() + releaseMs(fadeOutMs) + shifterTailMs
      }
      for (const nodes of nodesToDisconnect) {
        if (nodes.gainNode) {
          closeStemGain(nodes.gainNode.gain, now, fadeOutSecs)
        }
        if (nodes.sourceNode) {
          try {
            nodes.sourceNode.stop(stopTime)
          } catch (_) {
            /* already stopped */
          }
        }
        // Same stop time as a buffer source: the voice fades with the gain it
        // feeds, and stopping it also releases the decoder it is pulling from.
        nodes.streamVoice?.stop(stopTime)
      }
    }

    deps.setVocal((prev) => ({
      ...prev,
      sourceNode: null,
      streamVoice: null,
      gainNode: null,
      analyserNode: null,
    }))
    deps.setInstrumental((prev) => ({
      ...prev,
      sourceNode: null,
      streamVoice: null,
      gainNode: null,
      analyserNode: null,
    }))
    deps.setMidi((prev) => ({
      ...prev,
      sourceNode: null,
      streamVoice: null,
      gainNode: null,
      analyserNode: null,
    }))
    deps.setExtras((list) =>
      list.map((t) => ({
        ...t,
        sourceNode: null,
        streamVoice: null,
        gainNode: null,
        analyserNode: null,
      })),
    )

    setTimeout(() => {
      for (const nodes of nodesToDisconnect) {
        try {
          nodes.sourceNode?.disconnect()
        } catch (_) {
          /* */
        }
        try {
          nodes.streamVoice?.dispose()
        } catch (_) {
          /* */
        }
        try {
          nodes.gainNode?.disconnect()
        } catch (_) {
          /* */
        }
        try {
          nodes.analyserNode?.disconnect()
        } catch (_) {
          /* */
        }
      }
    }, fadeOutMs + 50)
  }

  /** New sources from the playhead, through the transport's own fades. */
  const restartSourcesAtPlayhead = () => {
    const currentElapsed = elapsed()
    disconnectSources()
    createSources(currentElapsed)
    wallPlayStart = audioCtx!.currentTime
    bufferPlayStart = currentElapsed
  }

  // ── Speed ────────────────────────────────────────────────────
  const setSpeed = (newSpeed: number) => {
    const clamped = Math.max(0.25, Math.min(2.0, newSpeed))
    if (clamped === playbackSpeed) return
    playbackSpeed = clamped
    setSpeedLocal(clamped)

    if (playing()) restartSourcesAtPlayhead()
  }

  // "Leave drums unshifted" picks the key-graph bus a Drums source joins, and
  // a source joins one as it is made. Changed mid-song, the drums move at once
  // the way a speed change does, rather than at the next pause or seek.
  createEffect(
    on(
      () => deps.keepDrums?.() ?? true,
      () => {
        if (!playing()) return
        if (deps.tracks().some((track) => track.label === 'Drums')) {
          restartSourcesAtPlayhead()
        }
      },
      { defer: true },
    ),
  )

  // ── Transport ────────────────────────────────────────────────
  // A clock that says it runs and does not move: stopping it and starting it
  // again makes WebKit start its output for real, which is what leaving the
  // room and coming back did by hand. One that is not running is resumed.
  // An interrupted one is the system's, and is left alone (MISTAKES.md).
  //
  // The resume waits on the suspend, which can be slow on a wedged output,
  // so it runs only if the restart is still wanted: the newest, on the same
  // clock, and the clock not interrupted meanwhile. A pause, a stop (every
  // way a song stops goes through one) or the room going retires it
  // (`restartTurn`); a late resume once ran a clock the song had parked
  // (review, 2 Nov). Settles when the restart is done, which is where the
  // song's watch counts its stop from.
  let restartTurn = 0
  onCleanup(() => {
    restartTurn += 1
  })
  const restartClock = (): Promise<void> => {
    const ctx = audioCtx
    // One closed for a new output has the song stop where it was: the next
    // press of play starts it there on the new one.
    if (ctx === null || ['interrupted', 'closed'].includes(String(ctx.state))) {
      return Promise.resolve()
    }
    const turn = (restartTurn += 1)
    reportPlayback('clock-restart', { state: String(ctx.state) })
    // On an iPhone every clock shares one output: this one alone, stopped and
    // started beside another, joins the same dead one again.
    if (outputKept()) return restartOutput('song')
    if (ctx.state !== 'running') {
      ensureAudioCtx()
      return Promise.resolve()
    }
    const stillWanted = (): boolean =>
      turn === restartTurn &&
      audioCtx === ctx &&
      String(ctx.state) !== 'interrupted'
    return ctx
      .suspend()
      .then(async () => {
        if (stillWanted()) await ctx.resume()
      })
      .catch(() => undefined)
  }

  // ── A song whose clock stopped ─────────────────────────────────
  // A clock that stops stops the transport and the stream with it, and
  // raises nothing (clock-watchdog.ts). In a room that hosts the mixer the
  // three watches on it (the press of play's, the way back's and the
  // song's own) end alike when the clock will not come back: the song
  // paused where it was, its clock parked so the next press of play starts
  // it for real, and `stalled` set for the room to say why, in words that
  // follow the route (sound-stopped.ts). A toast here once told a singer on
  // AirPlay to press play, which sent the sound back to the same place.
  const [stalled, setStalled] = createSignal(false)
  /** `watch`: which of the three gave up, for the pause's line. */
  const stopForStalledClock = (watch: string): void => {
    if (!playing()) return
    asPlaybackCause(watch, handlePause)
    void audioCtx?.suspend().catch(() => undefined)
    setStalled(true)
  }

  // A press of play is checked a moment later in a room that hosts the
  // mixer: a clock iOS left 'running' with no output is restarted once, and
  // a song that still makes no sound stops and says so, rather than showing
  // playing in silence (watchClockMoves).
  let stopStartCheck = (): void => undefined
  onCleanup(() => {
    stopStartCheck()
  })
  const checkTheStart = (): void => {
    stopStartCheck()
    if (deps.followEndWhileHidden !== true || audioCtx === null) return
    stopStartCheck = watchClockMoves(
      {
        clock: () => audioCtx,
        playing,
        report: reportPlayback,
        // A quick answer: the check looks again without waiting on it.
        recover: () => void restartClock(),
        giveUp: () => stopForStalledClock('start-check'),
        starting: outputStarting,
        checkAfterMs: START_CHECK_MS,
        facts: () => ({
          state: audioCtx === null ? 'none' : String(audioCtx.state),
          position: Math.round(elapsed() * 1000) / 1000,
        }),
      },
      audioCtx.currentTime,
    )
  }

  // ── The song's clock, watched while it plays ──────────────────
  // A stall is warned with the clock's state, the route's kind and the
  // stream's state (never a port's name, which can name a person), and
  // asked back once; a new route starts the watch's window over, since
  // AirPlay picked mid-song takes a moment to set up.
  const songPlace = (ctx: BaseAudioContext): number =>
    bufferPlayStart + (ctx.currentTime - wallPlayStart) * playbackSpeed
  const stallFacts = (): Record<string, unknown> => {
    const ctx = audioCtx
    return {
      state: ctx === null ? 'none' : String(ctx.state),
      route: audioRoute() ?? 'unknown',
      ...streamFeed(deps.tracks().flatMap((track) => track.streamVoice ?? [])),
      position: ctx === null ? null : Math.round(songPlace(ctx) * 1000) / 1000,
      clock: ctx === null ? null : Math.round(ctx.currentTime * 1000) / 1000,
    }
  }
  const songShouldSound = (): boolean => {
    const ctx = audioCtx
    const length = duration()
    return playing() && ctx !== null && (length <= 0 || songPlace(ctx) < length)
  }
  if (deps.followEndWhileHidden === true) {
    createEffect(
      on(playing, (isPlaying) => {
        if (!isPlaying) return
        const watch = watchSongClock({
          clock: () => audioCtx,
          watching: songShouldSound,
          report: reportPlayback,
          facts: stallFacts,
          recover: restartClock,
          giveUp: () => stopForStalledClock('watchdog'),
        })
        onCleanup(() => {
          watch.stop()
        })
        createEffect(on(audioRoute, () => watch.fresh(), { defer: true }))
      }),
    )
  }

  const handlePlay = () => {
    // Runs inside the play gesture — the one moment iOS lets us both resume
    // the context and promote the audio session past the silent switch. The
    // session goes first and the clock after it (unlockForPlayback): after
    // another app had the sound, the other way round leaves the clock
    // reporting 'running' with no output. Only a press of play takes the
    // sound back from another app.
    const clockWas = audioCtx === null ? 'none' : String(audioCtx.state)
    unlockForPlayback(ensureAudioCtx)
    void hearOutput()
    setInterrupted(false)
    setStalled(false)
    disconnectSources()
    createSources(pauseOffset)
    wallPlayStart = audioCtx!.currentTime
    bufferPlayStart = pauseOffset
    setPlayingLocal(true)
    pitchHistory = []
    deps.resetMicPitchHistory()
    pitchDetector?.resetHistory()
    resetSmoothers()
    frameScheduler.reset()
    startRafLoop()
    deps.onPlaybackStarted?.()
    reportPlayback('play', {
      by: playbackCause(),
      clockWas,
      position: Math.round(pauseOffset * 1000) / 1000,
    })
    checkTheStart()
  }

  // Where the song is by the audio clock, not by the last frame drawn: a
  // pause pressed in the notification lands between frames, or behind
  // another app up to a second after the last tick (hidden-clock.ts). What
  // the pause reports, and where play picks up, is where the song stopped.
  const catchUpClocks = (): void => {
    if (!audioCtx || !playing()) return
    const now = audioCtx.currentTime
    const elapsedTime = bufferPlayStart + (now - wallPlayStart) * playbackSpeed
    setElapsed(Math.min(elapsedTime, duration()))
    setAudibleElapsed(audibleSongTime(audioCtx, now))
  }

  // ── Who paused, stopped or played it ──────────────────────────
  // The owner's song paused itself on AirPlay a second after Play, and no
  // line said who paused it (3 Nov 2026). Each pause of a playing song, each
  // stop and each play is a line in the audio record and the console, with
  // who asked (playback-cause.ts): karaoke pause by=media-session(pause)
  // position=2.2. A song whose mixer goes while it plays (the room changing
  // the song or closing) says so too, as a stop.
  const sayTransport = (event: 'pause' | 'stop', fallback?: string): void => {
    reportPlayback(event, {
      by: playbackCause(fallback),
      position: Math.round(elapsed() * 1000) / 1000,
    })
  }

  const pauseOver = (fadeOutMs: number) => {
    const wasPlaying = playing()
    stopStartCheck()
    restartTurn += 1
    setInterrupted(false)
    setStalled(false)
    catchUpClocks()
    pauseOffset = elapsed()
    if (wasPlaying) sayTransport('pause')
    disconnectSources(fadeOutMs)
    setPlayingLocal(false)
    cancelAnimationFrame(rafId)
    const { canvas } = deps
    canvas.syncCanvasSizes()
    canvas.drawWaveformOverview()
    canvas.drawPitchCanvas()
    canvas.drawMidiCanvas()
    canvas.drawLiveWaveform()
    deps.onPlaybackPaused?.()
  }
  const handlePause = () => pauseOver(FADE_OUT_MS)
  /** A pause nobody pressed: the music fades out behind what comes up. */
  const handleFadeOut = () => pauseOver(SLOW_FADE_OUT_MS)

  // The shared clock is about to stop: the app leaving with nothing to keep
  // the song playing there, or the page hiding without a hold. A clock that
  // stops in the middle of a note cuts it off (iOS can make the cut a loud
  // buzz) and plays the rest of the fade when it next runs, so a playing
  // song pauses with its own fade first, and the clock waits for it
  // (packages/audio-io, prepareToSuspend). A fade already running, a pause
  // pressed just before or this one asked twice, gets the rest of its time.
  const releaseLeft = (): number => Math.max(0, releaseUntil - Date.now())

  const prepareToSuspend = (): number => {
    if (playing()) {
      reportPlayback('suspend-fade', {
        position: Math.round(elapsed() * 1000) / 1000,
      })
      asPlaybackCause('suspend', handlePause)
    }
    return releaseLeft()
  }

  const handleStop = () => {
    sayTransport('stop')
    stopStartCheck()
    restartTurn += 1
    setInterrupted(false)
    setStalled(false)
    let completedScore: MicScore | null = null
    if (deps.micActive() && deps.comparisonData().length > 0) {
      const s = deps.computeScore()
      if (hasJudgedComparisons(s)) {
        completedScore = s
        deps.onScoreCreated?.(s)
      }
      deps.setScore(s)
      // With no score the card says why there is none.
      deps.setShowScore(true)
    }
    deps.onPlaybackStopped?.(completedScore)
    // The score modal holds the materialized result — drop the raw data so
    // the next run starts clean instead of averaging with this one.
    deps.clearComparisonData()
    resetSmoothers()
    setLoopCount(0)
    pauseOffset = 0
    disconnectSources()
    setPlayingLocal(false)
    setElapsed(0)
    setAudibleElapsed(0)
    jumped()
    setCurrentPitch(null)
    pitchHistory = []
    deps.resetMicPitchHistory()
    deps.setCurrentLineIdx(-1)
    deps.setUserScrolled(false)
    setWindowStart(0)
    cancelAnimationFrame(rafId)
    const { canvas } = deps
    canvas.syncCanvasSizes()
    canvas.drawWaveformOverview()
    canvas.drawPitchCanvas()
    canvas.drawMidiCanvas()
    canvas.drawLiveWaveform()
  }
  // The mixer going with its song playing: the room changed the song
  // ('song-change') or closed, and its sound stops with the sources.
  onCleanup(() => {
    if (playing()) sayTransport('stop', 'leave')
  })

  const handleRestart = () => {
    deps.onPlaybackDiscarded?.()
    deps.resetScore()
    setLoopCount(0)
    pauseOffset = 0
    disconnectSources()
    setPlayingLocal(false)
    setElapsed(0)
    setAudibleElapsed(0)
    jumped()
    setCurrentPitch(null)
    pitchHistory = []
    pitchDetector?.resetHistory()
    deps.setCurrentLineIdx(-1)
    deps.setUserScrolled(false)
    setWindowStart(0)
    cancelAnimationFrame(rafId)
    const { canvas } = deps
    canvas.drawWaveformOverview()
    canvas.drawPitchCanvas()
    canvas.drawMidiCanvas()
    canvas.drawLiveWaveform()
    handlePlay()
  }

  const positionNow = (): number => {
    catchUpClocks()
    return playing() ? elapsed() : pauseOffset
  }

  const seekTo = (time: number) => {
    pauseOffset = Math.min(time, duration())
    setElapsed(pauseOffset)
    setAudibleElapsed(pauseOffset)
    jumped()

    // Track whether this seek lands outside the active loop region
    const span = activeLoop()
    if (span !== null && (pauseOffset < span.start || pauseOffset > span.end)) {
      seekedOutsideLoop = true
    }

    if (playing()) {
      disconnectSources()
      createSources(pauseOffset)
      wallPlayStart = audioCtx!.currentTime
      bufferPlayStart = pauseOffset
      pitchHistory = []
      pitchDetector?.resetHistory()
      resetSmoothers()
      // Close the compare engine's active note — the time jump would
      // otherwise fuse two distant stretches into one fake segment.
      deps.pushComparison(pauseOffset, 0, 0)
    }
    requestAnimationFrame(() => {
      const { canvas } = deps
      canvas.syncCanvasSizes()
      canvas.drawWaveformOverview()
      canvas.drawLiveWaveform()
      canvas.drawPitchCanvas()
      canvas.drawMidiCanvas()
      deps.updateCurrentLine()
    })
  }
  // ── Scroll State ─────────────────────────────────────────────
  let activeAnchor = deps.PITCH_WINDOW_FILL_RATIO
  let isRecentering = false

  // AudioContext.currentTime describes the rendering timeline, which can
  // lead what the listener actually hears by the device output latency.
  // Drive lyrics from the output timestamp when the browser exposes it.
  const audibleSongTime = (ctx: AudioContext, now: number): number => {
    let audibleContextTime = now
    try {
      const output = ctx.getOutputTimestamp()
      const outputContextTime = output.contextTime
      if (
        outputContextTime !== undefined &&
        Number.isFinite(outputContextTime) &&
        outputContextTime > 0
      ) {
        audibleContextTime = outputContextTime
      } else {
        audibleContextTime = now - Math.max(0, ctx.outputLatency ?? 0)
      }
    } catch {
      audibleContextTime = now - Math.max(0, ctx.outputLatency ?? 0)
    }
    // The key shifter delays everything it touches by its latency.
    const audibleTime = songTimeHeard(
      bufferPlayStart,
      audibleContextTime,
      wallPlayStart,
      playbackSpeed,
      keyControl.latencySec(),
    )
    return Math.min(audibleTime, duration())
  }

  // ── What is read of a moment: the song's pitch and the singer's ──
  /** The song's pitch (median + octave-corrected), 0 where it has none. */
  const readSong = (elapsedTime: number): number => {
    // A singer is scored against the song itself, however far they turned the
    // artist down, and a playlist shows it as well. Otherwise the pitch on the
    // screen is that of what one hears.
    const itself = deps.micActive() || deps.karaokeReferenceVocal?.() === true
    const tap = itself ? songAnalyser : vocalAnalyser
    if (!tap || !pitchDetector || !deps.vocal().buffer) return 0
    tap.getFloatTimeDomainData(vocalTimeData)
    const raw = pitchDetector.detect(vocalTimeData)
    const smoothed = smoothPitch(stemSmoother, raw, elapsedTime)
    // Tapped before the shifter: the reference is what is heard.
    const pitch =
      smoothed && shiftDetectedPitch(smoothed, keyControl.shiftSemitones())
    setCurrentPitch(pitch)
    if (!pitch) return 0
    const midi = freqToMidi(pitch.frequency)
    if (midi < MIDI_NOTE_RANGE.min || midi > MIDI_NOTE_RANGE.max) return 0
    pitchHistory.push({
      time: elapsedTime,
      noteName: pitch.noteName,
      frequency: pitch.frequency,
      octave: pitch.octave,
    })
    return pitch.frequency
  }

  /** The microphone's pitch (same smoothing), judged by the compare engine:
      octave-agnostic, transition-graced, note-aggregated. */
  const readSinger = (elapsedTime: number, songFreq: number): void => {
    const micAnalyser = deps.getMicAnalyserNode()
    if (!micAnalyser) return
    // Buffer size follows the global setting (mic analyser fftSize), so read
    // its current size rather than a fixed constant.
    if (micTimeData?.length !== micAnalyser.fftSize) {
      micTimeData = new Float32Array(micAnalyser.fftSize)
    }
    micAnalyser.getFloatTimeDomainData(micTimeData)
    const rawMic = deps.getMicPitchDetector()!.detect(micTimeData)
    const mp = smoothPitch(micSmoother, rawMic, elapsedTime)
    deps.setMicPitch(mp)
    let micFreq = 0
    if (isSupportedLiveMicPitch(mp)) {
      micFreq = mp.frequency
      if (!validMicPitchReported) {
        validMicPitchReported = true
        deps.onValidMicPitch?.()
      }
      deps.getMicPitchHistory().push({
        time: elapsedTime,
        noteName: mp.noteName,
        frequency: mp.frequency,
        octave: mp.octave,
      })
    }
    deps.onMicFrame?.({
      f0: micFreq,
      conf: mp?.clarity ?? 0,
      rms: rmsOfTimeData(micTimeData),
    })
    deps.pushComparison(elapsedTime, songFreq, micFreq)
  }

  const readMoment = (elapsedTime: number): void => {
    // Suspended while mapping lyrics: FFTs, pitch tracking, mic comparison and
    // history allocation compete with pointer input.
    if (deps.lyricsMappingActive?.() === true) return
    performanceDiagnostics.measure('analysis', () => {
      const songFreq = readSong(elapsedTime)
      if (deps.micActive()) readSinger(elapsedTime, songFreq)
    })
  }

  // ── RAF Loop ─────────────────────────────────────────────────
  const startRafLoop = () => {
    const tick = (rafTimestampMs: number) => {
      if (!audioCtx || !playing()) return

      performanceDiagnostics.recordFrame(rafTimestampMs)
      // The mixer is the heaviest surface in the app, so it is also the most
      // honest place to notice a device that cannot keep up and demote it.
      recordAnimationFrame(rafTimestampMs)
      const now = audioCtx.currentTime
      const elapsedTime =
        bufferPlayStart + (now - wallPlayStart) * playbackSpeed
      // Use the RAF clock for cadence decisions. Firefox's AudioContext clock
      // advances in render quanta, so comparing it with a 30 Hz interval can
      // accidentally produce a visibly uneven ~20–25 Hz analysis cadence.
      const frame = frameScheduler.next(rafTimestampMs / 1000)
      if (frame.present) {
        setElapsed(Math.min(elapsedTime, duration()))
        setAudibleElapsed(audibleSongTime(audioCtx, now))
      }
      if (frame.analyze) readMoment(elapsedTime)
      if (frame.present) {
        const mappingActive = deps.lyricsMappingActive?.() === true
        if (mappingActive && !mappingWasActive) {
          // Mapping only needs the vocal waveform. Stop the pitch/scoring history
          // at the boundary so its stale tail cannot leak into the next session.
          setCurrentPitch(null)
          deps.setMicPitch(null)
          resetSmoothers()
        }
        const mappingJustEnded = !mappingActive && mappingWasActive
        if (mappingJustEnded) {
          const resume = getPitchWindowResumeState(
            elapsedTime,
            windowDuration(),
            deps.PITCH_WINDOW_FILL_RATIO,
          )
          activeAnchor = resume.anchor
          isRecentering = false
          setWindowStart(resume.windowStart)
        }
        mappingWasActive = mappingActive

        // The pitch and MIDI windows are not drawn during mapping, so avoid
        // their per-frame reactive scroll updates as well. The overview
        // waveform IS still on screen (it is the mapping tap surface), so it
        // gets a page-flip below instead of the per-frame smooth follow.
        if (mappingActive) {
          // One signal write per page (not per frame, which is what the
          // mapping mode suspends for pointer responsiveness): once the
          // playhead leaves the visible window, jump the window so playback
          // stays in view, with a small lead-in for context.
          const winStartNow = windowStart()
          const winDur = windowDuration()
          if (elapsedTime > winStartNow + winDur || elapsedTime < winStartNow) {
            setWindowStart(Math.max(0, elapsedTime - winDur * 0.1))
          }
        } else if (!mappingJustEnded) {
          // Continuous-scroll time window (skip while user is touch-panning)
          if (deps.canvas.isUserPanning?.() === true) {
            activeAnchor = (elapsedTime - windowStart()) / windowDuration()
            isRecentering = false
          } else {
            // Detect external changes to windowStart (like click-to-seek)
            const expectedStart = elapsedTime - activeAnchor * windowDuration()
            if (Math.abs(windowStart() - expectedStart) > 0.05) {
              activeAnchor = (elapsedTime - windowStart()) / windowDuration()
              isRecentering = activeAnchor > 0.85 || activeAnchor < 0.15
            }

            // Gently pull the playhead back to 30% if we entered the danger zone
            if (isRecentering) {
              activeAnchor +=
                (deps.PITCH_WINDOW_FILL_RATIO - activeAnchor) * 0.05
              if (
                Math.abs(activeAnchor - deps.PITCH_WINDOW_FILL_RATIO) < 0.01
              ) {
                activeAnchor = deps.PITCH_WINDOW_FILL_RATIO
                isRecentering = false
              }
            }

            const newStart = elapsedTime - activeAnchor * windowDuration()
            setWindowStart(Math.max(0, newStart))
          }
        }

        // ResizeObserver and the DPR watcher own backing-store synchronization.
        // Measuring every canvas here forced synchronous layout on every display
        // refresh, directly in the audio visualisation hot path.
        performanceDiagnostics.measure('overview', drawOverviewFrame)
        if (!mappingActive) {
          performanceDiagnostics.measure('pitch', drawPitchFrame)
          performanceDiagnostics.measure('midi', drawMidiFrame)
          performanceDiagnostics.measure('live', drawLiveFrame)
        }
        deps.updateCurrentLine()
      }

      if (!followEnd(elapsedTime)) return
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
  }

  /**
   * The loop's end and the song's, as the clock reads them. False once the
   * song has stopped at its end, so the caller's loop goes no further.
   */
  const followEnd = (elapsedTime: number): boolean => {
    // End detection is meaningless until the buffers report a real duration.
    // Without this guard a tick that runs before decode finishes sees
    // elapsedTime (~0) >= duration() (0) and reports a spurious "natural
    // end" — in a karaoke playlist that instantly skips the song to the
    // score/summary screen (the "second song ends before it starts" bug).
    if (duration() <= 0) return true

    // A span too short to play is no loop at all: wrapping it would seek
    // back to A on every frame and hold the song there.
    const span = activeLoop()
    const endTime = span?.end ?? duration()

    // If playback re-entered the loop region, clear the escape flag
    if (
      seekedOutsideLoop &&
      span !== null &&
      elapsedTime >= span.start &&
      elapsedTime < span.end
    ) {
      seekedOutsideLoop = false
    }

    if (elapsedTime >= endTime) {
      if (span !== null && !seekedOutsideLoop) {
        setLoopCount(loopCount() + 1)
        deps.markLoopIteration()
        seekTo(span.start)
        return true
      }
      // Outside loop or loop disabled — stop at end of track
      if (elapsedTime >= duration()) {
        // Natural end (not a manual stop) — notify the playlist to advance.
        deps.onPlaybackEnded?.()
        asPlaybackCause('end', handleStop)
        return false
      }
    }
    return true
  }

  // ── Sound that stopped by itself ─────────────────────────────
  //
  // A stem whose stream gave up (streaming-stem-voice.ts) goes quiet while
  // the clock, and so the transport, runs on: a song that says it plays and
  // makes no sound, with nothing to press that helps. The run stops instead,
  // where it was, and play starts it again on fresh decoders.
  const stopForLostSound = (voice?: StreamingStemVoice): void => {
    if (!playing()) return
    if (
      voice !== undefined &&
      !deps.tracks().some((track) => track.streamVoice === voice)
    ) {
      return
    }
    asPlaybackCause('lost-sound', handlePause)
    // A clock that will not come back is said by the room instead, in words
    // that follow the route (stopForStalledClock).
    deps.showNotification(KARAOKE_STAGE.musicStopped, 'warning')
  }

  // No frames reach a hidden page, so the frame loop above cannot end a
  // song a room keeps playing behind another app (hidden-clock.ts).
  const soundingNow = (): boolean => audioCtx !== null && playing()
  const hiddenTick = (): void => {
    if (!audioCtx) return
    const now = audioCtx.currentTime
    const elapsedTime = bufferPlayStart + (now - wallPlayStart) * playbackSpeed
    setElapsed(Math.min(elapsedTime, duration()))
    // The lyrics' clock as well: nothing draws it back here, but the system's
    // media controls read it, and a pause pressed in the notification would
    // otherwise put their bar back where the app was left.
    setAudibleElapsed(audibleSongTime(audioCtx, now))
    followEnd(elapsedTime)
  }
  if (deps.followEndWhileHidden === true) {
    onCleanup(createHiddenClock(soundingNow, hiddenTick))
    // The way back to the app, written down, and a song whose clock does
    // not move after it stopped (playback-return-watch.ts).
    onCleanup(
      watchPlaybackReturn({
        clock: () => audioCtx,
        playing,
        position: elapsed,
        report: reportPlayback,
        recover: () => void restartClock(),
        giveUp: () => stopForStalledClock('return-check'),
        starting: outputStarting,
      }),
    )
  }

  // ── Download ─────────────────────────────────────────────────
  /** What Download MIDI saves; null when there is no note to save. */
  const vocalMidiFile = (): Uint8Array | null => {
    const shown = deps.shownMelody?.() ?? null
    if (shown !== null) {
      return buildMidiFile(
        shownNotesToMidiEvents(shown.notes, shown.bpm),
        safeBpm(shown.bpm),
      )
    }
    const notes = deps.midiNotes()
    return notes.length === 0 ? null : buildMidiFile(notes, DEFAULT_BPM)
  }

  const handleDownload = async (track: StemTrack) => {
    if (!track.url && track.label !== 'MIDI') return
    try {
      let blob: Blob
      let ext: string

      if (track.label === 'MIDI') {
        const midiData = vocalMidiFile()
        if (!midiData) return
        blob = new Blob([midiData.buffer as ArrayBuffer], {
          type: 'audio/midi',
        })
        ext = '.mid'
      } else {
        if (!track.url) return
        // Status 0 with a body is a packaged file on iOS, not a failure (K2).
        blob = new Blob([await fetchAssetBytes(track.url)])
        ext = '.wav'
      }

      const blobUrl = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = blobUrl
      const base = stripAudioExtension(deps.songTitle)
        .replace(/\s+/g, '_')
        .replace(/[^a-zA-Z0-9_-]/g, '')
      a.download =
        track.label === 'MIDI'
          ? `${base}_vocal_midi${ext}`
          : `${base}_${track.label.toLowerCase()}_stem${ext}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000)
    } catch (err) {
      console.error('Download failed:', err)
    }
  }

  const putLoopPoint = (
    which: 'A' | 'B',
    time: number,
    turnsLoopOn: boolean,
  ): LoopPointPlacement => {
    const result = placeLoop(which, time, {
      start: loopStart(),
      end: loopEnd(),
    })
    if (result.placed) {
      const { points } = result
      batch(() => {
        setLoopStart(points.start)
        setLoopEnd(points.end)
        if (turnsLoopOn) setLoopEnabled(true)
      })
    }
    return result
  }
  const placeLoopPoint = (which: 'A' | 'B', time: number) =>
    putLoopPoint(which, time, which === 'B')
  const moveLoopPoint = (which: 'A' | 'B', time: number) =>
    putLoopPoint(which, time, false)

  const clearLoop = () => {
    setLoopEnabled(false)
    setLoopStart(null)
    setLoopEnd(null)
    setLoopCount(0)
  }
  return {
    musicLevel,
    setMusicLevel,
    musicLevelRange: MUSIC_LEVEL.spec,
    loading,
    streamsStems: streamStems,
    loadError,
    loadErrorRetryable,
    loadRefusal,
    loadProgress,
    loadPhase,
    loadedBytes,
    totalBytes,
    midiGenerating,
    midiProgress,
    midiPhase,
    playing,
    interrupted,
    stalled,
    elapsed,
    audibleElapsed,
    jumps,
    clockStarts,
    duration,
    currentPitch,
    windowStart,
    setWindowStart,
    windowDuration,
    setWindowDuration,
    ensureAudioCtx,
    disconnectSources,
    loadStems,
    addExtraStem,
    handlePlay,
    handlePause,
    handleFadeOut,
    prepareToSuspend,
    releaseLeft,
    positionNow,
    handleStop,
    handleRestart,
    seekTo,
    handleDownload,
    speed,
    setSpeed,
    keyShiftLatencySec: keyControl.latencySec,
    keyShiftAvailable: keyControl.available,
    effectiveShift: keyControl.appliedKey,
    // Loop
    loopEnabled,
    setLoopEnabled,
    loopStart,
    setLoopStart,
    loopEnd,
    setLoopEnd,
    placeLoopPoint,
    moveLoopPoint,
    loopMinGap: LOOP_MIN_GAP,
    clearLoop,
    loopCount,
    resetLoopCount: () => setLoopCount(0),
    getPitchHistory: () => pitchHistory,
    setPitchHistory: (h: PitchNote[]) => {
      pitchHistory = h
    },
    startPerformanceDebug,
    stopPerformanceDebug,
    getPerformanceSnapshot,
    // A closed one is as good as none: the next is made as the song starts.
    getAudioCtx: () => (audioCtx?.state === 'closed' ? null : audioCtx),
    getRafId: () => rafId,
    detachGraph,
  }
}
