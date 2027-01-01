// ============================================================
// PitchCanvas — Pitch trail and melody display canvas
// ============================================================

import type { Component } from 'solid-js'
import { createEffect, createMemo, createSignal, onCleanup, onMount, } from 'solid-js'
import { drawAbLoopOverlay, hitTestAbLoopMarker } from '@/lib/ab-loop-canvas'
import type { ArcState } from '@/lib/arc-physics'
import { BALL_RADIUS, buildPlayable, computeArcCy, computeArcEndBeat, computeBallPos, computeInitialArc, isBackwardsSeek, } from '@/lib/arc-physics'
import { AudioEngine } from '@/lib/audio-engine'
import { audioRegistry } from '@/lib/audio-registry'
import { renderScale } from '@/lib/device-tier'
import { drawChordShape, drawEffectBadge, drawSlideProgress, drawSlideShape, drawStaccatoShape, drawTremoloShape, drawTrillProgress, drawTrillShape, drawVibratoShape, } from '@/lib/effect-renderer'
import { eventBus } from '@/lib/event-bus'
import { wroteNote } from '@/lib/note-b'
import { beatToHistoryX } from '@/lib/pitch-history-window'
import type { LiveMarker } from '@/lib/pitch-plot-band'
import { labelledRows, plotBand, rowKeepsName } from '@/lib/pitch-plot-band'
import { freqToNote, gridRowsForBounds, melodyIndexAtBeat, } from '@/lib/scale-data'
import type { MidiWindow } from '@/lib/voice-window'
import { easeMidiWindow } from '@/lib/voice-window'
import { bpm, focusMode, micWaveVisible } from '@/stores'
import { colorCodeNotes, flameMode, gridLinesVisible, showAccuracyPercent, showFocusBall, showPlaybackBall, showPlayhead, } from '@/stores/settings-store'
import type { ChordType, EffectType, MelodyItem, NoteResult, PitchResult, PitchSample, ScaleDegree, } from '@/types'
import { CHORD_INTERVALS } from '@/types'

/** Short display label for each chord type (shown after the root note name). */
const CHORD_LABEL: Record<ChordType, string> = {
  power: '5',
  major: 'Maj',
  minor: 'min',
  diminished: 'dim',
  augmented: 'aug',
  sus2: 'sus2',
  sus4: 'sus4',
  octave: '8va',
}

// Click-to-play settings (GH #230)
const DOUBLE_CLICK_DELAY = 300 // ms — max gap for double-click detection
const TRILL_NOTE_PLAYS = 3 // number of note plays on double-click
const TRILL_BAR_REST = 4 // beats between each play

interface PitchCanvasProps {
  melody: () => MelodyItem[]
  scale: () => ScaleDegree[]
  totalBeats: () => number
  currentBeat: () => number
  pitchHistory: () => PitchSample[]
  currentNoteIndex: () => number
  /** All currently active note indices during polyphonic playback. */
  activeNoteIndices?: () => Set<number>
  isPlaying: () => boolean
  isPaused: () => boolean
  isScrolling: () => boolean
  targetPitch?: () => number | null
  /** Additional target pitches for chord members (polyphonic playback). */
  targetPitches?: () => number[]
  /** Live detected pitch from the mic — drives the left-anchored live pitch
   *  marker, which (unlike pitchHistory) is active whenever the mic hears a
   *  note, not only during playback. */
  livePitch?: () => PitchResult | null
  noteAccuracyMap?: () => Map<number, number>
  isRecording?: () => boolean
  getWaveform?: () => Float32Array | null
  /** Per-played-note results, in playback order. Used to color-code
   *  played notes by accuracy rating (when colorCodeNotes setting is on). */
  noteResults?: () => NoteResult[]
  /** Number of count-in beats (0 = no count-in). During count-in the
   *  canvas shifts right so the playhead sweeps through a visible runway. */
  countInBeats?: () => number
  // ── A-B loop (beats; 0 = unset) — the same signals the seek rail uses ──
  loopA?: () => number
  loopB?: () => number
  loopEnabled?: () => boolean
  /** Drag the A / B boundary on the canvas (beats). Mirror of the seek-rail
   *  markers, so both editors share App's clamp/min-gap handlers. */
  onMoveLoopA?: (beat: number) => void
  onMoveLoopB?: (beat: number) => void

  // ── The room look (native Sing room, Phase 3) ──────────────
  //
  // Four opt-in switches, each defaulting to exactly what this canvas has
  // always drawn. The web stage passes none of them and is pixel-identical;
  // the native room passes all four and gets the mock's trace over a
  // photograph. One canvas, two looks, no second renderer to keep in step.
  /**
   * Draw over whatever is behind the canvas.
   *
   * Skips every opaque thing that only makes sense on a plate of its own —
   * the stage gradient, the alternating pitch lanes, the beat ruler's bar
   * and its vertical lines — and moves the grid to the kit's own faint line
   * with the note labels on the left. Without it the room's photograph is
   * behind an opaque rectangle and might as well not be there.
   */
  transparent?: () => boolean
  /**
   * `flat` (today's green trail) or `spectrum` — the kit's horizontal
   * #58a6ff → #2dd4bf → #bc8cff gradient, round caps, and a glow that is ONE
   * wide low-alpha underpass rather than `shadowBlur`. Shadow blur is
   * per-frame work a phone pays for sixty times a second.
   */
  traceStyle?: () => 'flat' | 'spectrum'
  /**
   * `boxes` (today's note blocks) or `line` — the mock's stepped dashed
   * target, drawn over a photograph where a wall of filled boxes would bury
   * the room. `line` also drops the accuracy heatmap and the horizontal
   * target band, which are the same information in the same place.
   */
  targetStyle?: () => 'boxes' | 'line'
  /** With `targetStyle: 'line'`, burn each note's accuracy onto its own
   *  segment of the target. Off by default (owner answer 6). */
  perNoteBurn?: () => boolean
  /**
   * Stop repainting: the picture is finished and nothing behind it moves.
   *
   * The loop's own throttle cannot work this out. It keeps painting while
   * the pitch history has anything in it — which is right for a live mic and
   * wrong for a trail that was frozen two minutes ago behind an end card,
   * where it measured 56 full clears a second for a picture that never
   * changed. One final frame is drawn as this turns on, then nothing until
   * it turns off or the geometry changes.
   */
  frozen?: () => boolean
  /**
   * Pin the vertical view to these MIDI bounds instead of fitting it to the
   * melody (or, with none, the scale). A new window eases in over
   * `VIEW_EASE_MS` rather than jumping. The Sing room's free run passes its
   * two-octave voice window here (`src/lib/voice-window.ts`); null, or no
   * prop, is the fitted view every other stage has always had.
   */
  viewWindow?: () => MidiWindow | null
}

/** How long a pinned view takes to ease from one window to the next. */
const VIEW_EASE_MS = 320

/** The note the live marker names, as its plate writes it: "E4". */
function liveLabel(live: PitchResult): string {
  return `${live.noteName}${live.octave ?? ''}`
}

/** Map a per-note rating to (fill, stroke, text) triple for the
 *  played-note state. Palette intentionally matches the existing
 *  score-stat-* and accuracy-band tints (see app.css) so the practice
 *  canvas feels consistent with the rest of the UI.  */
function ratingColors(rating: NoteResult['rating']): {
  fillTop: string
  fillBottom: string
  stroke: string
  text: string
  badgeBg: string
} {
  switch (rating) {
    case 'perfect':
      return {
        fillTop: 'rgba(63,185,80,0.85)',
        fillBottom: 'rgba(40,130,55,0.7)',
        stroke: 'rgba(63,185,80,0.95)',
        text: '#b8f0c4',
        badgeBg: 'rgba(63,185,80,0.45)',
      }
    case 'excellent':
      return {
        fillTop: 'rgba(45,212,191,0.8)',
        fillBottom: 'rgba(30,150,135,0.65)',
        stroke: 'rgba(45,212,191,0.95)',
        text: '#b0f5ea',
        badgeBg: 'rgba(45,212,191,0.45)',
      }
    case 'good':
      return {
        fillTop: 'rgba(141,203,65,0.8)',
        fillBottom: 'rgba(100,150,40,0.65)',
        stroke: 'rgba(141,203,65,0.9)',
        text: '#c4ec9a',
        badgeBg: 'rgba(141,203,65,0.4)',
      }
    case 'okay':
      return {
        fillTop: 'rgba(210,153,34,0.82)',
        fillBottom: 'rgba(160,110,20,0.68)',
        stroke: 'rgba(210,153,34,0.9)',
        text: '#f0d078',
        badgeBg: 'rgba(210,153,34,0.45)',
      }
    case 'off':
    default:
      return {
        fillTop: 'rgba(248,81,73,0.82)',
        fillBottom: 'rgba(180,50,45,0.68)',
        stroke: 'rgba(248,81,73,0.95)',
        text: '#ffb0aa',
        badgeBg: 'rgba(248,81,73,0.45)',
      }
  }
}

const GLOW_RADIUS = 20

// Sliding window: show only a portion of the melody at a time so long
// melodies don't get condensed. Pattern matches beatToHistoryX.
const WINDOW_BEATS_DEFAULT = 16
const WINDOW_FILL_RATIO = 0.65
const WINDOW_MIN = 4
const WINDOW_MAX = 32
let visibleBeatWindow = WINDOW_BEATS_DEFAULT

// Extended arc state with render-only fields
interface RenderArcState extends ArcState {
  trail: { x: number; y: number; alpha: number; time: number }[]
  ballX: number
  ballY: number
}

export const PitchCanvas: Component<PitchCanvasProps> = (props) => {
  let canvasRef: HTMLCanvasElement | undefined
  let ctx: CanvasRenderingContext2D | null = null
  let animFrameId: number | null = null
  let isSeeking = false
  // Which A-B loop boundary the pointer is currently dragging on the canvas.
  let loopDrag: 'A' | 'B' | null = null
  let needsRedraw = true
  let lastPitchLength = 0
  // Last live mic frequency we drew — lets the throttled loop repaint while the
  // mic hears a pitch (even when not playing) and once more when it goes silent.
  let lastLiveFreq = 0
  let audioEngine: AudioEngine | null = null
  // Double-click detection + trill visual feedback
  let clickTimer: ReturnType<typeof setTimeout> | null = null
  const [trillActive, setTrillActive] = createSignal(false)
  const [trillNoteInfo, setTrillNoteInfo] = createSignal<{
    freq: number
    midi: number
    x: number
    y: number
  } | null>(null)
  const trillTimerIds: ReturnType<typeof setTimeout>[] = []

  // Yousician jumping-ball arc state
  const arcState: RenderArcState = {
    sx: 0,
    sy: 0,
    ex: 0,
    ey: 0,
    cy: 0,
    startBeat: 0,
    endBeat: 0,
    trail: [],
    noteIndex: -1,
    ballX: 0,
    ballY: 0,
    initialized: false,
    isRest: false,
  }
  let _prevBeat = -1

  onMount(() => {
    if (!canvasRef) return
    ctx = canvasRef.getContext('2d')
    resizeCanvas()

    // Initialize audio engine for click-to-play. init() builds an
    // AudioContext, and a browser refuses one now and then (too many in the
    // document, or none outside a gesture). Caught, that costs click-to-play
    // its sound; uncaught, it reached the window and raised the crash screen.
    audioEngine = new AudioEngine()
    audioEngine.init().catch((err: unknown) => {
      console.error('[PitchCanvas] audio init failed:', err)
    })
    audioRegistry.register(audioEngine)
    // Expose for click-to-play handlers
    ;(
      window as unknown as { pitchCanvasAudioEngine: typeof audioEngine }
    ).pitchCanvasAudioEngine = audioEngine

    // Pointer handlers: a press on an A/B loop marker starts a marker drag;
    // otherwise it scrubs the playhead (handleSeek). The marker hit-test takes
    // priority over seeking, mirroring the stem-mixer canvas.
    const onMouseDown = (e: MouseEvent) => {
      const hit = hitTestLoopMarker(e.clientX)
      if (hit) {
        loopDrag = hit
        needsRedraw = true
        return
      }
      isSeeking = true
      handleSeek(e)
    }
    const onMouseMove = (e: MouseEvent) => {
      if (loopDrag) {
        dragLoopMarker(e.clientX)
        return
      }
      if (isSeeking) {
        handleSeek(e)
        return
      }
      // Idle hover over the canvas: show the resize cursor on a marker.
      if (canvasRef !== undefined && e.target === canvasRef) {
        canvasRef.style.cursor = hitTestLoopMarker(e.clientX) ? 'ew-resize' : ''
      }
    }
    const onMouseUp = () => {
      isSeeking = false
      if (loopDrag) {
        loopDrag = null
        needsRedraw = true
      }
    }
    canvasRef.addEventListener('mousedown', onMouseDown)
    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)

    // Click-to-play: single-click plays the note, double-click plays a trill.
    const onClick = (e: MouseEvent) => {
      if (props.isPlaying() || props.isPaused()) return
      if (trillActive()) return
      if (hitTestLoopMarker(e.clientX)) return // grabbing a marker, not a note
      handleNoteSingleClick(e)
    }
    const onDblClick = (e: MouseEvent) => {
      if (props.isPlaying() || props.isPaused()) return
      if (trillActive()) return
      if (hitTestLoopMarker(e.clientX)) return
      handleNoteDoubleClick(e)
    }
    canvasRef.addEventListener('click', onClick)
    canvasRef.addEventListener('dblclick', onDblClick)

    // Ctrl+scroll to zoom visible beat window
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const step = e.deltaY > 0 ? 2 : -2
      visibleBeatWindow = Math.max(
        WINDOW_MIN,
        Math.min(WINDOW_MAX, visibleBeatWindow + step),
      )
    }
    canvasRef.addEventListener('wheel', onWheel, { passive: false })

    const ro = new ResizeObserver(() => {
      resizeCanvas()
      needsRedraw = true
    })
    ro.observe(canvasRef.parentElement!)

    startLoop()

    onCleanup(() => {
      ro.disconnect()
      canvasRef.removeEventListener('mousedown', onMouseDown)
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
      canvasRef.removeEventListener('click', onClick)
      canvasRef.removeEventListener('dblclick', onDblClick)
      canvasRef.removeEventListener('wheel', onWheel)
      if (animFrameId !== null) cancelAnimationFrame(animFrameId)
      if (clickTimer !== null) clearTimeout(clickTimer)
      trillTimerIds.forEach((id) => clearTimeout(id))
      trillTimerIds.length = 0
      setTrillActive(false)
      setTrillNoteInfo(null)
      if (audioEngine) {
        audioRegistry.unregister(audioEngine)
        audioEngine.destroy()
      }
      delete (window as unknown as { pitchCanvasAudioEngine?: unknown })
        .pitchCanvasAudioEngine
    })
  })

  // ── A-B loop window math ─────────────────────────────────────
  // The visible scrolling window as {start, beats}: the same mapping beatToX
  // uses forward (beat → x), exposed so pointer code can invert it (x → beat)
  // for scrubbing and loop-marker dragging. Called only on pointer events, so
  // the per-call object never touches the hot per-note render path.
  const getWindow = (): { start: number; beats: number } => {
    const ci = props.countInBeats?.() ?? 0
    const cBeat = props.currentBeat()
    const totalBeats = Math.max(1, props.totalBeats())
    const TRANSITION_ZONE = 0.5
    let effectiveCi = ci
    if (ci > 0) {
      if (cBeat <= -TRANSITION_ZONE) {
        effectiveCi = ci
      } else if (cBeat >= TRANSITION_ZONE) {
        effectiveCi = 0
      } else {
        const t = (cBeat + TRANSITION_ZONE) / (2 * TRANSITION_ZONE)
        const eased = 1 - Math.pow(1 - t, 3)
        effectiveCi = ci * (1 - eased)
      }
    }
    const rangeStart = -effectiveCi
    const rangeBeats = totalBeats - rangeStart
    if (!props.isScrolling() || rangeBeats <= visibleBeatWindow) {
      return { start: rangeStart, beats: Math.max(1, rangeBeats) }
    }
    const windowBeats = Math.min(visibleBeatWindow, rangeBeats)
    let windowStart = cBeat - windowBeats * WINDOW_FILL_RATIO
    windowStart = Math.max(
      rangeStart,
      Math.min(windowStart, totalBeats - windowBeats),
    )
    return { start: windowStart, beats: windowBeats }
  }

  /** Invert beatToX: map a clientX pixel to a beat in the visible window. */
  const beatFromClientX = (clientX: number): number => {
    if (!canvasRef) return 0
    const rect = canvasRef.getBoundingClientRect()
    const w = canvasRef.clientWidth
    if (w <= 0) return 0
    const { start, beats } = getWindow()
    return ((clientX - rect.left) / w) * beats + start
  }

  /** Hit-test the A/B loop boundaries — returns the grabbed marker, or null.
   *  Uses beatToX so it matches exactly where the markers are drawn. */
  const hitTestLoopMarker = (clientX: number): 'A' | 'B' | null => {
    if (!canvasRef) return null
    const a = props.loopA?.() ?? 0
    const b = props.loopB?.() ?? 0
    if (a <= 0 && b <= 0) return null
    const rect = canvasRef.getBoundingClientRect()
    const w = canvasRef.clientWidth
    if (w <= 0) return null
    return hitTestAbLoopMarker(clientX - rect.left, a, b, (beat) =>
      beatToX(beat, w),
    )
  }

  /** Live-drag the grabbed loop boundary; reuses App's clamp handlers so the
   *  min-gap rules match the seek-rail markers exactly. */
  const dragLoopMarker = (clientX: number): void => {
    if (loopDrag === null) return
    const beat = beatFromClientX(clientX)
    if (loopDrag === 'A') props.onMoveLoopA?.(beat)
    else props.onMoveLoopB?.(beat)
    needsRedraw = true
  }

  /**
   * Click-to-seek inside the practice canvas.
   *
   * Behavior decisions (per user feedback):
   *   - SEEK IS DISABLED while playback is actively running.
   *     Reason: clicking during a live run made the playhead jump and
   *     fight with the playback timer (RAF kept advancing the runtime's
   *     internal clock while the seek snapped to a different beat),
   *     producing a visible 50-ish-px lurch. For now the simplest UX
   *     is "no seek while playing"; a smooth scrub will be re-added
   *     later as a follow-up.
   *   - SEEK IS ALLOWED while paused or stopped.
   *
   * Coordinate math: e.clientX - canvas.getBoundingClientRect().left
   * gives pixel position relative to the canvas's top-left corner.
   * Divided by canvasRef.clientWidth produces a normalized 0..1 value
   * which we multiply by totalBeats. There is no padding on
   * #canvas-container or the canvas itself, so this maps 1:1 to the
   * playhead overlay's `left: percentage%` positioning.
   */
  const handleSeek = (e: MouseEvent) => {
    if (!canvasRef) return
    // Allow seek while either playing OR paused — the PlaybackRuntime's
    // seekTo is now state-aware (rebases playStartTime instead of
    // restarting from beat 0), so the visible jump from the old
    // implementation is gone. While stopped we still do nothing
    // (no playhead to drag).
    if (!props.isPlaying() && !props.isPaused()) return
    const w = canvasRef.clientWidth
    if (w <= 0) return
    const seekBeat = Math.max(
      0,
      Math.min(props.totalBeats(), beatFromClientX(e.clientX)),
    )
    eventBus.dispatch('pitchperfect:seekToBeat', { beat: seekBeat })
  }

  /**
   * Resolve note info from a click event on the canvas.
   * Returns null when the click is outside the scale area.
   */
  const resolveNoteFromClick = (
    e: MouseEvent,
  ): {
    freq: number
    midi: number
    x: number
    y: number
    durationBeats: number
    effectType?: EffectType
    vibratoAmplitude?: number
    slideInterval?: number
  } | null => {
    if (!canvasRef) return null

    const rect = canvasRef.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const w = canvasRef.clientWidth
    const h = canvasRef.clientHeight

    const totalBeats = props.totalBeats()
    const beat = Math.max(0, Math.min(totalBeats, (x / w) * totalBeats))

    const scale = props.scale()
    const scaleY = h - 20
    const noteIndex = Math.floor(y / (scaleY / (scale.length - 1)))

    if (noteIndex < 0 || noteIndex >= scale.length) return null

    const clickedNote = scale[noteIndex]
    const melody = props.melody()
    const melodyNoteIndex = melodyIndexAtBeat(melody, beat)
    let durationBeats = 0.25
    let effectType: EffectType | undefined
    let vibratoAmplitude: number | undefined
    let slideInterval: number | undefined
    if (melodyNoteIndex >= 0 && melody[melodyNoteIndex] !== undefined) {
      const item = melody[melodyNoteIndex]
      durationBeats = item.duration
      effectType = item.effectType
      vibratoAmplitude = item.vibratoAmplitude
      slideInterval = item.slideInterval
    }

    return {
      freq: clickedNote.freq,
      midi: clickedNote.midi,
      x,
      y,
      durationBeats,
      effectType,
      vibratoAmplitude,
      slideInterval,
    }
  }

  /**
   * Single click — play the note once.
   * Delayed by DOUBLE_CLICK_DELAY so a fast second click (double-click)
   * can cancel it in favor of a trill.
   */
  const handleNoteSingleClick = (e: MouseEvent): void => {
    const info = resolveNoteFromClick(e)
    if (!info) return

    // Cancel any pending single-click timer
    if (clickTimer !== null) {
      clearTimeout(clickTimer)
      clickTimer = null
    }

    // Delay single-note playback to give double-click a chance
    clickTimer = setTimeout(() => {
      clickTimer = null
      if (!trillActive()) {
        playNoteFrequency(
          info.freq,
          info.durationBeats,
          info.effectType,
          info.vibratoAmplitude,
          info.slideInterval,
        )
      }
    }, DOUBLE_CLICK_DELAY)
  }

  /**
   * Double click — play the note 3 times with 1 bar rest between each.
   * Blocks further clicks and shows a visual indicator while playing.
   */
  const handleNoteDoubleClick = (e: MouseEvent): void => {
    // Cancel any pending single-click
    if (clickTimer !== null) {
      clearTimeout(clickTimer)
      clickTimer = null
    }

    const info = resolveNoteFromClick(e)
    if (!info) return

    setTrillNoteInfo({ freq: info.freq, midi: info.midi, x: info.x, y: info.y })
    setTrillActive(true)
    playNoteTrill(
      info.freq,
      info.durationBeats,
      info.effectType,
      info.vibratoAmplitude,
      info.slideInterval,
    )
  }

  /**
   * Play a single note at the given frequency with specified duration.
   */
  const playNoteFrequency = (
    freq: number,
    durationBeats: number = 0.25,
    effectType?: string,
    vibratoAmplitude?: number,
    slideInterval?: number,
  ): void => {
    const engine = (
      window as unknown as {
        pitchCanvasAudioEngine?: {
          playNote: (
            freq: number,
            durationMs: number,
            effectType?: string,
            _targetFreq?: number,
            vibratoAmplitude?: number,
          ) => void
        }
      }
    ).pitchCanvasAudioEngine

    if (!engine?.playNote) return

    const targetFreq =
      slideInterval !== undefined
        ? freq * Math.pow(2, slideInterval / 12)
        : undefined

    const beatDurationMs = 60000 / bpm()
    engine.playNote(
      freq,
      durationBeats * beatDurationMs,
      effectType,
      targetFreq,
      vibratoAmplitude,
    )
  }

  /**
   * Plays a trill: plays the note 3 times with ~1 bar rest between each.
   * Called on double-click.
   */
  const playNoteTrill = (
    freq: number,
    durationBeats: number = 0.25,
    effectType?: string,
    vibratoAmplitude?: number,
    slideInterval?: number,
  ): void => {
    const engine = (
      window as unknown as {
        pitchCanvasAudioEngine?: {
          playNote: (
            freq: number,
            durationMs: number,
            effectType?: string,
            _targetFreq?: number,
            vibratoAmplitude?: number,
          ) => void
        }
      }
    ).pitchCanvasAudioEngine

    if (!engine?.playNote) return

    const targetFreq =
      slideInterval !== undefined
        ? freq * Math.pow(2, slideInterval / 12)
        : undefined

    const beatDurationMs = 60000 / bpm()

    // First play immediately
    engine.playNote(
      freq,
      durationBeats * beatDurationMs,
      effectType,
      targetFreq,
      vibratoAmplitude,
    )

    // Play remaining notes with 1 bar rest between each
    for (let i = 1; i < TRILL_NOTE_PLAYS; i++) {
      const delay = TRILL_BAR_REST * beatDurationMs
      const tid = setTimeout(() => {
        engine.playNote(
          freq,
          durationBeats * beatDurationMs,
          effectType,
          targetFreq,
          vibratoAmplitude,
        )
      }, delay * i)
      trillTimerIds.push(tid)
    }

    // Clear trill active state and visual indicator after all plays complete
    const totalDuration = TRILL_NOTE_PLAYS * TRILL_BAR_REST * beatDurationMs
    const endTid = setTimeout(() => {
      setTrillActive(false)
      setTrillNoteInfo(null)
    }, totalDuration)
    trillTimerIds.push(endTid)
  }

  const resizeCanvas = () => {
    if (!canvasRef) return
    const dpr = renderScale()
    const w = canvasRef.parentElement!.clientWidth
    const h = canvasRef.parentElement!.clientHeight
    canvasRef.width = w * dpr
    canvasRef.height = h * dpr
    canvasRef.style.width = `${w}px`
    canvasRef.style.height = `${h}px`
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)

    // Force arc physics to re-evaluate physical coordinates so it doesn't land on the lower/wrong edge due to a stale `h` value!
    arcState.initialized = false
  }

  // Every flip of `frozen` owes one frame: the one that freezes the picture,
  // and the one that shows what changed while it was still.
  createEffect(() => {
    props.frozen?.()
    needsRedraw = true
  })

  const startLoop = () => {
    const loop = (ts: number) => {
      updateArc(ts)

      // Throttle: only redraw when something changed. Reduces idle
      // GPU usage from constant 60fps to near-zero when paused.
      const playing = props.isPlaying?.() ?? false
      const paused = props.isPaused?.() ?? false
      const hasMicData = (props.pitchHistory?.()?.length ?? 0) > 0
      const pitchLen = props.pitchHistory?.()?.length ?? 0
      // Live mic pitch: keep repainting while the mic hears a note (so the
      // left-anchored live marker tracks in real time, even when not playing),
      // and force one final repaint when it falls silent to clear the marker.
      const liveFreq = props.livePitch?.()?.frequency ?? 0

      // Frozen: draw the one frame that owes itself and then idle. Kept
      // above every other test, because `hasMicData` alone is true forever
      // once a trail exists and would repaint a still picture at 60 Hz.
      if (props.frozen?.() === true) {
        if (needsRedraw) {
          draw()
          needsRedraw = false
          lastPitchLength = pitchLen
          lastLiveFreq = liveFreq
        }
        animFrameId = requestAnimationFrame(loop)
        return
      }

      if (
        needsRedraw ||
        playing ||
        paused ||
        hasMicData ||
        isSeeking ||
        viewEasing(ts) ||
        pitchLen !== lastPitchLength ||
        liveFreq > 0 ||
        liveFreq !== lastLiveFreq
      ) {
        draw()
        needsRedraw = false
        lastPitchLength = pitchLen
        lastLiveFreq = liveFreq
      }

      animFrameId = requestAnimationFrame(loop)
    }
    animFrameId = requestAnimationFrame(loop)
  }

  // updateArc runs once per RAF frame — building the playable list there
  // (copy + sort + wrap of every melody item) made each frame O(n log n)
  // with ~2n allocations, which froze the canvas on 10k-note MIDI imports.
  // Rebuild only when the melody actually changes.
  const playableNotes = createMemo(() => buildPlayable(props.melody()))

  // Quadratic Bezier arc physics — call once per RAF frame
  const updateArc = (now: number) => {
    const beat = props.currentBeat()
    if (!props.isPlaying?.() || props.isPaused?.()) return
    // Count-in arc: ball sweeps from left edge toward first note
    // so the user sees time passing during the count-in runway.
    if (!canvasRef) return
    const h = canvasRef.clientHeight
    const boxHalf = 11

    const playable = playableNotes()
    if (playable.length === 0) return

    // ---- Initial arc: find correct note for current beat ----------
    if (!arcState.initialized) {
      // Find which playable note covers the current beat position.
      // Walk backwards so we pick the note whose startBeat <= beat.
      let startIdx = 0
      for (let i = playable.length - 1; i >= 0; i--) {
        if (beat >= playable[i].item.startBeat) {
          startIdx = i
          break
        }
      }
      const first = playable[startIdx].item
      const topY = freqToY(first.note.freq, h) - boxHalf

      if (beat < 0) {
        // Count-in arc: sweep from left edge toward first note.
        // sx/ex are beat-space (mapped to pixels via beatToX at render).
        const ci = props.countInBeats?.() ?? 1
        Object.assign(arcState, {
          sx: -ci,
          sy: topY,
          ex: first.startBeat + first.duration,
          ey: topY,
          cy: topY - 100,
          startBeat: -ci,
          endBeat: first.startBeat + first.duration,
          trail: [],
          initialized: true,
          noteIndex: startIdx,
          isRest: false,
        })
      } else {
        const initStartBeat = Math.max(0, first.startBeat - 0.5)
        const init = computeInitialArc(
          { startBeat: first.startBeat, duration: first.duration },
          initStartBeat,
          topY,
        )
        Object.assign(arcState, init, {
          trail: [],
          initialized: true,
          noteIndex: startIdx,
        })
      }
      _prevBeat = beat
      return
    }

    // ---- Backwards seek: detect when playhead jumps backwards -------
    if (isBackwardsSeek(beat, _prevBeat)) {
      arcState.initialized = false
      _prevBeat = beat
      return
    }
    _prevBeat = beat

    // ---- Guard: ensure current note index is valid ------------------
    const curItem = playable[arcState.noteIndex]?.item
    if (curItem === undefined) {
      arcState.initialized = false
      return
    }
    // ---- Advance when the current arc has finished ------------------
    if (beat >= arcState.endBeat) {
      // Skip notes that share the same start beat as a note we just
      // visited — pick one and don't rapid-fire through the others.
      const SKIP_EPSILON = 0.001
      const prevNoteStart = playable[arcState.noteIndex]?.item.startBeat ?? -1
      let nextIdx = arcState.noteIndex + 1
      while (
        nextIdx < playable.length &&
        Math.abs(playable[nextIdx].item.startBeat - prevNoteStart) <
          SKIP_EPSILON
      ) {
        nextIdx++
      }
      // Skip notes whose end beat has already completely passed relative
      // to the arc we're leaving. Compare against arcState.endBeat (the
      // departing note's end), not the current sample beat, so notes that
      // end at the same beat aren't skipped when floating-point precision
      // causes the advance to fire a sample late.
      while (
        nextIdx < playable.length &&
        playable[nextIdx].item.startBeat + playable[nextIdx].item.duration <
          arcState.endBeat - 0.001
      ) {
        nextIdx++
      }

      if (nextIdx < playable.length) {
        const nextItem = playable[nextIdx].item
        const next: { startBeat: number; duration: number } = {
          startBeat: nextItem.startBeat,
          duration: nextItem.duration,
        }

        const src = computeBallPos(beat, arcState)
        let targetY = h / 2
        if (
          nextItem.isRest !== true &&
          nextItem.note !== undefined &&
          nextItem.note !== null &&
          typeof nextItem.note.freq === 'number' &&
          nextItem.note.freq > 0
        ) {
          targetY = freqToY(nextItem.note.freq, h) - boxHalf
        }

        arcState.noteIndex = nextIdx
        arcState.sx = beat
        arcState.sy = src.y
        // Target top-right corner of the next note (beat-space).
        arcState.ex = next.startBeat + next.duration
        arcState.ey = targetY
        arcState.cy = computeArcCy(src.y, targetY, bpm())
        arcState.startBeat = beat
        arcState.endBeat = computeArcEndBeat(next)
        arcState.isRest = nextItem.isRest === true

        if (arcState.endBeat <= arcState.startBeat) {
          arcState.endBeat = arcState.startBeat + 0.5
        }

        arcState.trail = []
      } else {
        // No more notes — reset so we can re-init if melody changes.
        arcState.initialized = false
      }
    }

    // ---- Trail buffer -----------------------------------------------
    if (arcState.startBeat < arcState.endBeat) {
      const t = Math.max(
        0,
        Math.min(
          1,
          (beat - arcState.startBeat) / (arcState.endBeat - arcState.startBeat),
        ),
      )
      if (t > 0 && t < 1) {
        const pos = computeBallPos(beat, arcState)
        arcState.trail.push({ x: pos.beatX, y: pos.y, alpha: 0.6, time: now })
      }
      arcState.trail = arcState.trail.filter((pt) => now - pt.time < 80)
    }
  }

  const fittedBounds = createMemo(() => {
    const scale = props.scale()
    const melody = props.melody()

    // Fit the view to the MELODY's own notes (which already reflect the
    // active key/scale/custom-scale), not the full scale grid — the scale
    // often spans two octaves, which is what made the view over-wide. Fall
    // back to the scale range only when no melody is loaded.
    let notesMidi: number[] = []
    for (const item of melody) {
      if (
        item.isRest !== true &&
        item.note !== undefined &&
        item.note !== null &&
        item.note.midi !== undefined
      ) {
        notesMidi.push(item.note.midi)
      }
    }
    if (notesMidi.length === 0) {
      for (const note of scale) {
        if (note.midi) notesMidi.push(note.midi)
      }
    }
    if (notesMidi.length === 0) notesMidi = [60] // fallback C4

    let minMidi = Math.min(...notesMidi)
    let maxMidi = Math.max(...notesMidi)

    // Minimum visible span: keep short / single-note melodies from
    // over-zooming, but otherwise fit tightly to the melody. (Was 24 = two
    // octaves, which left the view far wider than most melodies need.)
    const MIN_SPAN = 14
    if (maxMidi - minMidi < MIN_SPAN) {
      const diff = MIN_SPAN - (maxMidi - minMidi)
      minMidi -= Math.floor(diff / 2)
      maxMidi += Math.ceil(diff / 2)
    }

    // Absolute constraints: C1 (24) to C7 (96) max view
    const VIEW_MIN = 24
    const VIEW_MAX = 96

    // Add small padding (e.g., 2 semitones) so notes aren't flush against the absolute edge of the window
    const viewMin = Math.max(VIEW_MIN, minMidi - 2)
    const viewMax = Math.min(VIEW_MAX, maxMidi + 2)

    return { minMidi: viewMin, maxMidi: viewMax }
  })

  // ── A pinned view, eased ─────────────────────────────────────
  //
  // Synced lazily, wherever the bounds are read, rather than in an effect:
  // an effect can run after the draw that first sees the new window, and
  // that frame would paint the old one. Plain variables, not signals, because
  // the ease is per-frame state and the draw effect already tracks the prop.
  let viewFrom: MidiWindow | null = null
  let viewTo: MidiWindow | null = null
  let viewEaseStart = Number.NEGATIVE_INFINITY
  const reducedMotion = (): boolean =>
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true

  const pinnedViewAt = (now: number): MidiWindow | null => {
    const target = props.viewWindow?.() ?? null
    if (target === null) {
      viewFrom = null
      viewTo = null
      return null
    }
    if (viewTo === null || viewFrom === null) {
      viewFrom = target
      viewTo = target
      viewEaseStart = Number.NEGATIVE_INFINITY
    } else if (
      target.minMidi !== viewTo.minMidi ||
      target.maxMidi !== viewTo.maxMidi
    ) {
      // From wherever the view is NOW, so a move during a move does not jump.
      viewFrom = easeMidiWindow(viewFrom, viewTo, easeProgress(now))
      viewTo = target
      viewEaseStart = reducedMotion() ? Number.NEGATIVE_INFINITY : now
      needsRedraw = true
    }
    const progress = easeProgress(now)
    // Settled: the target itself. Every point of the trail reads this, so the
    // common case must not build an object per call.
    return progress >= 1 ? viewTo : easeMidiWindow(viewFrom, viewTo, progress)
  }

  const easeProgress = (now: number): number =>
    (now - viewEaseStart) / VIEW_EASE_MS

  /** A pinned view still moving: the loop owes it a frame. */
  const viewEasing = (now: number): boolean =>
    viewTo !== null && easeProgress(now) < 1

  const verticalBounds = (): MidiWindow =>
    pinnedViewAt(performance.now()) ?? fittedBounds()

  const freqToY = (freq: number, h: number): number => {
    if (!Number.isFinite(freq) || freq <= 0) return h / 2
    const bounds = verticalBounds()
    const midi = 69 + 12 * Math.log2(freq / 440)
    const pct =
      (midi - bounds.minMidi) / Math.max(1, bounds.maxMidi - bounds.minMidi)
    // Reserve vertical bands so notes clear the stage's overlays: more at the
    // bottom for the control bar / bar-counter, a little at the top for the
    // (now compact) status chip + accuracy HUD. Over a room neither is on the
    // canvas, and a short one (a phone on its side) gives the view the height.
    const band = plotBand(h, props.transparent?.() === true)
    const usableH = Math.max(1, h - band.top - band.bottom)
    const y = h - band.bottom - pct * usableH
    return Number.isFinite(y) ? y : h / 2
  }

  const beatToX = (beat: number, w: number): number => {
    if (!Number.isFinite(beat) || !Number.isFinite(w)) return 0
    const ci = props.countInBeats?.() ?? 0
    const cBeat = props.currentBeat()
    const totalBeats = Math.max(1, props.totalBeats())

    // Smooth count-in transition: when beat crosses from negative to
    // positive, ease the count-in offset from ci down to 0 so notes
    // glide from their shifted positions to their final positions
    // instead of snapping.  After the transition zone the count-in
    // runway is gone and the full range is [0, totalBeats].
    const TRANSITION_ZONE = 0.5
    let effectiveCi = ci
    if (ci > 0) {
      if (cBeat <= -TRANSITION_ZONE) {
        effectiveCi = ci
      } else if (cBeat >= TRANSITION_ZONE) {
        effectiveCi = 0
      } else {
        const t = (cBeat + TRANSITION_ZONE) / (2 * TRANSITION_ZONE)
        const eased = 1 - Math.pow(1 - t, 3) // easeOutCubic
        effectiveCi = ci * (1 - eased)
      }
    }

    // During count-in the range includes the negative runway; after
    // the transition the range is simply [0, totalBeats].
    const rangeStart = -effectiveCi
    const rangeBeats = totalBeats - rangeStart

    // When the full range fits, or scrolling is disabled, show everything.
    const windowBeats = Math.min(visibleBeatWindow, rangeBeats)
    if (!props.isScrolling() || rangeBeats <= visibleBeatWindow) {
      const x = ((beat - rangeStart) / Math.max(1, rangeBeats)) * w
      return Number.isFinite(x) ? x : 0
    }

    // Sliding window: scroll with the playhead at 65% fill ratio.
    let windowStart = cBeat - windowBeats * WINDOW_FILL_RATIO
    windowStart = Math.max(
      rangeStart,
      Math.min(windowStart, totalBeats - windowBeats),
    )
    const x = ((beat - windowStart) / windowBeats) * w
    return Number.isFinite(x) ? x : 0
  }

  const drawAccuracyHeatmap = (h: number) => {
    const accuracyMap = props.noteAccuracyMap?.()
    if (!accuracyMap || accuracyMap.size === 0) return

    const scale = props.scale()
    for (const note of scale) {
      const acc = accuracyMap.get(note.midi)
      if (acc === undefined) continue
      const y = freqToY(note.freq, h)

      let color: string
      if (acc >= 90) color = 'rgba(63,185,80,0.12)'
      else if (acc >= 75) color = 'rgba(141,203,65,0.10)'
      else if (acc >= 60) color = 'rgba(219,175,0,0.10)'
      else if (acc >= 40) color = 'rgba(219,120,0,0.10)'
      else color = 'rgba(219,50,50,0.10)'

      ctx!.fillStyle = color
      ctx!.fillRect(0, y - 16, ctx!.canvas.clientWidth, 32)
    }
  }

  const drawOneTargetLine = (target: number, h: number, isPrimary: boolean) => {
    const ty = freqToY(target, h)

    const centsBand = 0.1
    const freqLow = target / Math.pow(2, centsBand / 1200)
    const freqHigh = target * Math.pow(2, centsBand / 1200)
    const yLow = freqToY(freqLow, h)
    const yHigh = freqToY(freqHigh, h)

    ctx!.fillStyle = isPrimary
      ? 'rgba(88,166,255,0.08)'
      : 'rgba(88,166,255,0.04)'
    ctx!.fillRect(0, yHigh, ctx!.canvas.clientWidth, yLow - yHigh)

    ctx!.strokeStyle = isPrimary
      ? 'rgba(88,166,255,0.5)'
      : 'rgba(88,166,255,0.25)'
    ctx!.lineWidth = isPrimary ? 2 : 1
    ctx!.setLineDash(isPrimary ? [6, 4] : [3, 6])
    ctx!.beginPath()
    ctx!.moveTo(0, ty)
    ctx!.lineTo(ctx!.canvas.clientWidth, ty)
    ctx!.stroke()
    ctx!.setLineDash([])

    if (isPrimary) {
      ctx!.fillStyle = '#58a6ff'
      ctx!.font = 'bold 10px sans-serif'
      ctx!.textAlign = 'left'
      ctx!.textBaseline = 'middle'
      const label = `♪ ${Math.round(target)} Hz`
      ctx!.fillText(label, 8, ty)
    }
  }

  const drawTargetPitch = (h: number) => {
    const target = props.targetPitch?.()
    if (target != null && target > 0) {
      drawOneTargetLine(target, h, true)
    }

    const extraPitches = props.targetPitches?.()
    if (extraPitches) {
      for (const freq of extraPitches) {
        if (freq > 0 && freq !== target) {
          drawOneTargetLine(freq, h, false)
        }
      }
    }
  }

  /**
   * The mock's target: one dashed horizontal segment per note, stepping.
   *
   * Everything the note boxes say about WHERE to sing, and nothing they say
   * about anything else. Over a photograph a wall of filled blocks is the
   * room gone; a dashed line at 28% is a guide you can see through.
   *
   * `perNoteBurn` paints the result back onto the segment that earned it —
   * off by default, and the only per-note read the room offers during a run.
   */
  const drawSteppedTarget = (w: number, h: number) => {
    if (!ctx) return
    const melody = props.melody()
    if (melody.length === 0) return
    const burn = props.perNoteBurn?.() === true
    const results = burn ? props.noteResults?.() : undefined

    ctx.save()
    ctx.lineCap = 'round'

    ctx.strokeStyle = 'rgba(230,237,243,0.28)'
    ctx.lineWidth = 2
    ctx.setLineDash([2, 6])
    ctx.beginPath()
    let resultIndex = 0
    const burned: { x1: number; x2: number; y: number; stroke: string }[] = []
    for (const item of melody) {
      if (item.isRest === true) continue
      const index = resultIndex++
      const x1 = beatToX(item.startBeat, w)
      const x2 = beatToX(item.startBeat + item.duration, w)
      if (x2 < 0 || x1 > w) continue
      const y = freqToY(item.note.freq, h)
      const left = Math.max(0, x1)
      const right = Math.min(w, x2)
      if (right <= left) continue
      ctx.moveTo(left, y)
      ctx.lineTo(right, y)
      const record = results?.[index]
      if (record !== undefined) {
        burned.push({
          x1: left,
          x2: right,
          y,
          stroke: ratingColors(record.rating).stroke,
        })
      }
    }
    ctx.stroke()
    ctx.setLineDash([])

    for (const segment of burned) {
      ctx.strokeStyle = segment.stroke
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(segment.x1, segment.y)
      ctx.lineTo(segment.x2, segment.y)
      ctx.stroke()
    }
    ctx.restore()
  }

  // A-B loop boundaries drawn straight on the note canvas — vertical markers
  // positioned by beat within the visible scrolling window (via beatToX), with
  // a subtle region fill between them. Shared draw helper (see ab-loop-canvas).
  const drawLoopOverlay = (w: number, h: number) => {
    if (!ctx) return
    drawAbLoopOverlay(ctx, {
      a: props.loopA?.() ?? 0,
      b: props.loopB?.() ?? 0,
      enabled: props.loopEnabled?.() ?? false,
      posOf: (beat) => beatToX(beat, w),
      orientation: 'vertical',
      crossExtent: h,
      clipMin: 0,
      clipMax: w,
      flag: 'pill',
    })
  }

  const draw = () => {
    if (!ctx || !canvasRef) return
    const w = canvasRef.clientWidth
    const h = canvasRef.clientHeight

    ctx.clearRect(0, 0, w, h)
    // The one line that decides whether a room is visible behind this canvas.
    const overRoom = props.transparent?.() === true
    const spectrum = props.traceStyle?.() === 'spectrum'
    const steppedTarget = props.targetStyle?.() === 'line'
    if (!overRoom) {
      const stageGradient = ctx.createLinearGradient(0, 0, 0, h)
      stageGradient.addColorStop(0, '#111927')
      stageGradient.addColorStop(0.52, '#0d141f')
      stageGradient.addColorStop(1, '#0a1019')
      ctx.fillStyle = stageGradient
      ctx.fillRect(0, 0, w, h)
    }

    ctx.save()
    // Sliding window translation is handled per-element via beatToX.
    // Do not apply a global translation here, as it conflicts with beatToX
    // and causes immediate scrolling instead of respecting WINDOW_FILL_RATIO.

    const scale = props.scale()
    const melody = props.melody()

    // Rows for lanes, gridlines and labels: the scale's pitch classes
    // extended across the whole melody-fitted view. Iterating the built
    // scale directly left any part of the view outside its octave window —
    // e.g. a G4 melody over a C3 grid — without lines or labels.
    const bounds = verticalBounds()
    const gridRows = gridRowsForBounds(scale, bounds.minMidi, bounds.maxMidi)

    // Quiet pitch lanes give the stage the same technical, editable feel as
    // the vocal-cleanup view without competing with notes or live feedback.
    const laneYs = gridRows
      .map((note) => freqToY(note.freq, h))
      .sort((a, b) => a - b)
    for (let i = 0; overRoom === false && i < laneYs.length; i++) {
      const y = laneYs[i]
      const top = i === 0 ? 0 : (laneYs[i - 1] + y) / 2
      const bottom = i === laneYs.length - 1 ? h : (y + laneYs[i + 1]) / 2
      ctx.fillStyle =
        i % 2 === 0 ? 'rgba(88,166,255,0.018)' : 'rgba(255,255,255,0.008)'
      ctx.fillRect(0, top, w, Math.max(0, bottom - top))
    }

    if (props.getWaveform) {
      if (micWaveVisible()) {
        const waveform = props.getWaveform()
        if (waveform && waveform.length > 0) {
          ctx.save()
          ctx.strokeStyle = 'rgba(219,112,219,0.6)'
          ctx.lineWidth = 1.5
          ctx.beginPath()
          const step = Math.max(1, Math.floor(waveform.length / w))
          for (let i = 0; i < w; i++) {
            const sampleIdx = i * step
            const sample = waveform[sampleIdx] ?? 0
            const y = h / 2 + sample * (h / 2) * 0.8
            if (i === 0) ctx.moveTo(i, y)
            else ctx.lineTo(i, y)
          }
          ctx.stroke()

          ctx.fillStyle = 'rgba(219,112,219,0.08)'
          ctx.beginPath()
          for (let i = 0; i < w; i++) {
            const sampleIdx = i * step
            const sample = waveform[sampleIdx] ?? 0
            const y = h / 2 + sample * (h / 2) * 0.8
            if (i === 0) ctx.moveTo(i, h / 2)
            else ctx.lineTo(i, y)
          }
          for (let i = w - 1; i >= 0; i--) {
            const sampleIdx = i * step
            const sample = waveform[sampleIdx] ?? 0
            const y = h / 2 - sample * (h / 2) * 0.8
            ctx.lineTo(i, y)
          }
          ctx.closePath()
          ctx.fill()
          ctx.restore()
        }
      }
    }

    // Wide views (large imports) and short room canvases produce more rows
    // than labels fit; thin the labels, never the lines.
    const rowYs = gridRows.map((note) => freqToY(note.freq, h))
    const labelled = labelledRows(rowYs, plotBand(h, overRoom))
    const voice = props.livePitch?.()
    const marker: LiveMarker | null =
      overRoom && voice && voice.frequency > 0
        ? { y: freqToY(voice.frequency, h), label: liveLabel(voice) }
        : null
    for (let i = 0; i < gridRows.length; i++) {
      const note = gridRows[i]
      const y = rowYs[i]

      if (gridLinesVisible()) {
        // The kit's own grid value over a room; the stage's own otherwise.
        ctx.strokeStyle = overRoom
          ? 'rgba(230,237,243,0.08)'
          : 'rgba(91,111,139,0.3)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }

      if (labelled[i]) {
        wroteNote(canvasRef, note.name)
        if (overRoom) {
          // Left, as every trace in the mock has them: the newest pixels of
          // the line are on the right, and that is where the shell's corner
          // chip already is.
          const name = `${note.name}${note.octave}`
          if (!rowKeepsName(y, name, marker)) continue
          ctx.fillStyle = 'rgba(230,237,243,0.55)'
          ctx.font = '500 10px ui-monospace, SFMono-Regular, Menlo, monospace'
          ctx.textAlign = 'left'
          ctx.fillText(name, 4, y - 3)
        } else {
          ctx.fillStyle = 'rgba(172,188,208,0.58)'
          ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace'
          ctx.textAlign = 'right'
          ctx.fillText(note.name + note.octave, w - 6, y - 3)
        }
      }
    }

    if (steppedTarget) {
      // The stepped line IS the target; the band and the heatmap are the
      // same information painted over the room a second time.
      drawSteppedTarget(w, h)
    } else {
      drawAccuracyHeatmap(h)
      drawTargetPitch(h)
    }

    // Dense scenes (large MIDI imports put hundreds of notes in the visible
    // window at once) drop the per-note gradient/label treatment below —
    // it costs several ms per frame at that count and reads as noise anyway.
    let visibleCount = 0
    for (let j = 0; j < melody.length; j++) {
      const it = melody[j]
      if (
        beatToX(it.startBeat + it.duration, w) >= -40 &&
        beatToX(it.startBeat, w) <= w + 40
      ) {
        visibleCount++
      }
    }
    const dense = visibleCount > 120

    let playableResultIndex = 0
    for (let j = 0; steppedTarget === false && j < melody.length; j++) {
      const item = melody[j]
      const x1 = beatToX(item.startBeat, w)
      const x2 = beatToX(item.startBeat + item.duration, w)
      // Off-screen cull: with imported songs (10k+ notes) the canvas path
      // work per note dominates the frame budget — only visible notes pay
      // it. Non-rest items still consume their result index so the
      // played-note coloring stays aligned with noteResults.
      if (x2 < -40 || x1 > w + 40) {
        if (item.isRest !== true) playableResultIndex++
        continue
      }
      const bw = x2 - x1
      const y = freqToY(item.note.freq, h)
      if (item.isRest === true) {
        if (bw > 2) {
          const boxH = 18
          ctx.beginPath()
          ctx.roundRect(x1, h / 2 - boxH / 2, bw, boxH, 6)
          ctx.fillStyle = 'rgba(139,148,158,0.18)'
          ctx.fill()
          ctx.strokeStyle = 'rgba(139,148,158,0.55)'
          ctx.setLineDash([5, 4])
          ctx.lineWidth = 1.25
          ctx.stroke()
          ctx.setLineDash([])
          if (bw >= 22) {
            ctx.fillStyle = 'rgba(201,209,217,0.75)'
            ctx.font = 'bold 11px sans-serif'
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillText('rest', x1 + bw / 2, h / 2)
            ctx.textBaseline = 'alphabetic'
          }
        }
        continue
      }
      const resultIndex = playableResultIndex++
      const activeSet = props.activeNoteIndices?.()
      const isActive =
        props.isPlaying() &&
        (activeSet ? activeSet.has(j) : j === props.currentNoteIndex()) &&
        !props.isPaused()

      // Whether this note has already been played in the current run.
      //
      // v3 decision: "played" is determined by the existence of a
      // noteResults entry at index j, NOT by isPlaying(). This way the
      // color-coded review of a finished run persists after Stop or
      // Once-mode complete — the user can see their colored history
      // until they hit Play again (which clears noteResults at the
      // start of a fresh run).
      //
      // We still gate by `j !== currentNoteIndex` so the active note
      // (the one currently being sung) keeps its blue "active" tint
      // instead of immediately snapping to the played-state color.
      const playedRecord = props.noteResults?.()[resultIndex]
      const isPlayed = playedRecord != null && !isActive

      if (bw > 2) {
        const boxH = 22
        const boxHalf = boxH / 2

        let isOffscreen = false
        let renderY = y
        if (renderY - boxHalf < 0) {
          renderY = boxHalf + 2
          isOffscreen = true
        } else if (renderY + boxHalf > h) {
          renderY = h - boxHalf - 2
          isOffscreen = true
        }

        if (isOffscreen) {
          const r = 4
          const ry = renderY - boxHalf

          ctx.beginPath()
          ctx.roundRect(x1, ry, bw, boxH, r)

          // Same styling as piano roll offscale
          ctx.fillStyle = 'rgba(120,120,120,0.4)'
          ctx.fill()
          ctx.strokeStyle = 'rgba(139,148,158,0.5)'
          ctx.lineWidth = 1
          ctx.stroke()

          // Hatch pattern
          ctx.save()
          ctx.beginPath()
          ctx.roundRect(x1, ry, bw, boxH, r)
          ctx.clip()
          ctx.strokeStyle = 'rgba(255,255,255,0.3)'
          ctx.lineWidth = 1
          for (let hx = x1; hx < x1 + bw + boxH; hx += 6) {
            ctx.beginPath()
            ctx.moveTo(hx, ry)
            ctx.lineTo(hx - boxH, ry + boxH)
            ctx.stroke()
          }
          ctx.restore()

          // Note name text
          if (bw > 18) {
            ctx.fillStyle = 'rgba(255,255,255,0.85)'
            ctx.font = 'bold 9px sans-serif'
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillText(item.note.name, x1 + bw / 2, ry + boxH / 2)
            ctx.textBaseline = 'alphabetic'
          }

          // Small triangle indicator pointing offscreen
          ctx.fillStyle = 'rgba(139,148,158,0.8)'
          ctx.beginPath()
          if (renderY < h / 2) {
            // pointing up
            ctx.moveTo(x1 + Math.min(bw / 2, 10), renderY - 8)
            ctx.lineTo(x1 + Math.min(bw / 2, 10) - 4, renderY - 2)
            ctx.lineTo(x1 + Math.min(bw / 2, 10) + 4, renderY - 2)
          } else {
            // pointing down
            ctx.moveTo(x1 + Math.min(bw / 2, 10), renderY + 8)
            ctx.lineTo(x1 + Math.min(bw / 2, 10) - 4, renderY + 2)
            ctx.lineTo(x1 + Math.min(bw / 2, 10) + 4, renderY + 2)
          }
          ctx.fill()

          continue
        }

        // Check whether this note has a slide/ease or vibrato effect.
        // Effect notes render their own custom shape instead of the
        // standard rounded rectangle.
        const hasSlideEffect =
          item.effectType !== undefined &&
          item.slideInterval !== undefined &&
          (item.effectType === 'slide-up' ||
            item.effectType === 'slide-down' ||
            item.effectType === 'ease-in' ||
            item.effectType === 'ease-out')
        const hasVibratoEffect = item.effectType === 'vibrato'
        const hasChordEffect =
          item.effectType === 'chord' && item.chordType !== undefined
        const hasTremoloEffect = item.effectType === 'tremolo'
        const hasTrillEffect =
          item.effectType === 'trill' && item.trillInterval !== undefined
        const hasStaccatoEffect = item.effectType === 'staccato'
        // Played-note rating lookup. noteResults accumulates in
        // playback order, so the j-th played note's rating is at
        // noteResults[j]. Only used when colorCodeNotes is on.
        const playedRating: NoteResult['rating'] | null =
          isPlayed && colorCodeNotes() ? (playedRecord.rating ?? null) : null
        const playedPalette = playedRating ? ratingColors(playedRating) : null

        // Default palette
        let palette = {
          fillTop: 'rgba(60,110,190,0.75)',
          fillBottom: 'rgba(35,70,130,0.6)',
          stroke: 'rgba(88,166,255,0.65)',
          text: 'rgba(220,235,255,0.92)',
          badgeBg: 'rgba(88,166,255,0.3)',
        }
        if (isActive) {
          palette = {
            fillTop: 'rgba(88,166,255,0.9)',
            fillBottom: 'rgba(50,110,200,0.75)',
            stroke: 'rgba(120,190,255,1)',
            text: '#ffffff',
            badgeBg: 'rgba(88,166,255,0.5)',
          }
        } else if (hasChordEffect) {
          palette = {
            fillTop: 'rgba(34,197,94,0.78)',
            fillBottom: 'rgba(20,130,60,0.65)',
            stroke: 'rgba(74,222,128,0.7)',
            text: 'rgba(200,255,220,0.95)',
            badgeBg: 'rgba(34,197,94,0.3)',
          }
        } else if (isPlayed && playedPalette) {
          palette = playedPalette
        } else if (isPlayed) {
          palette = {
            fillTop: 'rgba(63,185,80,0.8)',
            fillBottom: 'rgba(40,130,55,0.65)',
            stroke: 'rgba(63,185,80,0.8)',
            text: '#b8f0c4',
            badgeBg: 'rgba(63,185,80,0.4)',
          }
        }

        // Dense fast path: one flat fill per note, no gradients / highlight
        // clips / outlines / labels. The active note keeps the full look.
        if (dense && !isActive) {
          ctx.beginPath()
          ctx.roundRect(x1, y - boxHalf, bw, boxHalf * 2, 4)
          ctx.fillStyle = palette.fillTop
          ctx.fill()
          continue
        }

        // ── Effect shapes (slide / ease / vibrato) — replace the normal block ──
        if (hasSlideEffect) {
          const targetFreq =
            item.note.freq * Math.pow(2, item.slideInterval! / 12)
          const tgtCY = freqToY(targetFreq, h)
          drawSlideShape({
            ctx,
            x: x1,
            srcCY: y,
            tgtCY,
            w: bw,
            halfH: boxHalf,
          })
          if (isActive) {
            const progress = Math.max(
              0,
              Math.min(
                1,
                (props.currentBeat() - item.startBeat) / item.duration,
              ),
            )
            drawSlideProgress({
              ctx,
              x: x1,
              srcCY: y,
              tgtCY,
              w: bw,
              halfH: boxHalf,
              progress,
              clipHeight: h,
            })
          }
        } else if (hasVibratoEffect) {
          drawVibratoShape({
            ctx,
            x: x1,
            y,
            w: bw,
            halfH: boxHalf,
          })
        } else if (hasTremoloEffect) {
          drawTremoloShape({
            ctx,
            x: x1,
            y,
            w: bw,
            halfH: boxHalf,
            rate: item.tremoloRate,
            depth: item.tremoloDepth,
          })
        } else if (hasTrillEffect) {
          const tgtCY = freqToY(
            item.note.freq * Math.pow(2, item.trillInterval! / 12),
            h,
          )
          drawTrillShape({
            ctx,
            x: x1,
            srcCY: y,
            tgtCY,
            w: bw,
            halfH: boxHalf,
          })
          if (isActive) {
            const progress = Math.max(
              0,
              Math.min(
                1,
                (props.currentBeat() - item.startBeat) / item.duration,
              ),
            )
            drawTrillProgress({
              ctx,
              x: x1,
              srcCY: y,
              tgtCY,
              w: bw,
              halfH: boxHalf,
              progress,
              clipHeight: h,
            })
          }
        } else if (hasStaccatoEffect) {
          drawStaccatoShape({
            ctx,
            x: x1,
            y,
            w: bw,
            halfH: boxHalf,
            ratio: item.staccatoRatio,
          })
        } else {
          // Normal rounded rectangle
          const r = 6

          // Solid dark base so grid lines never bleed through
          ctx.beginPath()
          ctx.roundRect(x1, y - boxHalf, bw, boxH, r)
          ctx.fillStyle = 'rgba(13,17,23,0.92)'
          ctx.fill()

          // Fill with gradient on top of the opaque base
          ctx.beginPath()
          ctx.roundRect(x1, y - boxHalf, bw, boxH, r)
          const fillGrad = ctx.createLinearGradient(
            0,
            y - boxHalf,
            0,
            y + boxHalf,
          )
          fillGrad.addColorStop(0, palette.fillTop)
          fillGrad.addColorStop(1, palette.fillBottom)
          ctx.fillStyle = fillGrad
          ctx.fill()

          // Inner highlight — a thin inset rounded rect that follows the
          // corners properly, drawn inside the top half only to create a
          // subtle "glass lip" without the straight-line artifact.
          ctx.save()
          ctx.beginPath()
          ctx.roundRect(x1, y - boxHalf, bw, boxH, r)
          ctx.clip()
          const inset = 1.5
          const hlGrad = ctx.createLinearGradient(
            0,
            y - boxHalf,
            0,
            y - boxHalf + boxH * 0.45,
          )
          hlGrad.addColorStop(0, 'rgba(255,255,255,0.18)')
          hlGrad.addColorStop(1, 'rgba(255,255,255,0)')
          ctx.beginPath()
          ctx.roundRect(
            x1 + inset,
            y - boxHalf + inset,
            bw - inset * 2,
            boxH * 0.45,
            Math.max(1, r - inset),
          )
          ctx.fillStyle = hlGrad
          ctx.fill()
          ctx.restore()

          // Outline
          ctx.beginPath()
          ctx.roundRect(x1, y - boxHalf, bw, boxH, r)
          ctx.strokeStyle = palette.stroke
          ctx.lineWidth = isActive ? 1.5 : 1
          ctx.stroke()

          // ── Flame mode: progressive left→right burning fill ──
          if (isActive && flameMode()) {
            const progress = Math.max(
              0,
              Math.min(
                1,
                (props.currentBeat() - item.startBeat) / item.duration,
              ),
            )
            const burnX = x1 + bw * progress
            const time = performance.now() / 1000

            ctx.save()
            ctx.beginPath()
            ctx.roundRect(x1, y - boxHalf, bw, boxH, 6)
            ctx.clip()

            const fillGradFire = ctx.createLinearGradient(x1, 0, burnX, 0)
            fillGradFire.addColorStop(0, 'rgba(120,20,10,0.55)')
            fillGradFire.addColorStop(0.4, 'rgba(220,80,20,0.6)')
            fillGradFire.addColorStop(0.75, 'rgba(255,160,40,0.7)')
            fillGradFire.addColorStop(1, 'rgba(255,255,200,0.8)')
            ctx.fillStyle = fillGradFire
            ctx.fillRect(x1, y - boxHalf, bw * progress, boxH)

            const tongues = 6
            for (let t = 0; t < tongues; t++) {
              const px = x1 + bw * progress * ((t + 0.5) / tongues)
              const phase = time * (4 + t * 1.3) + t
              const jitterX = Math.sin(phase) * 3
              const jitterY = Math.cos(phase * 1.4) * 2
              const radius =
                boxH * (0.7 + 0.3 * Math.abs(Math.sin(phase * 0.7)))
              const grad = ctx.createRadialGradient(
                px + jitterX,
                y + jitterY,
                0,
                px + jitterX,
                y + jitterY,
                radius,
              )
              grad.addColorStop(0, 'rgba(255,250,200,0.55)')
              grad.addColorStop(0.4, 'rgba(255,160,30,0.4)')
              grad.addColorStop(0.8, 'rgba(220,40,10,0.18)')
              grad.addColorStop(1, 'rgba(180,10,0,0)')
              ctx.fillStyle = grad
              ctx.beginPath()
              ctx.arc(px + jitterX, y + jitterY, radius, 0, Math.PI * 2)
              ctx.fill()
            }

            if (progress > 0 && progress < 1) {
              const frontGrad = ctx.createLinearGradient(
                burnX - 8,
                0,
                burnX + 8,
                0,
              )
              frontGrad.addColorStop(0, 'rgba(255,200,60,0)')
              frontGrad.addColorStop(0.5, 'rgba(255,255,230,0.95)')
              frontGrad.addColorStop(1, 'rgba(255,140,40,0)')
              ctx.fillStyle = frontGrad
              ctx.fillRect(burnX - 8, y - boxHalf, 16, boxH)
            }
            ctx.restore()

            ctx.save()
            ctx.shadowColor = 'rgba(255,140,40,0.85)'
            ctx.shadowBlur = 16
            ctx.strokeStyle = 'rgba(255,200,80,0.95)'
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.moveTo(x1 + 6, y - boxHalf)
            ctx.lineTo(x1 + bw * progress, y - boxHalf)
            ctx.moveTo(x1 + bw * progress, y + boxHalf)
            ctx.lineTo(x1 + 6, y + boxHalf)
            if (progress > 0.05) {
              ctx.moveTo(x1, y - boxHalf + 6)
              ctx.lineTo(x1, y + boxHalf - 6)
            }
            ctx.stroke()
            ctx.restore()
          }
        }

        // Chord member dots overlaid on the note block
        if (hasChordEffect) {
          const midiToY = (midi: number) =>
            freqToY(440 * Math.pow(2, (midi - 69) / 12), h)
          drawChordShape({
            ctx,
            x: x1,
            y,
            w: bw,
            halfH: boxHalf,
            intervals: CHORD_INTERVALS[item.chordType!],
            rootMidi: item.note.midi,
            midiToY,
          })
        }

        // Effect badge on top-right of effect notes (slide notes use edge labels instead)
        if (
          (hasVibratoEffect ||
            hasTremoloEffect ||
            hasTrillEffect ||
            hasStaccatoEffect ||
            hasChordEffect) &&
          bw > 22
        ) {
          drawEffectBadge({
            ctx,
            x: x1 + bw,
            y: y - boxHalf,
            effectType: item.effectType!,
          })
        }

        // Text and badges
        const labelText = hasChordEffect
          ? `${item.note.name} ${CHORD_LABEL[item.chordType!]}`
          : item.note.name
        const hasBadge =
          showAccuracyPercent() && isPlayed && playedRecord !== null && bw > 65
        const centerName = bw >= 12 && !hasBadge

        if (hasSlideEffect && bw > 32) {
          // Slide notes: source label at left edge, target label at right edge
          const targetFreq =
            item.note.freq * Math.pow(2, item.slideInterval! / 12)
          const { name: tgtName } = freqToNote(targetFreq)
          const tgtCY = freqToY(targetFreq, h)
          ctx.fillStyle = palette.text
          ctx.font = 'bold 11px sans-serif'
          ctx.textAlign = 'left'
          ctx.textBaseline = 'middle'
          ctx.fillText(labelText, x1 + 8, y)
          ctx.textAlign = 'right'
          ctx.fillText(tgtName, x1 + bw - 8, tgtCY)
          ctx.textBaseline = 'alphabetic'
        } else if (hasBadge) {
          ctx.fillStyle = palette.text
          ctx.font = `bold ${isActive ? 13 : 11}px sans-serif`
          ctx.textAlign = 'left'
          ctx.textBaseline = 'middle'
          ctx.fillText(labelText, x1 + 10, y + 0.5)

          let pct = 0
          if (playedRecord.rating !== 'off') {
            pct = Math.round(Math.max(0, 100 - playedRecord.avgCents * 2))
          }
          const textStr = `${pct}%`
          ctx.font = `bold 10px ui-monospace, monospace`
          const tw = ctx.measureText(textStr).width
          const padX = 6
          const badgeW = tw + padX * 2
          const badgeH = 16
          const badgeX = x1 + bw - badgeW - 4
          const badgeY = y - badgeH / 2

          ctx.beginPath()
          ctx.roundRect(badgeX, badgeY, badgeW, badgeH, badgeH / 2)
          ctx.fillStyle = palette.badgeBg
          ctx.fill()

          ctx.strokeStyle = 'rgba(255,255,255,0.1)'
          ctx.lineWidth = 1
          ctx.stroke()

          ctx.fillStyle = 'rgba(255,255,255,0.9)'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(textStr, badgeX + badgeW / 2, y + 0.5)
          ctx.textBaseline = 'alphabetic'
        } else if (centerName) {
          ctx.fillStyle = palette.text
          ctx.font = `bold ${isActive ? 13 : 11}px sans-serif`
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(labelText, x1 + bw / 2, y + 0.5)
          ctx.textBaseline = 'alphabetic'
        }
      }
    }

    const history = props.pitchHistory()
    if (history.length > 1) {
      ctx.lineJoin = 'round'
      ctx.lineCap = 'round'
      // Issued twice under `spectrum` — once wide and faint as the glow, once
      // at width 3 as the line. Two strokes of one path cost nothing next to
      // a per-frame `shadowBlur`, which is what a phone cannot afford.
      const tracePath = (): void => {
        ctx!.beginPath()
        let started = false
        for (const pt of history) {
          if (pt.freq === null || pt.freq === 0) {
            started = false
            continue
          }
          const beat = pt.time
          const px = beatToHistoryX(
            beat,
            w,
            props.currentBeat(),
            props.totalBeats(),
          )
          const py = freqToY(pt.freq, h)
          // Skip detections far outside the fitted view (breath/rumble
          // artifacts at the detector's range extremes) and break the line
          // there — since the view fits the melody tightly, an off-view
          // point would otherwise drag a violent spike across the canvas.
          if (py < -h * 0.25 || py > h * 1.25) {
            started = false
            continue
          }
          if (!started) {
            ctx!.moveTo(px, py)
            started = true
          } else ctx!.lineTo(px, py)
        }
      }

      if (spectrum) {
        const spectrumStroke = ctx.createLinearGradient(0, 0, w, 0)
        spectrumStroke.addColorStop(0, '#58a6ff')
        spectrumStroke.addColorStop(0.5, '#2dd4bf')
        spectrumStroke.addColorStop(1, '#bc8cff')
        ctx.save()
        ctx.strokeStyle = spectrumStroke
        // ONE path, two strokes. `stroke()` does not consume the current
        // path, so the glow and the line share it — walking a 1500-point
        // trail twice a frame is the same work done for nothing.
        tracePath()
        ctx.globalAlpha = 0.18
        ctx.lineWidth = 11
        ctx.stroke()
        ctx.globalAlpha = 1
        ctx.lineWidth = 3
        ctx.stroke()
        ctx.restore()
      } else {
        ctx.lineWidth = 2
        ctx.strokeStyle = 'rgba(63,185,80,0.75)'
        tracePath()
        ctx.stroke()
      }

      const last = history[history.length - 1]
      // The glowing trail-head dot only rides a LIVE run — on the preserved
      // post-run trace it read as a second "current pitch" dot next to the
      // left live marker.
      // Under the room look the trail only exists while a take is running —
      // the room clears it between takes — so the head is the live end of the
      // line there whether or not a melody transport is going.
      const transportOn = props.isPlaying() || props.isPaused() || spectrum
      if (transportOn && last.freq !== null && last.freq > 0) {
        const ly = freqToY(last.freq, h)
        const lx = beatToHistoryX(
          last.time,
          w,
          props.currentBeat(),
          props.totalBeats(),
        )
        const grad = ctx.createRadialGradient(lx, ly, 0, lx, ly, 12)
        grad.addColorStop(
          0,
          spectrum ? 'rgba(88,166,255,0.6)' : 'rgba(63,185,80,0.55)',
        )
        grad.addColorStop(
          1,
          spectrum ? 'rgba(88,166,255,0)' : 'rgba(63,185,80,0)',
        )
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(lx, ly, 12, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = spectrum ? '#ffffff' : '#3fb950'
        ctx.beginPath()
        ctx.arc(lx, ly, 5, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#fff'
        ctx.beginPath()
        ctx.arc(lx, ly, 2, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // Live pitch marker — a left-anchored "you are here" readout of the current
    // detected pitch, active whenever the mic hears a note (independent of
    // playback; pitchHistory only fills during playback). A faint guide line
    // extends right so you can read your pitch against the scale + melody.
    const live = props.livePitch?.()
    if (live && live.frequency > 0) {
      const ly = freqToY(live.frequency, h)
      // The marker stays under the room look — it is the "you are here" the
      // whole trace is read against — but flat green over a warm photograph
      // reads as a fault light, so it takes the spectrum's own blue.
      const markerCore = spectrum ? '#ffffff' : '#3fb950'
      const markerGlow = spectrum ? '88,166,255' : '63,185,80'
      const markerRule = spectrum
        ? 'rgba(230,237,243,0.16)'
        : 'rgba(63,185,80,0.16)'
      ctx.save()
      ctx.strokeStyle = markerRule
      ctx.lineWidth = 1
      ctx.setLineDash([4, 6])
      ctx.beginPath()
      ctx.moveTo(30, ly)
      ctx.lineTo(w, ly)
      ctx.stroke()
      ctx.setLineDash([])
      const grad = ctx.createRadialGradient(14, ly, 0, 14, ly, 13)
      grad.addColorStop(0, `rgba(${markerGlow},0.5)`)
      grad.addColorStop(1, `rgba(${markerGlow},0)`)
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(14, ly, 13, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = markerCore
      ctx.beginPath()
      ctx.arc(14, ly, 5.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#fff'
      ctx.beginPath()
      ctx.arc(14, ly, 2, 0, Math.PI * 2)
      ctx.fill()
      const label = liveLabel(live)
      if (label.trim().length > 0) {
        ctx.font = 'bold 12px sans-serif'
        ctx.textAlign = 'left'
        ctx.textBaseline = 'middle'
        const tw = ctx.measureText(label).width
        const px = 25
        const pad = 6
        const ph = 18
        ctx.fillStyle = 'rgba(13,17,23,0.8)'
        ctx.beginPath()
        ctx.roundRect(px, ly - ph / 2, tw + pad * 2, ph, 5)
        ctx.fill()
        ctx.fillStyle = spectrum ? '#e6edf3' : '#3fb950'
        ctx.fillText(label, px + pad, ly + 0.5)
      }
      ctx.restore()
    }

    // Yousician-style jumping ball — quadratic Bezier arcs between notes
    const ballToggle = focusMode() ? showFocusBall() : showPlaybackBall()
    if (
      ballToggle &&
      (props.isPlaying() || props.isPaused()) &&
      arcState.noteIndex >= 0
    ) {
      const beat = props.currentBeat()
      const pos = computeBallPos(beat, arcState)
      // Map beat-space X to pixel-space via the sliding-window transform.
      const ballX = beatToX(pos.beatX, w)
      const ballY = pos.y

      // Store position for next frame's continuous chaining
      arcState.ballX = ballX
      arcState.ballY = ballY

      if (!Number.isFinite(ballX) || !Number.isFinite(ballY)) {
        ctx.restore()
        return
      }

      // Arc trail: draw fading ghosts along the path
      for (const pt of arcState.trail) {
        const age = (performance.now() - pt.time) / 80
        const alpha = Math.max(0, 0.3 * (1 - age))
        if (alpha > 0.01) {
          const tx = beatToX(pt.x, w)
          if (!Number.isFinite(tx) || !Number.isFinite(pt.y)) continue
          const grad = ctx.createRadialGradient(tx, pt.y, 0, tx, pt.y, 12)
          grad.addColorStop(0, `rgba(200,220,255,${alpha})`)
          grad.addColorStop(1, 'rgba(200,220,255,0)')
          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.arc(tx, pt.y, 12, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // Outer glow (white with subtle blue tint)
      const glowGrad = ctx.createRadialGradient(
        ballX,
        ballY,
        0,
        ballX,
        ballY,
        GLOW_RADIUS,
      )
      glowGrad.addColorStop(0, 'rgba(200,220,255,0.45)')
      glowGrad.addColorStop(0.5, 'rgba(150,180,230,0.15)')
      glowGrad.addColorStop(1, 'rgba(100,140,220,0)')
      ctx.fillStyle = glowGrad
      ctx.beginPath()
      ctx.arc(ballX, ballY, GLOW_RADIUS, 0, Math.PI * 2)
      ctx.fill()

      // Shadow/depth ring beneath the ball
      ctx.fillStyle = 'rgba(0,0,0,0.2)'
      ctx.beginPath()
      ctx.arc(ballX, ballY + 2, BALL_RADIUS, 0, Math.PI * 2)
      ctx.fill()

      // Ball body (white gradient for 3D sphere look)
      const ballGrad = ctx.createRadialGradient(
        ballX - 2,
        ballY - 3,
        0,
        ballX,
        ballY,
        BALL_RADIUS,
      )
      ballGrad.addColorStop(0, '#ffffff')
      ballGrad.addColorStop(0.7, '#e8ecf0')
      ballGrad.addColorStop(1, '#c0c8d4')
      ctx.fillStyle = ballGrad
      ctx.beginPath()
      ctx.arc(ballX, ballY, BALL_RADIUS, 0, Math.PI * 2)
      ctx.fill()

      // Specular highlight (upper-left reflection shine)
      ctx.fillStyle = 'rgba(255,255,255,0.95)'
      ctx.beginPath()
      ctx.arc(ballX - 2.5, ballY - 2.5, 3, 0, Math.PI * 2)
      ctx.fill()
    } else if (!props.isPlaying() && !props.isPaused()) {
      // Reset arc state when stopped
      arcState.sx = 0
      arcState.sy = 0
      arcState.ex = 0
      arcState.ey = 0
      arcState.cy = 0
      arcState.startBeat = 0
      arcState.endBeat = 0
      arcState.trail = []
      arcState.noteIndex = -1
      arcState.initialized = false
      arcState.isRest = false
    }

    ctx.restore()

    // A-B loop boundaries — above the notes but below the playhead so the
    // playhead stays visible when it crosses a marker.
    drawLoopOverlay(w, h)

    // Playhead: vertical line at current beat position, always on top
    // and not affected by the scroll transform. Drawn on canvas so it
    // aligns with the sliding window.
    if ((props.isPlaying() || props.isPaused()) && showPlayhead()) {
      const px = beatToX(props.currentBeat(), w)
      if (Number.isFinite(px) && px >= 0 && px <= w) {
        ctx.save()
        ctx.shadowColor = 'rgba(88,166,255,0.5)'
        ctx.shadowBlur = 8
        ctx.strokeStyle = 'rgba(88,166,255,0.85)'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(px, 0)
        ctx.lineTo(px, h)
        ctx.stroke()
        ctx.restore()

        // Triangle marker on top (same style as DOM #playhead::after)
        const triSize = 8
        ctx.fillStyle = '#58a6ff'
        ctx.beginPath()
        ctx.moveTo(px, 0)
        ctx.lineTo(px - triSize, -triSize)
        ctx.lineTo(px + triSize, -triSize)
        ctx.closePath()
        ctx.fill()
      }
    }

    // Beat ruler at the bottom — timeline with beat numbers and vertical grid.
    // Over a room it is gone entirely: it is a second opaque bar across the
    // photograph, and in a free run (no melody, no transport) its numbers
    // count beats nothing is playing.
    const rulerH = overRoom ? 0 : 22
    const rulerY = h - rulerH
    if (!overRoom) {
      ctx.fillStyle = 'rgba(22,27,34,0.92)'
      ctx.fillRect(0, rulerY, w, rulerH)
      ctx.strokeStyle = 'rgba(48,54,61,0.7)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, rulerY)
      ctx.lineTo(w, rulerY)
      ctx.stroke()
    }

    const totalBeats = props.totalBeats()
    const ci = props.countInBeats?.() ?? 0
    const cBeat = props.currentBeat()

    // Same smooth count-in transition as beatToX
    const TRANSITION_ZONE = 0.5
    let effectiveCi = ci
    if (ci > 0) {
      if (cBeat <= -TRANSITION_ZONE) {
        effectiveCi = ci
      } else if (cBeat >= TRANSITION_ZONE) {
        effectiveCi = 0
      } else {
        const t = (cBeat + TRANSITION_ZONE) / (2 * TRANSITION_ZONE)
        const eased = 1 - Math.pow(1 - t, 3)
        effectiveCi = ci * (1 - eased)
      }
    }

    const rangeStart = -effectiveCi
    const rangeBeats = totalBeats - rangeStart
    const windowBeats = Math.min(visibleBeatWindow, rangeBeats)
    let windowStart: number
    if (!props.isScrolling() || rangeBeats <= visibleBeatWindow) {
      windowStart = rangeStart
    } else {
      windowStart = cBeat - windowBeats * WINDOW_FILL_RATIO
      windowStart = Math.max(
        rangeStart,
        Math.min(windowStart, totalBeats - windowBeats),
      )
    }
    const effectiveWindowBeats =
      !props.isScrolling() || rangeBeats <= visibleBeatWindow
        ? rangeBeats
        : windowBeats
    const windowEnd = windowStart + windowBeats
    const firstBeat = Math.ceil(windowStart)
    const lastBeat = Math.floor(windowEnd)

    // Vertical beat grid lines (faint, span full height, gated on gridLinesVisible)
    if (gridLinesVisible() && !overRoom) {
      for (let b = firstBeat; b <= lastBeat; b++) {
        const bx = ((b - windowStart) / effectiveWindowBeats) * w
        if (!Number.isFinite(bx) || bx < 0 || bx > w) continue
        const isMajorBeat = b % 4 === 0
        ctx.strokeStyle = isMajorBeat
          ? 'rgba(48,54,61,0.28)'
          : 'rgba(48,54,61,0.13)'
        ctx.lineWidth = isMajorBeat ? 1 : 0.5
        ctx.beginPath()
        ctx.moveTo(bx, 0)
        ctx.lineTo(bx, rulerY)
        ctx.stroke()
      }
    }

    // Beat labels and tick marks on the ruler
    ctx.fillStyle = 'rgba(201,209,217,0.75)'
    ctx.font = '10px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    for (let b = firstBeat; overRoom === false && b <= lastBeat; b++) {
      const bx = ((b - windowStart) / effectiveWindowBeats) * w
      if (!Number.isFinite(bx) || bx < 0 || bx > w) continue
      const isMajorBeat = b % 4 === 0
      const tickH = isMajorBeat ? rulerH * 0.45 : rulerH * 0.25
      ctx.strokeStyle = isMajorBeat
        ? 'rgba(139,148,158,0.55)'
        : 'rgba(139,148,158,0.25)'
      ctx.lineWidth = isMajorBeat ? 1 : 0.5
      ctx.beginPath()
      ctx.moveTo(bx, rulerY)
      ctx.lineTo(bx, rulerY + tickH)
      ctx.stroke()
      ctx.fillText(String(b), bx, rulerY + tickH + 2)
    }

    // Trill visual indicator — pulsing ring around the double-clicked note
    const tni = trillNoteInfo()
    if (tni && trillActive()) {
      const now = performance.now()
      const pulse = 0.55 + 0.45 * Math.sin(now * 0.008)
      const radius = 16 + 6 * Math.sin(now * 0.006)
      ctx.save()
      ctx.beginPath()
      ctx.arc(tni.x, tni.y, radius, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(88, 166, 255, ${pulse.toFixed(2)})`
      ctx.lineWidth = 2.5
      ctx.shadowColor = 'rgba(88, 166, 255, 0.6)'
      ctx.shadowBlur = 12
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(tni.x, tni.y, 4, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(88, 166, 255, ${(pulse * 0.8).toFixed(2)})`
      ctx.fill()
      ctx.restore()
    }
  }

  createEffect(() => {
    // Frozen: return before `draw()`, so this effect subscribes to `frozen`
    // ALONE. It is the real repaint driver — it tracks everything `draw()`
    // reads, and `livePitch` alone is a fresh object on every detection
    // frame, which repainted a still trace sixty times a second behind a
    // paused run and behind the end card. The loop owns the one frame a
    // resize still owes while this is idle.
    if (props.frozen?.() === true) return
    draw()
  })

  return (
    <canvas
      ref={canvasRef}
      style={{ display: 'block', width: '100%', height: '100%' }}
    />
  )
}
