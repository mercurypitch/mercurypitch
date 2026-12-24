// ============================================================
// ShazamListen — Mic capture + live pitch visualization
// Phase 4 of Shazam Sing
//
// User taps the mic button, sings/hums, and the captured pitch
// contour is matched against the melody fingerprint index.
// ============================================================

import { createEffect, createSignal, For, onCleanup, onMount, Show, } from 'solid-js'
import { Cpu, FileUpload, MagnifyingGlass, RotateCcw, Voice, X, } from '@/components/icons'
import { SafeSelect } from '@/components/shared/SafeSelect'
import { getAllLrcLyricsFromDb } from '@/db/services/lyrics-db-service'
import { AudioEngine } from '@/lib/audio-engine'
import { audioRegistry } from '@/lib/audio-registry'
import { DEBUG_TOOLS } from '@/lib/debug-tools'
import { IS_DEV } from '@/lib/defaults'
import { renderScale } from '@/lib/device-tier'
import { percentSign } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { KARAOKE_SONG_CARD } from '@/lib/karaoke-song-card.messages'
import { IS_NATIVE_BUILD, KARAOKE_IMPORT } from '@/lib/native-build'
import type { DetectedPitch } from '@/lib/pitch-detector'
import { shownMatchName } from '@/lib/saved-names'
import { LivePitchBuffer } from '@/lib/shazam/live-pitch-buffer'
import type { LyricsCatalogEntry } from '@/lib/shazam/lyrics-matcher'
import { matchTranscriptToLyrics, resolveSeekPosition, } from '@/lib/shazam/lyrics-matcher'
import { matchPitchContourWithMeta } from '@/lib/shazam/melody-matcher'
import { detectOnsets, segmentNotes } from '@/lib/shazam/onset-detector'
import type { LivePitchContour, MatchCandidate, TimestampedPitch, } from '@/lib/shazam/types'
import type { SpeechRecognizer } from '@/lib/speech-recognition'
import { createSpeechRecognizer } from '@/lib/speech-recognition'
import type { WhisperSegment } from '@/lib/whisper-service'
import { WhisperService } from '@/lib/whisper-service'
import { showNotification } from '@/stores/notifications-store'
import { FingerprintInspector } from './FingerprintInspector'
import { KARAOKE_ROOM_CLOUD } from './karaoke-room.cloud.messages'
import { KARAOKE_SING } from './karaoke-sing.messages'
import { KARAOKE_STAGE } from './karaoke-stage.messages'
import { LivePitchDebug } from './LivePitchDebug'
import styles from './ShazamListen.module.css'

interface ShazamListenProps {
  onMatch: (result: {
    candidates: MatchCandidate[]
    contour: LivePitchContour
    hummingNormalized: boolean
  }) => void
  onAutoJump?: (candidate: MatchCandidate) => void
  onCancel: () => void
  onSwitchToUpload: () => void
}

type ListenState = 'idle' | 'listening' | 'processing' | 'error'
/** What an 'error' is about: the card over the view says which. */
type ListenTrouble = Parameters<typeof KARAOKE_SING.trouble>[0]

/**
 * How long Stop waits for a transcription that is already running before it
 * gives up on it. Whisper's own ceiling is 300s, and a stuck worker used to
 * hold the whole session there.
 */
const WHISPER_FINAL_WAIT_MS = 5000

/**
 * The words on the link to the songs view. A native build with Cloud imports
 * a song there and uploads nothing (KaraokeStudio.tsx). Each build carries
 * only its own words, and a native one without Cloud drops this with its link.
 */
const songsLinkLabel = (): string =>
  IS_NATIVE_BUILD ? KARAOKE_ROOM_CLOUD.importInstead : 'Upload audio instead'

export function ShazamListen(props: ShazamListenProps) {
  let audioEngine: AudioEngine | null = null
  let buffer: LivePitchBuffer | null = null
  let canvasRef: HTMLCanvasElement | undefined
  let ctx: CanvasRenderingContext2D | null = null
  let rafId: number | null = null
  let pitchHistory: Array<{ freq: number; clarity: number; time: number }> = []
  let liveMatchIntervalId: ReturnType<typeof setInterval> | null = null

  const [listenState, setListenState] = createSignal<ListenState>('idle')
  const [elapsed, setElapsed] = createSignal(0)
  const [trouble, setTrouble] = createSignal<ListenTrouble>('matching')
  const [autoMode, setAutoMode] = createSignal(
    localStorage.getItem('pitchperfect_shazam_auto') === 'true',
  )
  const [autoThreshold, setAutoThreshold] = createSignal(
    Number(localStorage.getItem('pitchperfect_shazam_threshold')) || 95,
  )
  const [includeMelodies, setIncludeMelodies] = createSignal(
    localStorage.getItem('pitchperfect_shazam_include_melodies') !== 'false',
  )
  const [includeStems, setIncludeStems] = createSignal(
    localStorage.getItem('pitchperfect_shazam_include_stems') !== 'false',
  )
  const [whisperGain, setWhisperGain] = createSignal(
    Number(localStorage.getItem('pitchperfect_whisper_gain')) || 2.0,
  )
  const [whisperIntervalSec, setWhisperIntervalSec] = createSignal(
    Number(localStorage.getItem('pitchperfect_whisper_interval')) || 5,
  )
  const [whisperBufferSecs, setWhisperBufferSecs] = createSignal(0)

  // Persist config
  createEffect(() => {
    localStorage.setItem('pitchperfect_whisper_gain', whisperGain().toString())
  })
  createEffect(() => {
    localStorage.setItem(
      'pitchperfect_whisper_interval',
      whisperIntervalSec().toString(),
    )
  })
  const [latestFrame, setLatestFrame] = createSignal<DetectedPitch | null>(null)

  // Never open where the tools are not drawn (debug-tools.ts), so a store
  // build does not read the key either.
  const [showDebug, setShowDebug] = createSignal(
    DEBUG_TOOLS && localStorage.getItem('pitchperfect_shazam_debug') === 'true',
  )

  function toggleDebug() {
    setShowDebug((v) => {
      const next = !v
      localStorage.setItem('pitchperfect_shazam_debug', String(next))
      return next
    })
  }

  const [frameCount, setFrameCount] = createSignal(0)
  interface LiveMatchEntry {
    candidate: MatchCandidate
    confidence: number
    breakdown: {
      pitch: number
      interval: number
      chroma: number
      rhythm: number
    }
    /** lengthBonus as a percentage — NOT a note count, despite the old
     *  field name sitting under a header that reads "N NOTES". */
    lengthBonus: number
  }
  const [liveMatches, setLiveMatches] = createSignal<LiveMatchEntry[]>([])
  const [liveQueryNotes, setLiveQueryNotes] = createSignal(0)

  const speechSupported = (() => {
    const w = window as unknown as Record<string, unknown>
    const SR = w.SpeechRecognition ?? w.webkitSpeechRecognition
    return SR !== undefined
  })()

  const isFirefox = navigator.userAgent.toLowerCase().includes('firefox')

  const [speechEnabled, setSpeechEnabled] = createSignal(false)
  const [speechText, setSpeechText] = createSignal('')
  const [speechIsInterim, setSpeechIsInterim] = createSignal(false)
  let speechRecognizer: SpeechRecognizer | null = null

  const [speechEngine, setSpeechEngine] = createSignal<'web' | 'whisper'>(
    isFirefox ? 'web' : 'whisper',
  )
  const [whisperStatus, setWhisperStatus] = createSignal('idle')
  let whisperService: WhisperService | null = null
  let whisperIntervalId: ReturnType<typeof setInterval> | null = null

  // Speech is the web's alone. Whisper's model comes from huggingface.co and
  // its runtime from cdn.jsdelivr.net, and the phone app sends nothing there
  // from this view: no switch is drawn, and every way into recognition below
  // is a plain conditional on the constant, so a native build folds it away.
  // Singing and humming find the song without it.
  function toggleSpeech() {
    if (IS_NATIVE_BUILD) return
    const next = !speechEnabled()
    setSpeechEnabled(next)
    setSpeechText('')

    if (next) {
      if (speechEngine() === 'whisper') {
        if (!whisperService) {
          whisperService = new WhisperService()
          whisperService.onStatusChange = setWhisperStatus
          // A bare init() left the rejection unhandled, so a model that
          // cannot load — the CORS block on preview origins, or simply
          // being offline — reached the global error handler and put the
          // whole app behind the reload / reset-data crash screen. The
          // stem mixer's copy of this call has always caught; this one
          // did not. Words are an extra here: losing them turns speech
          // off and says so, and the pitch matching carries on.
          void whisperService.init().catch((err: unknown) => {
            console.warn('[shazam] whisper unavailable:', err)
            setWhisperStatus('error')
            setSpeechEnabled(false)
            showNotification(
              'Speech-to-text could not load, so lyrics are off. Pitch matching still works.',
              'warning',
            )
          })
        }
      } else if (speechSupported && listenState() === 'listening') {
        speechRecognizer = createSpeechRecognizer({
          onResult: (text, isFinal) => {
            setSpeechText(text)
            setSpeechIsInterim(!isFinal)
          },
          onError: (err) => console.warn('[speech]', err),
        })
        speechRecognizer.start()
      }
    } else {
      if (speechRecognizer) {
        speechRecognizer.stop()
        speechRecognizer = null
      }
      stopWhisperRecording()
    }
  }

  let whisperAudioCtx: AudioContext | null = null
  let whisperScriptNode: ScriptProcessorNode | null = null
  let whisperGainNode: GainNode | null = null
  let whisperSource: MediaStreamAudioSourceNode | null = null
  let whisperAccumulated: Float32Array = new Float32Array(0)
  let whisperSegments: WhisperSegment[] = []
  /**
   * Bumped every time whisper capture stops (speech toggled off, session
   * cancelled or stopped, unmount). A transcription that resolves after its
   * run was torn down is not a result — writing its words to the screen, or
   * its segments into the next session's song matching, is a dead run
   * speaking. Compare the id captured before the await.
   */
  let whisperRunId = 0

  function stopWhisperRecording() {
    whisperRunId++
    if (whisperScriptNode) {
      whisperScriptNode.disconnect()
      whisperScriptNode.onaudioprocess = null
      whisperScriptNode = null
    }
    if (whisperGainNode) {
      whisperGainNode.disconnect()
      whisperGainNode = null
    }
    if (whisperSource) {
      whisperSource.disconnect()
      whisperSource = null
    }
    if (whisperAudioCtx) {
      if (whisperAudioCtx.state !== 'closed') {
        try {
          void whisperAudioCtx.close().catch(() => {})
        } catch {
          // Ignore
        }
      }
      whisperAudioCtx = null
    }
    if (whisperIntervalId) {
      clearInterval(whisperIntervalId)
      whisperIntervalId = null
    }
  }

  async function startWhisperRecording() {
    stopWhisperRecording()
    const micStream = audioEngine?.getMicStream()
    if (!micStream) return

    whisperAccumulated = new Float32Array(0)
    // Segments only survive to the end of the session that produced them; a
    // cancelled session must not lend its words to the next one's matching.
    whisperSegments = []
    setWhisperBufferSecs(0) // Browser automatically resamples to 16kHz
    whisperAudioCtx = new AudioContext({ sampleRate: 16000 })

    whisperSource = whisperAudioCtx.createMediaStreamSource(micStream)
    whisperGainNode = whisperAudioCtx.createGain()
    whisperGainNode.gain.value = whisperGain()

    // ScriptProcessorNode is required over AudioWorklet here because
    // Chrome has a known bug where AudioWorklet + MediaStreamSource
    // with cross-context resampling outputs pure silence.
    whisperScriptNode = whisperAudioCtx.createScriptProcessor(4096, 1, 1)

    whisperScriptNode.onaudioprocess = (e) => {
      const input = e.inputBuffer.getChannelData(0)
      const newBuffer = new Float32Array(
        whisperAccumulated.length + input.length,
      )
      newBuffer.set(whisperAccumulated, 0)
      newBuffer.set(input, whisperAccumulated.length)
      whisperAccumulated = newBuffer
      setWhisperBufferSecs(whisperAccumulated.length / 16000)
    }

    whisperSource.connect(whisperGainNode)
    whisperGainNode.connect(whisperScriptNode)
    // Must connect to destination so the onaudioprocess fires
    whisperScriptNode.connect(whisperAudioCtx.destination)

    // Ensure AudioContext is running (some browsers suspend it)
    if (whisperAudioCtx.state === 'suspended') {
      void whisperAudioCtx.resume()
    }

    // Transcribe periodically
    whisperIntervalId = setInterval(() => {
      void processWhisperChunks()
    }, whisperIntervalSec() * 1000)
  }

  let isTranscribing = false

  async function processWhisperChunks() {
    if (
      whisperAccumulated.length === 0 ||
      !whisperService ||
      whisperStatus() !== 'ready' ||
      isTranscribing
    )
      return

    isTranscribing = true
    const runId = whisperRunId
    try {
      // Copy the accumulated data so we can transcribe without blocking
      const audioData = new Float32Array(whisperAccumulated)

      const result = await whisperService.transcribe(audioData)
      if (runId !== whisperRunId) return
      setSpeechText(result.text)
      // Accumulate timestamped segments for lyrics matching
      if (result.chunks.length > 0) {
        whisperSegments = result.chunks
      }
    } catch (err) {
      console.error('[Whisper] Transcribe error:', err)
    } finally {
      isTranscribing = false
    }
  }

  onMount(() => {
    audioEngine = new AudioEngine()
    audioEngine.init()
    audioRegistry.register(audioEngine)

    if (canvasRef) {
      ctx = canvasRef.getContext('2d')
      resizeCanvas()
      drawCanvas()
      const observer = new ResizeObserver(() => {
        resizeCanvas()
        drawCanvas()
      })
      observer.observe(canvasRef)
      onCleanup(() => observer.disconnect())
    }
  })

  onCleanup(() => {
    stopAll()
    stopWhisperRecording()
    if (whisperService) {
      whisperService.destroy()
      whisperService = null
    }
    if (audioEngine) {
      audioRegistry.unregister(audioEngine)
      audioEngine.destroy()
      audioEngine = null
    }
  })

  function resizeCanvas() {
    if (!canvasRef) return
    const rect = canvasRef.getBoundingClientRect()
    const dpr = renderScale()
    canvasRef.width = rect.width * dpr
    canvasRef.height = rect.height * dpr
    ctx = canvasRef.getContext('2d')
    if (ctx) {
      ctx.scale(dpr, dpr)
    }
  }

  function stopAll() {
    if (buffer) {
      buffer.cancel()
      buffer = null
    }
    cancelAnimationLoop()
    stopLiveMatching()
  }

  function cancelAnimationLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
  }

  function stopOn(why: ListenTrouble) {
    setTrouble(why)
    setListenState('error')
  }

  async function handleStart() {
    if (!audioEngine || listenState() !== 'idle') return

    buffer = new LivePitchBuffer(audioEngine, {
      onFrame: handleFrame,
      onStateChange: (_state) => {
        // state changes handled by listenState signal
      },
      onAutoStop: () => {
        void handleStop()
      },
    })

    const ok = await buffer.start()
    if (!ok) {
      buffer = null
      stopOn('microphone')
      return
    }

    setListenState('listening')
    pitchHistory = []
    setSpeechText('')
    setLiveMatches([])
    startAnimationLoop()
    startLiveMatching()

    if (!IS_NATIVE_BUILD && speechEnabled()) {
      if (speechEngine() === 'whisper') {
        void startWhisperRecording()
      } else if (speechSupported) {
        // Stop any existing recognizer to prevent leaked instances
        // (e.g. if toggleSpeech was called before handleStart)
        if (speechRecognizer) {
          speechRecognizer.stop()
          speechRecognizer = null
        }
        speechRecognizer = createSpeechRecognizer({
          onResult: (text, isFinal) => {
            setSpeechText(text)
            setSpeechIsInterim(!isFinal)
          },
          onError: (err) => console.warn('[speech]', err),
        })
        speechRecognizer.start()
      }
    }
  }

  function handleFrame(frame: TimestampedPitch) {
    pitchHistory.push({
      freq: frame.pitch.frequency,
      clarity: frame.pitch.clarity,
      time: frame.time,
    })
    setFrameCount(pitchHistory.length)
    setLatestFrame(
      frame.pitch.frequency > 0 && frame.pitch.clarity > 0 ? frame.pitch : null,
    )
    // Keep last ~10 seconds of pitch history at ~60fps
    if (pitchHistory.length > 600) {
      pitchHistory = pitchHistory.slice(-600)
    }
  }

  async function handleStop() {
    if (speechRecognizer) {
      const spoken = speechRecognizer.stop()
      speechRecognizer = null
      setSpeechText(spoken || '(no speech detected)')
      setSpeechIsInterim(false)
    }
    if (!IS_NATIVE_BUILD && speechEngine() === 'whisper') {
      stopWhisperRecording()
      // Wait for any ongoing transcription to finish -- but bounded, so a
      // wedged worker cannot hold the session open until Whisper's 300s
      // ceiling. The final pass below re-reads the whole accumulated buffer,
      // so nothing is lost by walking away from a slow chunk.
      const waitUntil = Date.now() + WHISPER_FINAL_WAIT_MS
      while (isTranscribing && Date.now() < waitUntil) {
        await new Promise((r) => setTimeout(r, 100))
      }
      // Final transcription of any remaining audio
      await processWhisperChunks()
    }
    if (!buffer) return
    const contour: LivePitchContour = buffer.stop()
    buffer = null
    cancelAnimationLoop()
    setListenState('processing')

    if (contour.noteSequence.length === 0) {
      stopOn('melody')
      return
    }

    // Defer matching to next microtask so the "processing" UI renders
    // before the CPU-bound DTW computation blocks the main thread.
    queueMicrotask(() => {
      void runMatching(contour)
    })
  }

  async function runMatching(contour: LivePitchContour) {
    const sourceFilter = !includeMelodies()
      ? 'stem'
      : !includeStems()
        ? 'melody'
        : undefined
    let candidates: MatchCandidate[]
    let hummingNormalized: boolean
    try {
      const result = matchPitchContourWithMeta(contour, {
        maxResults: 5,
        sourceFilter,
      })
      candidates = result.candidates
      hummingNormalized = result.hummingNormalized
    } catch (err) {
      console.error('[ShazamListen] match error:', err)
      stopOn('matching')
      return
    }
    if (candidates.length === 0) {
      stopOn('match')
      return
    }

    // If we have Whisper transcript segments, try lyrics-based matching
    // to potentially find a better seek position for stem sessions
    if (whisperSegments.length > 0) {
      const dbLyrics = await getAllLrcLyricsFromDb()
      const catalog: LyricsCatalogEntry[] = dbLyrics.map((entry) => ({
        songId: entry.sessionId,
        songName: entry.filename.replace(/\.lrc$/i, ''),
        lrcContent: entry.text,
      }))

      if (catalog.length > 0) {
        const lyricsResults = matchTranscriptToLyrics(
          whisperSegments,
          catalog,
          3,
        )
        if (lyricsResults.length > 0) {
          if (IS_DEV) {
            console.log(
              '[ShazamListen] Lyrics match:',
              lyricsResults[0].songName,
              `${lyricsResults[0].confidence}%`,
              'at',
              `${lyricsResults[0].matchOffsetSec.toFixed(1)}s`,
            )
          }
          // For each stem candidate, resolve melody vs lyrics offset
          for (const candidate of candidates) {
            if (
              candidate.source !== 'stem' ||
              candidate.sessionId === undefined
            )
              continue
            const lyricsMatch = lyricsResults.find(
              (lr) => lr.songId === candidate.sessionId,
            )
            if (lyricsMatch === undefined) continue

            const resolved = resolveSeekPosition(
              candidate.confidence,
              candidate.matchOffsetSec,
              lyricsMatch.confidence,
              lyricsMatch.matchOffsetSec,
            )
            if (resolved.source === 'lyrics') {
              if (IS_DEV) {
                console.log(
                  `[ShazamListen] Using lyrics offset ${resolved.offsetSec?.toFixed(1)}s for ${candidate.name} (lyrics ${lyricsMatch.confidence}% > melody ${candidate.confidence}%)`,
                )
              }
              candidate.matchOffsetSec = resolved.offsetSec
            }
          }
        }
      }
    }
    // Reset segments for next session
    whisperSegments = []

    // Auto-jump if auto-mode is on and top match meets threshold
    if (autoMode() && candidates[0].confidence >= autoThreshold()) {
      props.onAutoJump?.(candidates[0])
      return
    }

    props.onMatch({ candidates, contour, hummingNormalized })
  }

  function handleCancel() {
    if (speechRecognizer) {
      speechRecognizer.stop()
      speechRecognizer = null
      setSpeechText('')
    }
    // Cancel used to leave whisper capture running: its interval kept
    // transcribing, and its 16 kHz AudioContext kept reading the mic, for as
    // long as the page stayed open.
    stopWhisperRecording()
    stopAll()
    setListenState('idle')
    pitchHistory = []
    props.onCancel()
  }

  function handleRetry() {
    setListenState('idle')
    pitchHistory = []
    // Auto-start mic so the user can immediately sing again
    void handleStart()
  }

  // ── Canvas animation loop ──────────────────────────────────

  function startAnimationLoop() {
    const tick = () => {
      if (listenState() !== 'listening') return
      drawCanvas()
      setElapsed(buffer?.getElapsed() ?? 0)
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
  }

  // -- Live match preview (runs every ~2.5s during capture) ---

  const LIVE_MATCH_INTERVAL_MS = 2500
  const MIN_FRAMES_FOR_MATCH = 90 // ~1.5s at 60fps

  function startLiveMatching() {
    stopLiveMatching()
    liveMatchIntervalId = setInterval(runLiveMatch, LIVE_MATCH_INTERVAL_MS)
  }

  function stopLiveMatching() {
    if (liveMatchIntervalId !== null) {
      clearInterval(liveMatchIntervalId)
      liveMatchIntervalId = null
    }
  }

  function runLiveMatch() {
    if (listenState() !== 'listening' || !buffer) return

    const frames = buffer.getCurrentFrames()
    if (frames.length < MIN_FRAMES_FOR_MATCH) return

    try {
      const onsets = detectOnsets(frames)
      if (onsets.length < 3) {
        setLiveMatches([])
        return
      }
      const segmented = segmentNotes(frames, onsets)
      const durationSec = frames.length > 0 ? frames[frames.length - 1].time : 0

      const contour: LivePitchContour = {
        frames,
        onsets,
        durationSec,
        noteSequence: segmented.noteSequence,
        ioiSequence: segmented.ioiSequence,
        noteDurations: segmented.noteDurations,
      }

      const sourceFilter = !includeMelodies()
        ? ('stem' as const)
        : !includeStems()
          ? ('melody' as const)
          : undefined

      const result = matchPitchContourWithMeta(contour, {
        maxResults: 3,
        sourceFilter,
      })

      setLiveQueryNotes(contour.noteSequence.length)
      setLiveMatches(
        result.candidates.map((c) => ({
          candidate: c,
          confidence: c.confidence,
          breakdown: {
            pitch: Math.round((c.breakdown?.pitchScore ?? 0) * 100),
            interval: Math.round((c.breakdown?.intervalScore ?? 0) * 100),
            chroma: Math.round((c.breakdown?.chromaScore ?? 0) * 100),
            rhythm: Math.round((c.breakdown?.rhythmScore ?? 0) * 100),
          },
          lengthBonus: Math.round((c.breakdown?.lengthBonus ?? 0) * 100),
        })),
      )

      // Auto-jump during live matching if auto-mode is on and threshold is met
      if (
        autoMode() &&
        result.candidates.length > 0 &&
        result.candidates[0].confidence >= autoThreshold()
      ) {
        // Stop capturing immediately and jump
        if (buffer !== null) buffer.cancel()
        stopLiveMatching()
        props.onAutoJump?.(result.candidates[0])
      }
    } catch {
      // Silently ignore matching errors during live preview
    }
  }

  // Note names for canvas label rendering
  const CANVAS_NOTE_NAMES = [
    'C',
    'C#',
    'D',
    'D#',
    'E',
    'F',
    'F#',
    'G',
    'G#',
    'A',
    'A#',
    'B',
  ]

  function drawCanvas() {
    if (!canvasRef || !ctx) return
    const w = canvasRef.getBoundingClientRect().width
    const h = canvasRef.getBoundingClientRect().height
    ctx.clearRect(0, 0, w, h)

    const midiLow = 40
    const midiHigh = 84
    const midiRange = midiHigh - midiLow
    const topPad = 10
    const bottomPad = 10
    const plotH = h - topPad - bottomPad

    // Pitch trace fills 70% of canvas width; the remaining 30% is
    // reserved for the current-note label at the head of the line.
    const traceW = w * 0.7

    const midiToY = (midi: number): number => {
      const clamped = Math.max(midiLow, Math.min(midiHigh, midi))
      return h - bottomPad - ((clamped - midiLow) / midiRange) * plotH
    }

    const toY = (freq: number): number => {
      if (freq <= 0) return h - bottomPad
      const midi = 12 * Math.log2(freq / 440) + 69
      return midiToY(midi)
    }

    // ── Grid lines ──────────────────────────────────────────
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)'
    ctx.lineWidth = 1
    for (let midi = midiLow; midi <= midiHigh; midi++) {
      const y = midiToY(midi)
      const isOctave = midi % 12 === 0
      if (isOctave) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)'
      } else {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)'
      }
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }

    // ── Octave labels ───────────────────────────────────────
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)'
    ctx.font = '10px monospace'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    for (let midi = midiLow - (midiLow % 12); midi <= midiHigh; midi += 12) {
      if (midi < midiLow) continue
      const y = midiToY(midi)
      const octave = Math.floor(midi / 12) - 1
      ctx.fillText(`C${octave}`, 4, y)
    }

    if (pitchHistory.length === 0) return

    // ── Pitch line ──────────────────────────────────────────
    ctx.lineWidth = 2
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'

    const totalFrames = pitchHistory.length
    let prevX = 0
    let prevY = 0
    let prevVoiced = false
    let lastVoicedX = 0
    let lastVoicedY = 0
    let lastVoicedFreq = 0
    for (let i = 0; i < totalFrames; i++) {
      const x = (i / Math.max(1, totalFrames - 1)) * traceW
      const point = pitchHistory[i]
      const isVoiced = point.freq > 0 && point.clarity > 0
      const y = isVoiced ? toY(point.freq) : h - bottomPad

      if (i > 0) {
        ctx.beginPath()
        ctx.moveTo(prevX, prevY)
        ctx.lineTo(x, y)
        if (isVoiced && prevVoiced) {
          const alpha = 0.3 + 0.7 * (i / totalFrames)
          ctx.strokeStyle = `rgba(74, 222, 128, ${alpha.toFixed(2)})`
        } else {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)'
        }
        ctx.stroke()
      }

      if (isVoiced) {
        lastVoicedX = x
        lastVoicedY = y
        lastVoicedFreq = point.freq
      }

      prevX = x
      prevY = y
      prevVoiced = isVoiced
    }

    // ── Current note label at the head of the pitch line ───
    if (lastVoicedFreq > 0) {
      const midi = Math.round(12 * Math.log2(lastVoicedFreq / 440) + 69)
      const noteIdx = ((midi % 12) + 12) % 12
      const octave = Math.floor(midi / 12) - 1
      const label = `${CANVAS_NOTE_NAMES[noteIdx]}${octave}`

      // Glow dot at the line head
      ctx.beginPath()
      ctx.arc(lastVoicedX, lastVoicedY, 5, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(74, 222, 128, 0.9)'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(lastVoicedX, lastVoicedY, 9, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(74, 222, 128, 0.2)'
      ctx.fill()

      // Note label to the right of the dot
      const labelX = lastVoicedX + 16
      const labelY = lastVoicedY

      // Background pill
      ctx.font = 'bold 16px monospace'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      const metrics = ctx.measureText(label)
      const pillW = metrics.width + 14
      const pillH = 24
      const pillX = labelX - 7
      const pillY = labelY - pillH / 2

      ctx.beginPath()
      ctx.roundRect(pillX, pillY, pillW, pillH, 6)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.4)'
      ctx.lineWidth = 1
      ctx.stroke()

      // Text
      ctx.fillStyle = '#4ade80'
      ctx.fillText(label, labelX, labelY)
    }
  }

  // ── Render helpers ─────────────────────────────────────────

  function formatTime(sec: number): string {
    const m = Math.floor(sec / 60)
    const s = Math.floor(sec % 60)
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  return (
    <div class={styles.container} data-testid="shazam-listen">
      <div class={styles.headerRow}>
        <h3 class={styles.heading}>{KARAOKE_SONG_CARD.mercurySing}</h3>
        <div class={styles.headerButtons}>
          {IS_NATIVE_BUILD ? null : (
            <div class={styles.speechControls}>
              <button
                class={styles.speechToggle}
                classList={{ [styles.speechToggleOn!]: speechEnabled() }}
                onClick={toggleSpeech}
                data-testid="shazam-speech-toggle"
                aria-label="Toggle speech recognition"
                title="Toggle speech recognition"
              >
                <Voice /> Speech
              </button>
              <Show when={speechEnabled()}>
                <SafeSelect
                  class={styles.engineSelect}
                  value={speechEngine()}
                  onChange={(e) => {
                    setSpeechEngine(e.currentTarget.value as 'web' | 'whisper')
                    toggleSpeech()
                    toggleSpeech() // toggle off and on to reinit
                  }}
                >
                  <option value="web">Web Speech API</option>
                  <Show when={!isFirefox}>
                    <option value="whisper">Whisper (Offline)</option>
                  </Show>
                </SafeSelect>
                <Show
                  when={
                    speechEngine() === 'whisper' && whisperStatus() !== 'ready'
                  }
                >
                  <span style={{ 'font-size': '10px', color: '#64748b' }}>
                    {whisperStatus()}
                  </span>
                </Show>
              </Show>
            </div>
          )}
          {/* The matcher's tools, for whoever tunes it: the web, and a
              native build with the portable console. A plain conditional
              on the constant, so a store build carries neither the button
              nor the panels it opens (debug-tools.ts). */}
          {DEBUG_TOOLS ? (
            <button
              class={styles.debugToggle}
              classList={{ [styles.debugToggleOn!]: showDebug() }}
              onClick={toggleDebug}
              data-testid="shazam-listen-debug-toggle"
              aria-label="Toggle debug panel"
              title="Toggle debug panel"
            >
              <Cpu /> Debug
            </button>
          ) : null}
        </div>
      </div>

      <button
        class={styles.micButton}
        classList={{ [styles.listening!]: listenState() === 'listening' }}
        onClick={() => {
          void handleStart()
        }}
        disabled={listenState() !== 'idle'}
        data-testid="shazam-mic-btn"
        aria-label={KARAOKE_SING.start}
      >
        <MicIcon />
      </button>

      <p class={styles.hint}>
        {listenState() === 'listening'
          ? KARAOKE_SING.singing
          : listenState() === 'processing'
            ? KARAOKE_SING.matching
            : KARAOKE_SING.tapToStart}
      </p>

      {/* Auto-mode toggle */}
      <div class={styles.autoMode}>
        <label class={styles.toggle}>
          <input
            type="checkbox"
            checked={autoMode()}
            onChange={(e) => {
              const v = e.currentTarget.checked
              setAutoMode(v)
              localStorage.setItem('pitchperfect_shazam_auto', String(v))
            }}
            data-testid="shazam-auto-toggle"
          />
          <span class={styles.toggleLabel}>{KARAOKE_SING.openBest}</span>
        </label>
        <Show when={autoMode()}>
          <div class={styles.thresholdRow}>
            <label class={styles.thresholdLabel}>
              {withSlots(KARAOKE_SING.threshold(slots('percent')), {
                percent: () => (
                  <strong>
                    {autoThreshold()}
                    {percentSign()}
                  </strong>
                ),
              })}
            </label>
            <input
              type="range"
              class={styles.thresholdSlider}
              min="60"
              max="98"
              value={autoThreshold()}
              onInput={(e) => {
                const v = parseInt(e.currentTarget.value)
                setAutoThreshold(v)
                localStorage.setItem('pitchperfect_shazam_threshold', String(v))
              }}
              data-testid="shazam-auto-threshold"
            />
          </div>
        </Show>
      </div>

      {/* Source filter toggles */}
      <div class={styles.sourceFilters}>
        <label class={styles.toggle}>
          <input
            type="checkbox"
            checked={includeMelodies()}
            onChange={(e) => {
              const v = e.currentTarget.checked
              setIncludeMelodies(v)
              localStorage.setItem(
                'pitchperfect_shazam_include_melodies',
                String(v),
              )
            }}
            data-testid="shazam-include-melodies"
          />
          <span class={styles.toggleLabel}>{KARAOKE_SING.melodies}</span>
        </label>
        <label class={styles.toggle}>
          <input
            type="checkbox"
            checked={includeStems()}
            onChange={(e) => {
              const v = e.currentTarget.checked
              setIncludeStems(v)
              localStorage.setItem(
                'pitchperfect_shazam_include_stems',
                String(v),
              )
            }}
            data-testid="shazam-include-stems"
          />
          <span class={styles.toggleLabel}>{KARAOKE_SING.stems}</span>
        </label>
      </div>

      <canvas
        ref={canvasRef}
        class={styles.canvas}
        data-testid="shazam-canvas"
      />

      <Show when={speechEnabled() && listenState() === 'listening'}>
        <div class={styles.speechBox} data-testid="shazam-speech-text">
          <span class={styles.speechLabel}>
            {speechIsInterim() ? 'Hearing:' : 'Speech:'}
          </span>
          <span
            style={
              speechIsInterim()
                ? { opacity: '0.7', 'font-style': 'italic' }
                : undefined
            }
          >
            {speechText() || 'Listening...'}
          </span>
        </div>
      </Show>

      {/* Shut in a store build whatever the phone remembers: a test build
          installed before it may have left the panels open. */}
      {DEBUG_TOOLS ? (
        <Show when={showDebug()}>
          <div class={styles.debugPanels}>
            <LivePitchDebug
              latestFrame={latestFrame}
              elapsed={elapsed}
              frameCount={frameCount}
              {...(!IS_NATIVE_BUILD && speechEngine() === 'whisper'
                ? {
                    whisperGain,
                    setWhisperGain: (val: number) => {
                      setWhisperGain(val)
                      if (whisperGainNode) {
                        whisperGainNode.gain.value = val
                      }
                    },
                    whisperIntervalSec,
                    setWhisperIntervalSec: (val: number) => {
                      setWhisperIntervalSec(val)
                      if (whisperIntervalId) {
                        clearInterval(whisperIntervalId)
                        whisperIntervalId = setInterval(() => {
                          void processWhisperChunks()
                        }, val * 1000)
                      }
                    },
                    whisperStatus,
                    whisperBufferSecs,
                  }
                : {})}
            />
            <FingerprintInspector />
          </div>
        </Show>
      ) : null}

      <Show when={liveMatches().length > 0 && listenState() === 'listening'}>
        <div class={styles.liveMatchPanel} data-testid="shazam-live-matches">
          <h4 class={styles.liveMatchHeading}>
            {withSlots(KARAOKE_SING.liveMatches(liveQueryNotes(), slots('n')), {
              n: () => liveQueryNotes(),
            })}
          </h4>
          <For each={liveMatches()}>
            {(match) => (
              <button
                class={styles.liveMatchItem}
                onClick={() => {
                  if (buffer !== null) buffer.cancel()
                  stopLiveMatching()
                  props.onAutoJump?.(match.candidate)
                }}
                title={KARAOKE_SING.openSong({
                  song: shownMatchName(match.candidate),
                })}
              >
                <div class={styles.liveMatchRow}>
                  <span class={styles.liveMatchName}>
                    {shownMatchName(match.candidate)}
                  </span>
                  <span class={styles.liveMatchConf}>
                    {match.confidence}
                    {percentSign()}
                  </span>
                </div>
                {DEBUG_TOOLS ? (
                  <Show when={showDebug()}>
                    <div class={styles.liveMatchDetail}>
                      P:{match.breakdown.pitch} I:{match.breakdown.interval} C:
                      {match.breakdown.chroma} R:{match.breakdown.rhythm} L:
                      {match.lengthBonus}
                    </div>
                  </Show>
                ) : null}
              </button>
            )}
          </For>
        </div>
      </Show>

      <div class={styles.elapsed} data-testid="shazam-elapsed">
        {formatTime(elapsed())}
      </div>

      <div class={styles.controls}>
        <button
          class={styles.stopBtn}
          onClick={() => void handleStop()}
          disabled={listenState() !== 'listening'}
          data-testid="shazam-stop-btn"
          aria-label={KARAOKE_SING.stopAndMatch}
          title={KARAOKE_SING.stopAndMatch}
        >
          <MagnifyingGlass /> {KARAOKE_SING.stopAndMatch}
        </button>
        <button
          class={styles.cancelBtn}
          onClick={handleCancel}
          disabled={listenState() === 'processing' || listenState() === 'error'}
          data-testid="shazam-cancel"
          aria-label={KARAOKE_SONG_CARD.cancel}
          title={KARAOKE_SONG_CARD.cancel}
        >
          <X /> {KARAOKE_SONG_CARD.cancel}
        </button>
      </div>

      <Show when={listenState() === 'processing' || listenState() === 'error'}>
        <div class={styles.resultOverlay} data-testid="shazam-result-overlay">
          <div class={styles.resultCard}>
            <Show when={listenState() === 'processing'}>
              <div class={styles.spinner} />
              <p class={styles.resultText}>{KARAOKE_SING.matching}</p>
            </Show>
            <Show when={listenState() === 'error'}>
              <svg
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#f87171"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <p class={styles.resultText}>{KARAOKE_SING.trouble(trouble())}</p>
              <div class={styles.resultActions}>
                <button
                  class={styles.retryBtn}
                  onClick={handleRetry}
                  data-testid="shazam-retry-btn"
                  aria-label={KARAOKE_STAGE.tryAgain}
                  title={KARAOKE_STAGE.tryAgain}
                >
                  <RotateCcw /> {KARAOKE_STAGE.tryAgain}
                </button>
                <button
                  class={styles.resultDismiss}
                  onClick={() => {
                    setListenState('idle')
                    pitchHistory = []
                  }}
                  data-testid="shazam-dismiss-btn"
                  aria-label={KARAOKE_SONG_CARD.cancel}
                  title={KARAOKE_SONG_CARD.cancel}
                >
                  <X /> {KARAOKE_SONG_CARD.cancel}
                </button>
              </div>
            </Show>
          </div>
        </div>
      </Show>

      {/* The way to the songs view, where a song is added. A native build
          without Cloud adds none, so it draws no link: a plain conditional
          on the constants, which that build folds away with its words. */}
      {IS_NATIVE_BUILD && !KARAOKE_IMPORT ? null : (
        <button
          class={styles.uploadLink}
          onClick={() => props.onSwitchToUpload()}
          data-testid="shazam-upload-link"
          aria-label={songsLinkLabel()}
          title={songsLinkLabel()}
        >
          <FileUpload /> {songsLinkLabel()}
        </button>
      )}
    </div>
  )
}

function MicIcon() {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="22" />
    </svg>
  )
}
