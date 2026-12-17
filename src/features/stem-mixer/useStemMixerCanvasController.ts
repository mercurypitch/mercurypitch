// ============================================================
// StemMixer Canvas Controller — canvas refs, drawing, handlers, observer
// ============================================================

import type { Accessor, Setter } from 'solid-js'
import { createEffect, onCleanup } from 'solid-js'
import { createDprWatcher, createRedrawScheduler, syncCanvasBacking, } from '@/lib/canvas-size-sync'
import { renderScale } from '@/lib/device-tier'
import { eventBus } from '@/lib/event-bus'
import type { MergedNote, PitchDetection } from '@/lib/midi-generator'
import { mergeConsecutiveNotes } from '@/lib/midi-generator'
import { foldCentsToOctave } from '@/lib/pitch-compare-engine'
import type { DetectedPitch } from '@/lib/pitch-detector'
import type { AlignedWord } from '@/lib/pitch-word-alignment'
import { freqToMidi, midiToNote } from '@/lib/scale-data'
import type { WaveformPeakCache } from '@/lib/waveform-peak-cache'
import { buildWaveformPeakCache, queryWaveformPeakRange, } from '@/lib/waveform-peak-cache'
import { liveWaveformDisplayGain, liveWaveformLaneLayout, liveWaveformPeak, liveWaveformSample, } from './live-waveform-visuals'
import { LOOP_MIN_GAP } from './loop-points'
import type { WordMarker } from './overview-mapping'
import { clampOverviewWindow, columnSampleRange, nearestMarker, timeToX, visibleMarkers, } from './overview-mapping'
import type { PitchCanvasScale } from './pitch-canvas-visuals'
import { createPitchCanvasScale, midiToPitchCanvasRow, PITCH_VISUAL_COLORS, pitchCanvasRowToMidi, } from './pitch-canvas-visuals'
import type { EditableNote } from './pitch-edit-model'
import { envelopeRevision } from './stem-peak-envelope'
import type { PitchNote } from './types'

// ── Types ──────────────────────────────────────────────────────

interface StemTrackView {
  label: string
  color: string
  buffer: AudioBuffer | null
  analyserNode: AnalyserNode | null
}

export interface StemMixerCanvasDeps {
  duration: Accessor<number>
  elapsed: Accessor<number>
  windowStart: Accessor<number>
  windowDuration: Accessor<number>
  tracks: Accessor<StemTrackView[]>
  vocal: Accessor<{ buffer: AudioBuffer | null }>
  getPitchHistory: () => PitchNote[]
  getMicPitchHistory: () => PitchNote[]
  micActive: Accessor<boolean>
  currentPitch: Accessor<DetectedPitch | null>
  /**
   * The "MIDI Melody" panel's one melody, in seconds and in the key being
   * heard: the analysis once there is one, else the raw detection
   * (vocal-notation.ts `panelMelody`). The roll draws exactly these notes.
   */
  melodyNotes: Accessor<readonly EditableNote[]>
  showNoteLabels: Accessor<boolean>
  showLyricLabels: Accessor<boolean>
  showMicLine: Accessor<boolean>
  showUserNoteLabels: Accessor<boolean>
  /** Scoring diff bars (sung↔reference verticals) — debug visual, off by
   *  default. */
  showScoreDiffBars: Accessor<boolean>
  alignedWords: Accessor<AlignedWord[]>
  seekTo: (time: number) => void
  setWindowStart: Setter<number>
  setWindowDuration: Setter<number>
  PITCH_WINDOW_FILL_RATIO: number
  // Loop: A and B in seconds, null until set
  loopEnabled: Accessor<boolean>
  loopStart: Accessor<number | null>
  loopEnd: Accessor<number | null>
  setLoopStart: Setter<number | null>
  setLoopEnd: Setter<number | null>
  // Touch callbacks
  onCanvasVerticalPinch?: (canvasId: string, deltaY: number) => void
  // Pitch edit mode
  editMode?: Accessor<boolean>
  editableNotes?: Accessor<EditableNote[]>
  /** Original (algorithm) notes — drawn as a faded ghost in 'both' view. */
  baseNotes?: Accessor<EditableNote[]>
  pitchView?: Accessor<'edited' | 'original' | 'both'>
  selectedNoteId?: Accessor<string | null>
  onSelectNote?: (id: string | null) => void
  onBeginEdit?: () => void
  onPreviewEdit?: (
    note: EditableNote,
    patch: Partial<Pick<EditableNote, 'startBeat' | 'endBeat' | 'midi'>>,
  ) => void
  onEndEdit?: () => void
  // Mapped word starts, drawn as ticks on the overview.
  wordMarkers?: Accessor<readonly WordMarker[]>
  showWordMarkers?: Accessor<boolean>
  /** The word the mapping cursor is on, drawn lit. */
  activeWordMarker?: Accessor<{ lineIdx: number; wordIdx: number } | null>
  /** A tick was clicked — seek there and move the cursor onto that word. */
  onWordMarkerPick?: (lineIdx: number, wordIdx: number, time: number) => void
  /** A tick was dragged to `time`. Called on release, not per frame. */
  onWordMarkerMove?: (lineIdx: number, wordIdx: number, time: number) => void
}

export interface StemMixerCanvasController {
  setCanvasRef: (id: string) => (el: HTMLCanvasElement | null) => void
  formatTime: (secs: number) => string
  syncCanvasSizes: () => void
  drawWaveformOverview: () => void
  drawLiveWaveform: () => void
  drawPitchCanvas: () => void
  drawMidiCanvas: () => void
  redrawAll: () => void
  queueCanvasRedraw: () => void
  timelineTimeAtClientX: (clientX: number, canvas: HTMLCanvasElement) => number
  handleCanvasWheel: (e: WheelEvent) => void
  handleCanvasTouchStart: (e: TouchEvent) => void
  handleCanvasTouchMove: (e: TouchEvent) => void
  handleCanvasTouchEnd: (e: TouchEvent) => void
  handleCanvasPointerDown: (e: PointerEvent) => void
  handleCanvasPointerMove: (e: PointerEvent) => void
  handleCanvasPointerUp: (e: PointerEvent) => void
  isUserPanning: () => boolean
  initObserver: () => ResizeObserver
  reconnectObserver: () => void
  disconnectObserver: () => void
}

// ── Controller ─────────────────────────────────────────────────

export const useStemMixerCanvasController = (
  deps: StemMixerCanvasDeps,
): StemMixerCanvasController => {
  // ── Unified canvas ref map ───────────────────────────────────
  // Single source of truth — SolidJS ref callbacks update the
  // correct entry regardless of which Show block renders them.
  const canvasRefs: Record<string, HTMLCanvasElement | undefined> = {
    overview: undefined,
    // The full-screen mapper's own strip. A second element rather than a
    // moved one: the stage is an overlay, so the workspace canvas is still
    // mounted underneath it, and Solid does not call a ref with null on
    // teardown — stealing the id would leave the workspace drawing to a
    // canvas nobody owns once the stage closed.
    mapperOverview: undefined,
    live: undefined,
    pitch: undefined,
    midi: undefined,
  }

  /**
   * Both overview strips answer to the same gestures. Every hit-test below
   * asks this rather than comparing against one ref, so the mapper's copy is
   * scrubbable and its ticks draggable exactly like the workspace's.
   */
  const isOverviewCanvas = (canvas: HTMLCanvasElement | null): boolean =>
    canvas !== null &&
    (canvas === canvasRefs.overview || canvas === canvasRefs.mapperOverview)

  // Declared ahead of setCanvasRef, which (un)observes canvases as SolidJS
  // swaps them in and out of the DOM. Created by initObserver on mount.
  let observer: ResizeObserver | null = null

  /** Let go of a canvas: its gesture listeners and its place in the observer. */
  const releaseCanvas = (canvas: HTMLCanvasElement) => {
    canvas.removeEventListener('wheel', handleCanvasWheel)
    canvas.removeEventListener('touchstart', handleCanvasTouchStart)
    canvas.removeEventListener('touchmove', handleCanvasTouchMove)
    canvas.removeEventListener('touchend', handleCanvasTouchEnd)
    observer?.unobserve(canvas)
  }

  const setCanvasRef = (id: string) => (el: HTMLCanvasElement | null) => {
    // Solid never calls a ref with null when its canvas goes, so only a host
    // that asks for it reaches the null branch (LrcMapperStage, from an
    // onCleanup). The workspaces simply register the id again when a Show
    // block draws a new canvas, and that is the moment to let the old one go:
    // left alone it kept its listeners and stayed observed, one more detached
    // canvas for every karaoke-focus toggle.
    const prev = canvasRefs[id]
    if (prev !== undefined && prev !== el) releaseCanvas(prev)
    if (el === null) {
      canvasRefs[id] = undefined
      return
    }
    canvasRefs[id] = el
    el.addEventListener('wheel', handleCanvasWheel, { passive: false })
    el.addEventListener('touchstart', handleCanvasTouchStart, {
      passive: false,
    })
    el.addEventListener('touchmove', handleCanvasTouchMove, { passive: false })
    el.addEventListener('touchend', handleCanvasTouchEnd)
    // Canvases mount/unmount independently of the workspace (Show blocks for
    // karaoke focus, layout switches, HMR) — observe each one as it appears
    // or the observer keeps watching a detached element and this one never
    // triggers a resize redraw.
    if (observer) {
      observer.observe(el)
      queueCanvasRedraw()
    }
  }

  // ── Sizing ───────────────────────────────────────────────────
  // CSS owns the layout size (.sm-canvas is width:100% + flex:1); this only
  // maintains the device-pixel backing stores. See canvas-size-sync.ts for
  // the rules (never pin style.width — it deadlocks the ResizeObserver).
  // renderScale() — not window.devicePixelRatio — is the ratio here AND in
  // every draw function below. They must agree: each draw derives its CSS size
  // by dividing the backing store by this number, so a mismatch silently
  // renders at the wrong scale.
  const syncCanvasSizes = () => {
    const dpr = renderScale()
    for (const ref of Object.values(canvasRefs)) {
      if (ref) syncCanvasBacking(ref, dpr)
    }
  }

  // ── Drawing helpers ──────────────────────────────────────────

  // WeakMap, not Map: this is only ever keyed and read by buffer identity, so
  // nothing is lost by letting entries go — and a strong Map pinned every
  // AudioBuffer the mixer ever decoded for the life of the controller. A
  // 4-minute 44.1 kHz stereo buffer is roughly 42 MB, and a session that plays
  // several songs without a reload decodes 2-4 stems each. Matches
  // liveWaveformData and liveWaveformGain immediately below.
  const peakCache = new WeakMap<
    AudioBuffer,
    { revision: number; peaks: WaveformPeakCache }
  >()
  const liveWaveformData = new WeakMap<AnalyserNode, Uint8Array<ArrayBuffer>>()
  const liveWaveformGain = new WeakMap<AnalyserNode, number>()

  const getPeaks = (buffer: AudioBuffer): WaveformPeakCache => {
    // A streamed lane is written into as the song plays; its revision says
    // when the tree built from it is stale (see stem-peak-envelope.ts).
    const revision = envelopeRevision(buffer)
    const cached = peakCache.get(buffer)
    if (cached !== undefined && cached.revision === revision)
      return cached.peaks
    const data = buffer.getChannelData(0)
    const peaks = buildWaveformPeakCache(data)
    peakCache.set(buffer, { revision, peaks })
    return peaks
  }

  /** Inner-word ticks are stubs off the top; line starts run full height. */
  const MARKER_STUB_PX = 9
  /** Pixel tolerance for grabbing a word tick. */
  const MARKER_HIT_PX = 6
  /**
   * The tick being dragged and where it currently sits. Held here rather
   * than pushed into the mapping on every pointer move: a drag would
   * otherwise write a few hundred timings, each one persisted.
   */
  let markerDrag: { lineIdx: number; wordIdx: number; time: number } | null =
    null
  /** Whether the pointer actually moved — a still press is a click. */
  let markerDragMoved = false

  /**
   * The stems the mapper's strip shows: the vocal alone.
   *
   * It is the thing being mapped against, and the strip is a fraction of the
   * workspace's height — three lanes in it would be three unreadable ones.
   * Falls back to everything if no track calls itself a vocal, because an
   * empty strip is worse than a busy one.
   */
  const mapperTracks = (): StemTrackView[] => {
    const all = deps.tracks()
    const vocals = all.filter((t) => /vocal/i.test(t.label))
    return vocals.length > 0 ? vocals : all
  }

  /**
   * Backdrop behind the lane names (Vocal, Instrumental, …) and the
   * MONITORING badge.
   *
   * These are painted onto the canvas, so the stage-glass slider — which works
   * by fading CSS variables — cannot reach them, and the names sat on opaque
   * plates while every surface around them turned translucent. `.stem-mixer`
   * derives `--sm-lane-label-bg` from the `--sm-stage-alpha` its host resolves
   * — Karaoke Night from `--kn-alpha`, the studio from its own slider —
   * resolved once per redraw rather than per lane, with the fixed backdrop
   * only as a fallback when the property cannot be read at all.
   */
  const LANE_LABEL_BACKDROP = 'rgba(5, 8, 18, 0.82)'
  let laneLabelBackdrop = LANE_LABEL_BACKDROP

  const resolveLaneLabelBackdrop = () => {
    const canvas = canvasRefs.live ?? canvasRefs.overview
    if (!canvas) return
    const value = window
      .getComputedStyle(canvas)
      .getPropertyValue('--sm-lane-label-bg')
      .trim()
    laneLabelBackdrop = value === '' ? LANE_LABEL_BACKDROP : value
  }

  const drawWaveformOverview = () => {
    drawOverviewInto(canvasRefs.overview, deps.tracks())
    drawOverviewInto(canvasRefs.mapperOverview, mapperTracks())
  }

  const drawOverviewInto = (
    canvas: HTMLCanvasElement | undefined,
    tracks: StemTrackView[],
  ) => {
    if (!canvas) return
    const dpr = renderScale()
    const w = canvas.width / dpr
    const h = canvas.height / dpr
    if (h <= 0) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.globalAlpha = 1
    ctx.shadowBlur = 0
    ctx.textAlign = 'start'

    ctx.clearRect(0, 0, w, h)

    const activeTracks = tracks.filter((t) => t.buffer)
    if (activeTracks.length === 0) return

    const trackHeight = h / activeTracks.length
    const { labelRailWidth, waveformStartX, waveformWidth } =
      liveWaveformLaneLayout(w)
    const waveformEndX = waveformStartX + waveformWidth
    const winStart = deps.windowStart()
    const winEnd = winStart + deps.windowDuration()
    // ONE mapping for waveform columns, playhead and loop markers — the
    // zoom-out desync came from the waveform stretching a clamped sample
    // range across the full width while the playhead mapped the raw
    // window (see overview-mapping.ts).
    const win = { start: winStart, duration: deps.windowDuration() }

    for (let ti = 0; ti < activeTracks.length; ti++) {
      const track = activeTracks[ti]
      const buffer = track.buffer!
      const data = buffer.getChannelData(0)
      const peaks = getPeaks(buffer)
      const totalSamples = data.length
      // The buffer's OWN duration, not the transport's: stem decodes can
      // differ slightly, and mapping through the transport skewed tracks.
      const bufferDuration = buffer.duration
      const yOff = ti * trackHeight

      ctx.fillStyle = laneLabelBackdrop
      ctx.fillRect(0, yOff, labelRailWidth, trackHeight)
      if (ti > 0) {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(0, yOff + 0.5)
        ctx.lineTo(w, yOff + 0.5)
        ctx.stroke()
      }

      // Center line
      const midY = yOff + trackHeight / 2
      ctx.strokeStyle = `${track.color}40`
      ctx.lineWidth = 0.5
      ctx.beginPath()
      ctx.moveTo(waveformStartX, midY)
      ctx.lineTo(waveformEndX, midY)
      ctx.stroke()

      // Exact ranges keep transient peaks in the correct column, so the
      // waveform cannot develop moving moiré as the window scrolls. The
      // segment-tree cache avoids the former two raw 256-sample edge scans per
      // column, which multiplied into tens of millions of operations/second.
      const amp = trackHeight * 0.35
      ctx.strokeStyle = track.color
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let localX = 0; localX < waveformWidth; localX++) {
        const range = columnSampleRange(
          localX,
          waveformWidth,
          win,
          bufferDuration,
          totalSamples,
        )
        // Outside the buffer: silence, never stretched-in neighbours.
        if (range === null) continue
        const { min, max } = queryWaveformPeakRange(
          data,
          peaks,
          range.sStart,
          range.sEnd,
        )
        const x = waveformStartX + localX
        ctx.moveTo(x, midY + min * amp)
        ctx.lineTo(x, midY + max * amp)
      }
      ctx.stroke()

      // Playhead
      const elapsed = deps.elapsed()
      if (elapsed >= winStart && elapsed <= winEnd) {
        const px = waveformStartX + timeToX(elapsed, win, waveformWidth)
        // Glow effect
        ctx.save()
        ctx.shadowColor = 'rgba(56, 189, 248, 0.6)'
        ctx.shadowBlur = 6
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(px, yOff)
        ctx.lineTo(px, yOff + trackHeight)
        ctx.stroke()
        ctx.restore()
        // Triangle head (drawn once on first track)
        if (ti === 0) {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.95)'
          ctx.beginPath()
          ctx.moveTo(px - 4, 0)
          ctx.lineTo(px + 4, 0)
          ctx.lineTo(px, 7)
          ctx.closePath()
          ctx.fill()
        }
      }

      // Loop markers (first track only, to avoid double-rendering). Drawn as
      // soon as A is set — waiting for B (the old `loopEnd() > 0` gate) meant
      // clicking A showed nothing until B closed the region. A alone draws a
      // single marker; A+B draws the shaded region plus both boundaries.
      const ls = deps.loopStart()
      const le = deps.loopEnd()
      if (ti === 0 && (ls !== null || le !== null)) {
        const xOf = (t: number) =>
          waveformStartX + timeToX(t, win, waveformWidth)
        const drawMarker = (t: number, color: string, label: string) => {
          const x = xOf(t)
          if (x < waveformStartX - 2 || x > waveformEndX + 2) return
          const cx = Math.max(waveformStartX, Math.min(waveformEndX, x))
          ctx.strokeStyle = color
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.moveTo(cx, 0)
          ctx.lineTo(cx, h)
          ctx.stroke()
          ctx.fillStyle = color
          ctx.font = 'bold 10px monospace'
          ctx.fillText(label, label === 'B' ? cx - 10 : cx + 3, 12)
        }

        // Region shade only once both ends exist.
        if (le !== null) {
          const lx1 = xOf(ls ?? 0)
          const lx2 = xOf(le)
          if (lx2 > waveformStartX && lx1 < waveformEndX) {
            ctx.fillStyle = 'rgba(88, 166, 255, 0.08)'
            const cX1 = Math.max(waveformStartX, lx1)
            ctx.fillRect(cX1, 0, Math.min(waveformEndX, lx2) - cX1, h)
          }
        }
        // Boundary lines: the enabled A+B loop keeps its bright markers; an
        // A-only (or not-yet-enabled) selection shows dimmer "pending" ones so
        // the click registers visually without implying an active loop.
        const active = deps.loopEnabled() && le !== null
        if (ls !== null) {
          drawMarker(
            ls,
            active ? 'rgba(88,166,255,0.9)' : 'rgba(88,166,255,0.5)',
            'A',
          )
        }
        if (le !== null) {
          drawMarker(
            le,
            active ? 'rgba(255,123,114,0.9)' : 'rgba(255,123,114,0.5)',
            'B',
          )
        }
      }

      // Mapped word starts. On the first track only: they describe the
      // mapping, not this stem, and one row of them reads as a ruler while
      // four rows read as noise.
      if (ti === 0 && deps.showWordMarkers?.() === true) {
        const all = deps.wordMarkers?.() ?? []
        const active = deps.activeWordMarker?.() ?? null
        const dragged = markerDrag
        ctx.save()
        ctx.beginPath()
        ctx.rect(waveformStartX, 0, waveformWidth, h)
        ctx.clip()
        for (const m of visibleMarkers(all, win, waveformWidth)) {
          const time =
            dragged !== null &&
            dragged.lineIdx === m.lineIdx &&
            dragged.wordIdx === m.wordIdx
              ? dragged.time
              : m.time
          const x = waveformStartX + timeToX(time, win, waveformWidth)
          const isActive =
            active !== null &&
            active.lineIdx === m.lineIdx &&
            active.wordIdx === m.wordIdx
          const isDragging =
            dragged !== null &&
            dragged.lineIdx === m.lineIdx &&
            dragged.wordIdx === m.wordIdx
          // Line starts run the full height so the song's shape survives
          // thinning; inner words are stubs off the top.
          const tickHeight = m.isLineStart ? h : Math.min(h, MARKER_STUB_PX)
          ctx.strokeStyle = isDragging
            ? 'rgba(240, 246, 252, 0.95)'
            : isActive
              ? 'rgba(63, 185, 80, 0.95)'
              : m.isLineStart
                ? 'rgba(121, 192, 255, 0.5)'
                : 'rgba(121, 192, 255, 0.28)'
          ctx.lineWidth = isActive || isDragging ? 2 : 1
          ctx.beginPath()
          ctx.moveTo(x + 0.5, 0)
          ctx.lineTo(x + 0.5, tickHeight)
          ctx.stroke()
        }
        ctx.restore()
      }

      // Dedicated label rail: names stay readable while dense signals move.
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, yOff, Math.max(0, labelRailWidth - 5), trackHeight)
      ctx.clip()
      ctx.fillStyle = track.color
      ctx.beginPath()
      ctx.arc(8, midY, trackHeight >= 22 ? 2.4 : 1.8, 0, Math.PI * 2)
      ctx.fill()
      ctx.font = `${trackHeight >= 22 ? 600 : 550} ${trackHeight >= 22 ? 9 : 8}px ui-monospace, monospace`
      ctx.fillText(track.label, 15, midY + 3.25)
      ctx.restore()
    }

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(labelRailWidth + 0.5, 0)
    ctx.lineTo(labelRailWidth + 0.5, h)
    ctx.stroke()
  }

  const drawLiveWaveform = () => {
    const canvas = canvasRefs.live
    if (!canvas) return
    const dpr = renderScale()
    const w = canvas.width / dpr
    const h = canvas.height / dpr
    if (h <= 0) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.globalAlpha = 1
    ctx.shadowBlur = 0
    ctx.textAlign = 'start'

    // Background comes from .sm-canvas CSS (var(--bg-primary)) so the
    // karaoke page's stage-glass translucency applies to these panels too.
    ctx.clearRect(0, 0, w, h)

    const activeTracks = deps.tracks().filter((t) => t.analyserNode)
    if (activeTracks.length === 0) {
      const bufferedCount = deps.tracks().filter((track) => track.buffer).length
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, h / 2 + 0.5)
      ctx.lineTo(w, h / 2 + 0.5)
      ctx.stroke()
      ctx.fillStyle = 'rgba(148, 163, 184, 0.68)'
      ctx.font = '600 9px ui-monospace, monospace'
      ctx.textAlign = 'center'
      ctx.fillText(
        bufferedCount > 0
          ? `PLAY TO MONITOR ${bufferedCount} STEM${bufferedCount === 1 ? '' : 'S'}`
          : 'LIVE SIGNAL APPEARS DURING PLAYBACK',
        w / 2,
        h / 2 - 8,
      )
      ctx.textAlign = 'start'
      return
    }

    const trackHeight = h / activeTracks.length
    const { labelRailWidth, waveformStartX, waveformWidth } =
      liveWaveformLaneLayout(w)

    for (let ti = 0; ti < activeTracks.length; ti++) {
      const track = activeTracks[ti]
      const analyser = track.analyserNode!
      let data = liveWaveformData.get(analyser)
      if (data?.length !== analyser.frequencyBinCount) {
        data = new Uint8Array(analyser.frequencyBinCount)
        liveWaveformData.set(analyser, data)
      }
      analyser.getByteTimeDomainData(data)
      const yOff = ti * trackHeight
      const midY = yOff + trackHeight / 2

      const peak = liveWaveformPeak(data)
      const targetGain = liveWaveformDisplayGain(peak)
      const previousGain = liveWaveformGain.get(analyser) ?? targetGain
      const displayGain = previousGain * 0.78 + targetGain * 0.22
      liveWaveformGain.set(analyser, displayGain)

      // Each stem owns a quiet lane, so dense full-band mixes remain legible.
      ctx.globalAlpha = ti % 2 === 0 ? 0.035 : 0.018
      ctx.fillStyle = track.color
      ctx.fillRect(0, yOff, w, trackHeight)
      ctx.globalAlpha = 1

      // Names live in a dedicated rail instead of masking the active signal.
      // The rail remains compact on narrow side panels while the waveform
      // keeps a protected minimum drawing width.
      ctx.fillStyle = laneLabelBackdrop
      ctx.fillRect(0, yOff, labelRailWidth, trackHeight)
      if (ti > 0) {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(0, yOff + 0.5)
        ctx.lineTo(w, yOff + 0.5)
        ctx.stroke()
      }

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.17)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(waveformStartX, midY + 0.5)
      ctx.lineTo(waveformStartX + waveformWidth, midY + 0.5)
      ctx.stroke()

      const amplitude = trackHeight * 0.42
      ctx.save()
      ctx.beginPath()
      ctx.rect(waveformStartX, yOff, waveformWidth, trackHeight)
      ctx.clip()
      ctx.beginPath()
      for (let i = 0; i < data.length; i++) {
        const x =
          waveformStartX + (i / Math.max(1, data.length - 1)) * waveformWidth
        const y = midY + liveWaveformSample(data[i], displayGain) * amplitude
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }

      // A soft bloom makes small movements readable; the crisp second pass
      // preserves the real analyser contour rather than fabricating motion.
      ctx.strokeStyle = track.color
      ctx.globalAlpha = 0.2
      ctx.lineWidth = Math.min(6, Math.max(3, trackHeight * 0.13))
      ctx.shadowColor = track.color
      ctx.shadowBlur = Math.min(10, Math.max(4, trackHeight * 0.2))
      ctx.stroke()
      ctx.globalAlpha = 0.96
      ctx.lineWidth = Math.min(2.25, Math.max(1.5, trackHeight * 0.055))
      ctx.shadowBlur = 0
      ctx.stroke()
      ctx.globalAlpha = 1
      ctx.restore()

      // The right-edge peak marker makes activity obvious even at a glance.
      const meterHeight = Math.max(
        2,
        Math.min(trackHeight * 0.76, peak * displayGain * trackHeight * 0.76),
      )
      ctx.fillStyle = track.color
      ctx.globalAlpha = peak > 0 ? 0.9 : 0.22
      ctx.fillRect(w - 3, midY - meterHeight / 2, 2, meterHeight)
      ctx.globalAlpha = 1

      ctx.save()
      ctx.beginPath()
      ctx.rect(0, yOff, Math.max(0, labelRailWidth - 5), trackHeight)
      ctx.clip()
      ctx.fillStyle = track.color
      ctx.beginPath()
      ctx.arc(8, midY, trackHeight >= 22 ? 2.4 : 1.8, 0, Math.PI * 2)
      ctx.fill()
      ctx.font = `${trackHeight >= 22 ? 600 : 550} ${trackHeight >= 22 ? 9 : 8}px ui-monospace, monospace`
      ctx.fillStyle = track.color
      ctx.fillText(track.label, 15, midY + 3.25)
      ctx.restore()
    }

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(labelRailWidth + 0.5, 0)
    ctx.lineTo(labelRailWidth + 0.5, h)
    ctx.stroke()

    if (w >= 180 && trackHeight >= 26) {
      const label = 'MONITORING'
      ctx.font = '600 8px ui-monospace, monospace'
      const labelWidth = ctx.measureText(label).width
      const labelX = w - labelWidth - 15
      ctx.fillStyle = laneLabelBackdrop
      ctx.fillRect(labelX - 8, 4, labelWidth + 16, 15)
      ctx.fillStyle = '#4ade80'
      ctx.beginPath()
      ctx.arc(labelX - 1, 11.5, 2.2, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(226, 232, 240, 0.8)'
      ctx.fillText(label, labelX + 5, 14)
    }
  }

  const drawPitchCanvas = () => {
    const canvas = canvasRefs.pitch
    if (!canvas) return
    const dpr = renderScale()
    const w = canvas.width / dpr
    const h = canvas.height / dpr
    if (h <= 0 || w <= 0) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)

    if (!deps.vocal().buffer) {
      ctx.fillStyle = '#6f7a8e'
      ctx.font = '12px ui-monospace, monospace'
      ctx.textAlign = 'center'
      ctx.fillText('No vocal stem: pitch display unavailable', w / 2, h / 2)
      ctx.textAlign = 'start'
      return
    }

    const pitchHistory = deps.getPitchHistory()
    const micHistory = deps.getMicPitchHistory()
    const editable = deps.editableNotes?.() ?? []
    const editor = deps.editMode?.() === true
    const scaleValues =
      editable.length > 0
        ? editable.map((note) => note.midi)
        : [...pitchHistory, ...micHistory].map((note) =>
            freqToMidi(note.frequency),
          )
    const scale = createPitchCanvasScale(editor, scaleValues)
    const rowH = h / scale.rowCount
    const midiToY = (midi: number): number =>
      midiToPitchCanvasRow(midi, scale) * rowH + rowH * 0.5

    const winStart = deps.windowStart()
    const winDur = deps.windowDuration()
    if (winDur <= 0) return
    const winEnd = winStart + winDur

    // Pitch lanes become a true octave-aware piano roll in Pitch Studio.
    for (let row = 0; row < scale.rowCount; row++) {
      const midi = scale.octaveAware ? scale.maxMidi - row : 11 - row
      const note = midiToNote(midi)
      if (note.name.includes('#')) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.025)'
        ctx.fillRect(0, row * rowH, w, rowH)
      }
      ctx.strokeStyle =
        scale.octaveAware && note.name === 'C' ? '#344056' : '#202838'
      ctx.lineWidth = note.name === 'C' ? 0.9 : 0.55
      ctx.beginPath()
      ctx.moveTo(0, row * rowH)
      ctx.lineTo(w, row * rowH)
      ctx.stroke()

      const showLabel = !scale.octaveAware || rowH >= 15 || note.name === 'C'
      if (showLabel) {
        ctx.fillStyle =
          scale.octaveAware && note.name === 'C' ? '#93a4bd' : '#5f6c80'
        ctx.font = `${note.name === 'C' ? '600 ' : ''}9px ui-monospace, monospace`
        ctx.fillText(
          scale.octaveAware ? `${note.name}${note.octave}` : note.name,
          5,
          row * rowH + Math.min(rowH * 0.68, rowH - 2),
        )
      }
    }
    ctx.strokeStyle = '#202838'
    ctx.beginPath()
    ctx.moveTo(0, h - 0.5)
    ctx.lineTo(w, h - 0.5)
    ctx.stroke()

    // Vertical ruler uses musical-editor density rather than arbitrary pixels.
    const timeSteps = [0.5, 1, 2, 5, 10, 15, 30, 60]
    const targetStep = winDur / Math.max(5, Math.floor(w / 130))
    const timeStep =
      timeSteps.find((candidate) => candidate >= targetStep) ??
      timeSteps[timeSteps.length - 1]
    const firstGuide = Math.ceil(winStart / timeStep) * timeStep
    ctx.font = '9px ui-monospace, monospace'
    for (let time = firstGuide; time <= winEnd; time += timeStep) {
      const x = ((time - winStart) / winDur) * w
      ctx.strokeStyle = 'rgba(96, 116, 145, 0.2)'
      ctx.lineWidth = 0.6
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
      if (editor) {
        ctx.fillStyle = '#66758b'
        ctx.fillText(`${time.toFixed(timeStep < 1 ? 1 : 0)}s`, x + 4, 12)
      }
    }

    const toDetections = (history: PitchNote[]): PitchDetection[] =>
      history.map((pitch) => ({
        midi: freqToMidi(pitch.frequency),
        noteName: pitch.noteName,
        timeSec: pitch.time,
      }))

    const drawPill = (
      x1: number,
      x2: number,
      y: number,
      pillH: number,
      radius: number,
    ): void => {
      const pillW = Math.max(x2 - x1, 3)
      ctx.beginPath()
      ctx.moveTo(x1 + radius, y)
      ctx.lineTo(x1 + pillW - radius, y)
      ctx.arcTo(x1 + pillW, y, x1 + pillW, y + radius, radius)
      ctx.lineTo(x1 + pillW, y + pillH - radius)
      ctx.arcTo(x1 + pillW, y + pillH, x1 + pillW - radius, y + pillH, radius)
      ctx.lineTo(x1 + radius, y + pillH)
      ctx.arcTo(x1, y + pillH, x1, y + pillH - radius, radius)
      ctx.lineTo(x1, y + radius)
      ctx.arcTo(x1, y, x1 + radius, y, radius)
      ctx.closePath()
    }

    const drawMergedNotes = (
      merged: MergedNote[],
      fillStyle: string,
      strokeStyle: string,
      userNotes = false,
    ): void => {
      for (const note of merged) {
        if (note.endSec < winStart || note.startSec > winEnd) continue
        const x1 = Math.max(0, ((note.startSec - winStart) / winDur) * w)
        const x2 = Math.min(w, ((note.endSec - winStart) / winDur) * w)
        const y = midiToY(note.midi) - rowH * 0.34
        const pillH = rowH * 0.68
        const radius = Math.min(pillH / 2, editor ? 5 : 3)
        const pillW = Math.max(x2 - x1, 3)
        drawPill(x1, x2, y, pillH, radius)
        ctx.fillStyle = fillStyle
        ctx.fill()
        ctx.strokeStyle = strokeStyle
        ctx.lineWidth = userNotes ? 1.6 : 1.2
        ctx.stroke()

        const pitch = midiToNote(note.midi)
        const noteLabel = scale.octaveAware
          ? `${pitch.name}${pitch.octave}`
          : note.noteName
        if (userNotes && deps.showUserNoteLabels() && pillW > 14) {
          ctx.fillStyle = PITCH_VISUAL_COLORS.singerBright
          ctx.font = '700 8px ui-monospace, monospace'
          ctx.textAlign = 'left'
          ctx.fillText(noteLabel, x1 + 2, Math.max(9, y - 3))
          ctx.textAlign = 'start'
        }
        if (pillW <= 24) continue

        const showNotes = deps.showNoteLabels() || editor
        const showLyrics = deps.showLyricLabels()
        const baseY = y + pillH / 2 + 3
        if (showNotes) {
          ctx.fillStyle = '#fff8eb'
          ctx.font = '700 9px ui-monospace, monospace'
          ctx.textAlign = 'center'
          ctx.fillText(noteLabel, x1 + pillW / 2, baseY)
          ctx.textAlign = 'start'
        }

        if (showLyrics) {
          const words = deps
            .alignedWords()
            .filter(
              (word) =>
                word.midi != null &&
                word.startSec < note.endSec &&
                word.endSec > note.startSec,
            )
          if (words.length > 0) {
            const wordText = words
              .map((word) => word.word)
              .join(' ')
              .slice(0, 20)
            ctx.font = '7px ui-monospace, monospace'
            ctx.fillStyle = 'rgba(255, 255, 255, 0.72)'
            ctx.textAlign = 'center'
            ctx.fillText(
              wordText,
              x1 + pillW / 2,
              showNotes ? baseY + 10 : baseY,
            )
            ctx.textAlign = 'start'
          }
        }
      }
    }

    const vocalPills = mergeConsecutiveNotes(toDetections(pitchHistory))
    drawMergedNotes(
      vocalPills,
      PITCH_VISUAL_COLORS.referenceFill,
      PITCH_VISUAL_COLORS.referenceBright,
    )

    if (deps.micActive() && micHistory.length > 0) {
      const micPills = mergeConsecutiveNotes(toDetections(micHistory))
      drawMergedNotes(
        micPills,
        PITCH_VISUAL_COLORS.singerFill,
        PITCH_VISUAL_COLORS.singerBright,
        true,
      )
    }

    // The singer owns one visual language: violet notes plus a continuous
    // violet trace. Silence and implausible jumps break the trace cleanly.
    if (deps.showMicLine() && deps.micActive() && micHistory.length > 1) {
      ctx.save()
      ctx.strokeStyle = PITCH_VISUAL_COLORS.singer
      ctx.shadowColor = PITCH_VISUAL_COLORS.singer
      ctx.shadowBlur = 5
      ctx.lineWidth = editor ? 2.2 : 1.8
      ctx.lineJoin = 'round'
      ctx.lineCap = 'round'
      ctx.beginPath()
      let drawing = false
      let prevTime = 0
      let prevY = 0
      for (const pitch of micHistory) {
        if (
          pitch.frequency <= 0 ||
          pitch.time < winStart ||
          pitch.time > winEnd
        ) {
          drawing = false
          continue
        }
        const x = ((pitch.time - winStart) / winDur) * w
        const y = midiToY(freqToMidi(pitch.frequency))
        const gap = pitch.time - prevTime > 0.18
        const jump = Math.abs(y - prevY) > rowH * 8
        if (!drawing || gap || jump) {
          ctx.moveTo(x, y)
          drawing = true
        } else {
          ctx.lineTo(x, y)
        }
        prevTime = pitch.time
        prevY = y
      }
      ctx.stroke()
      ctx.restore()
    }

    // Optional accuracy connectors retain their score colors; their vertical
    // endpoints now follow the same octave-aware geometry as the notes.
    const TOLERANCE_CENTS = 50
    if (
      deps.showScoreDiffBars() &&
      deps.micActive() &&
      pitchHistory.length > 0 &&
      micHistory.length > 0
    ) {
      let vocalIndex = 0
      let micIndex = 0
      let lastDiffX = -999
      while (vocalIndex < pitchHistory.length && micIndex < micHistory.length) {
        const vocal = pitchHistory[vocalIndex]
        const singer = micHistory[micIndex]
        if (Math.abs(vocal.time - singer.time) < 0.06) {
          if (
            vocal.time >= winStart &&
            vocal.time <= winEnd &&
            vocal.frequency > 0 &&
            singer.frequency > 0
          ) {
            const x = ((vocal.time - winStart) / winDur) * w
            if (x - lastDiffX > 3) {
              lastDiffX = x
              const vocalY = midiToY(freqToMidi(vocal.frequency))
              const micY = midiToY(freqToMidi(singer.frequency))
              const centsOff = foldCentsToOctave(
                1200 * Math.log2(singer.frequency / vocal.frequency),
              )
              const absOff = Math.abs(centsOff)
              ctx.strokeStyle =
                absOff <= TOLERANCE_CENTS
                  ? 'rgba(96, 208, 128, 0.55)'
                  : absOff <= TOLERANCE_CENTS * 2
                    ? 'rgba(224, 192, 80, 0.5)'
                    : 'rgba(248, 81, 73, 0.45)'
              ctx.lineWidth = 1.2
              ctx.beginPath()
              ctx.moveTo(x, Math.min(vocalY, micY))
              ctx.lineTo(x, Math.max(vocalY, micY))
              ctx.stroke()
            }
          }
          vocalIndex++
          micIndex++
        } else if (vocal.time < singer.time) {
          vocalIndex++
        } else {
          micIndex++
        }
      }
    }

    const current = deps.currentPitch()
    const elapsedTime = deps.elapsed()
    if (
      current &&
      current.frequency > 0 &&
      elapsedTime >= winStart &&
      elapsedTime <= winEnd
    ) {
      const x = ((elapsedTime - winStart) / winDur) * w
      const y = midiToY(freqToMidi(current.frequency))
      ctx.shadowColor = PITCH_VISUAL_COLORS.reference
      ctx.shadowBlur = 14
      ctx.fillStyle = PITCH_VISUAL_COLORS.reference
      ctx.beginPath()
      ctx.arc(x, y, editor ? 6.5 : 5.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.fillStyle = '#fff8eb'
      ctx.font = '700 11px ui-monospace, monospace'
      ctx.fillText(
        `${current.noteName}${current.octave}`,
        Math.min(x + 10, w - 42),
        y + 4,
      )
    }

    if (deps.pitchView?.() === 'both') {
      ctx.save()
      ctx.strokeStyle = 'rgba(178, 190, 208, 0.58)'
      ctx.lineWidth = 1
      ctx.setLineDash([3, 3])
      for (const note of deps.baseNotes?.() ?? []) {
        if (note.endBeat < winStart || note.startBeat > winEnd) continue
        const x1 = Math.max(0, ((note.startBeat - winStart) / winDur) * w)
        const x2 = Math.min(w, ((note.endBeat - winStart) / winDur) * w)
        const yTop = midiToY(note.midi) - rowH * 0.34
        ctx.strokeRect(x1, yTop, Math.max(2, x2 - x1), rowH * 0.68)
      }
      ctx.restore()
    }

    if (editor) {
      const selectedId = deps.selectedNoteId?.() ?? null
      for (const note of editable) {
        if (note.endBeat < winStart || note.startBeat > winEnd) continue
        const x1 = Math.max(0, ((note.startBeat - winStart) / winDur) * w)
        const x2 = Math.min(w, ((note.endBeat - winStart) / winDur) * w)
        const yTop = midiToY(note.midi) - rowH * 0.39
        const selected = note.id === selectedId
        ctx.strokeStyle = selected
          ? PITCH_VISUAL_COLORS.selection
          : 'rgba(255, 193, 90, 0.58)'
        ctx.lineWidth = selected ? 2 : 1
        ctx.setLineDash(selected ? [] : [4, 3])
        ctx.strokeRect(x1, yTop, Math.max(2, x2 - x1), rowH * 0.78)
        ctx.setLineDash([])
        if (selected) {
          ctx.fillStyle = PITCH_VISUAL_COLORS.selection
          ctx.fillRect(x1 - 2, yTop + rowH * 0.19, 4, rowH * 0.4)
          ctx.fillRect(x2 - 2, yTop + rowH * 0.19, 4, rowH * 0.4)
        }
      }
    }

    if (elapsedTime >= winStart && elapsedTime <= winEnd) {
      const x = ((elapsedTime - winStart) / winDur) * w
      ctx.save()
      ctx.strokeStyle = PITCH_VISUAL_COLORS.playhead
      ctx.shadowColor = PITCH_VISUAL_COLORS.playhead
      ctx.shadowBlur = editor ? 8 : 4
      ctx.lineWidth = editor ? 1.5 : 1
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
      ctx.fillStyle = PITCH_VISUAL_COLORS.playhead
      ctx.beginPath()
      ctx.moveTo(x - 5, 0)
      ctx.lineTo(x + 5, 0)
      ctx.lineTo(x, 7)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }
  }

  // The roll is pixels; these name what it holds, so an end-to-end test can
  // hold it against the Notes view and the MIDI file. Written when the notes
  // or the canvas change, not on every frame.
  let labelled: {
    canvas: HTMLCanvasElement
    notes: readonly EditableNote[]
  } | null = null
  const labelMidiCanvas = (
    canvas: HTMLCanvasElement,
    notes: readonly EditableNote[],
  ): void => {
    if (labelled?.canvas === canvas && labelled.notes === notes) return
    labelled = { canvas, notes }
    canvas.dataset.noteCount = String(notes.length)
    canvas.dataset.notePitches = notes
      .map((note) => Math.round(note.midi))
      .join(' ')
  }

  const drawMidiCanvas = () => {
    const canvas = canvasRefs.midi
    if (!canvas) return
    labelMidiCanvas(canvas, deps.melodyNotes())
    const dpr = renderScale()
    const w = canvas.width / dpr
    const h = canvas.height / dpr
    if (h <= 0) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    // Background comes from .sm-canvas CSS (var(--bg-primary)) so the
    // karaoke page's stage-glass translucency applies to these panels too.
    ctx.clearRect(0, 0, w, h)

    const notes = deps.melodyNotes()
    if (notes.length === 0) {
      ctx.fillStyle = '#484f58'
      ctx.font = '12px monospace'
      ctx.textAlign = 'center'
      ctx.fillText('MIDI notes will appear here', w / 2, h / 2)
      ctx.textAlign = 'start'
      return
    }

    const noteNames = [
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
    const rowH = h / 13
    ctx.strokeStyle = '#21262d'
    ctx.lineWidth = 0.5
    for (let i = 0; i <= 13; i++) {
      const y = i * rowH
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }

    ctx.fillStyle = '#484f58'
    ctx.font = '9px monospace'
    for (let i = 0; i < 12; i++) {
      const note = noteNames[11 - i]
      ctx.fillText(note, 3, i * rowH + rowH * 0.65 + rowH)
    }

    const midiMin = 38
    const midiMax = 96
    const midiRange = midiMax - midiMin

    const midiToY = (midi: number): number => {
      const t = (midi - midiMin) / midiRange
      return (1 - t) * (h - rowH) + rowH * 0.5
    }

    const dur = deps.duration()
    if (dur <= 0) return

    const winStart = deps.windowStart()
    const winEnd = winStart + deps.windowDuration()
    const winDur = deps.windowDuration()

    // One pill per note. The detection's broken notes were joined when it
    // became the panel melody, and an analysis keeps a split note as two.
    for (const p of notes) {
      if (p.endBeat < winStart || p.startBeat > winEnd) continue
      const x1 = Math.max(0, ((p.startBeat - winStart) / winDur) * w)
      const x2 = Math.min(w, ((p.endBeat - winStart) / winDur) * w)
      const pillW = Math.max(x2 - x1, 3)
      const y = midiToY(p.midi) - rowH * 0.34
      const pillH = rowH * 0.68
      const r = Math.min(pillH / 2, 3)

      ctx.beginPath()
      ctx.moveTo(x1 + r, y)
      ctx.lineTo(x1 + pillW - r, y)
      ctx.arcTo(x1 + pillW, y, x1 + pillW, y + r, r)
      ctx.lineTo(x1 + pillW, y + pillH - r)
      ctx.arcTo(x1 + pillW, y + pillH, x1 + pillW - r, y + pillH, r)
      ctx.lineTo(x1 + r, y + pillH)
      ctx.arcTo(x1, y + pillH, x1, y + pillH - r, r)
      ctx.lineTo(x1, y + r)
      ctx.arcTo(x1, y, x1 + r, y, r)
      ctx.closePath()
      ctx.fillStyle = 'rgba(139, 92, 246, 0.55)'
      ctx.fill()

      if (pillW > 24) {
        const noteInfo = midiToNote(p.midi)
        ctx.fillStyle = '#fff'
        ctx.font = 'bold 9px monospace'
        ctx.textAlign = 'center'
        const label = `${noteInfo.name}${noteInfo.octave}`
        ctx.fillText(label, x1 + pillW / 2, y + pillH / 2 + 3)
        ctx.textAlign = 'start'
      }
    }

    // Playhead
    const elapsedTime = deps.elapsed()
    if (elapsedTime >= winStart && elapsedTime <= winEnd) {
      const px = ((elapsedTime - winStart) / winDur) * w
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'
      ctx.lineWidth = 1
      ctx.setLineDash([4, 4])
      ctx.beginPath()
      ctx.moveTo(px, 0)
      ctx.lineTo(px, h)
      ctx.stroke()
      ctx.setLineDash([])
    }
  }

  // ── Public draw orchestration ─────────────────────────────────

  const redrawAll = () => {
    syncCanvasSizes()
    resolveLaneLabelBackdrop()
    drawWaveformOverview()
    drawLiveWaveform()
    drawPitchCanvas()
    drawMidiCanvas()
  }

  // Coalesced: resize storms (window drags, panel resizes, observer bursts)
  // collapse to one full redraw per animation frame.
  const redrawScheduler = createRedrawScheduler(redrawAll)
  const queueCanvasRedraw = () => {
    redrawScheduler.queue()
  }

  /**
   * Repaint when what the canvases are *supposed to show* changes.
   *
   * Drawing is imperative here — `redrawAll` reads these accessors but is
   * called from a frame loop, so while audio runs every change appears on the
   * next frame for free. Paused, that loop is not running, and a toggle or a
   * timing nudge sat invisible until playback resumed. Tracking the display
   * state in one effect fixes the whole class rather than sprinkling
   * `queueCanvasRedraw()` through every handler that owns one of them.
   *
   * Only inputs the user changes deliberately belong here. Per-frame data
   * (elapsed, pitch history) is already carried by the frame loop, and adding
   * it would queue a redraw from inside a redraw.
   */
  // The stage-glass slider changes a CSS variable the canvases read by hand,
  // and while playback runs the frame loop picks that up for free. Paused,
  // nothing is drawing — so without this the lane names keep the alpha they
  // were painted with until the next unrelated repaint.
  onCleanup(eventBus.on('karaoke:stage-glass', queueCanvasRedraw))

  createEffect(() => {
    deps.showNoteLabels()
    deps.showLyricLabels()
    deps.showMicLine()
    deps.showUserNoteLabels()
    deps.showScoreDiffBars()
    deps.showWordMarkers?.()
    // Both the tick positions and which one is lit: a shift of every timing
    // by -100 ms changes the array, and stepping to the next word changes
    // only the highlight.
    deps.wordMarkers?.()
    deps.activeWordMarker?.()
    deps.loopEnabled()
    deps.loopStart()
    deps.loopEnd()
    deps.pitchView?.()
    deps.selectedNoteId?.()
    // An analysis landing, an edit, a key change: the roll shows the new
    // melody at once, playing or not.
    deps.melodyNotes()
    queueCanvasRedraw()
  })

  // ── Loop marker drag state (mutable refs — no rendering) ─────

  const LOOP_HIT_PX = 8 // pixel tolerance for hit-testing markers
  let loopDragTarget: 'A' | 'B' | null = null

  let mousePanActive = false
  let mouseDidPan = false
  let mousePanStartX = 0
  let mousePanStartWin = 0
  let activePanCanvas: HTMLCanvasElement | null = null

  // Pitch edit drag (move / resize / retune). `startTime` is the time under the
  // pointer at drag start, used to compute the time delta for body moves.
  const EDIT_EDGE_PX = 6
  const EDIT_MIN_DUR = 0.05
  let editDrag: {
    note: EditableNote
    zone: 'body' | 'start' | 'end'
    startTime: number
    startRow: number
    scale: PitchCanvasScale
  } | null = null

  const clientXToTimelineRatio = (
    clientX: number,
    canvas: HTMLCanvasElement,
  ): number => {
    const rect = canvas.getBoundingClientRect()
    const layout = isOverviewCanvas(canvas)
      ? liveWaveformLaneLayout(rect.width)
      : { waveformStartX: 0, waveformWidth: rect.width }
    return Math.max(
      0,
      Math.min(
        1,
        (clientX - rect.left - layout.waveformStartX) /
          Math.max(1, layout.waveformWidth),
      ),
    )
  }

  /** Convert clientX on a timeline canvas to a time value. */
  const clientXToTime = (
    clientX: number,
    canvas: HTMLCanvasElement,
  ): number => {
    const ratio = clientXToTimelineRatio(clientX, canvas)
    return deps.windowStart() + ratio * deps.windowDuration()
  }

  /** Hit-test: the mapped word tick under clientX, or null. */
  const getWordMarkerAtX = (
    clientX: number,
    canvas: HTMLCanvasElement,
  ): WordMarker | null => {
    if (deps.showWordMarkers?.() !== true) return null
    const markers = deps.wordMarkers?.() ?? []
    if (markers.length === 0) return null
    const rect = canvas.getBoundingClientRect()
    const { waveformStartX, waveformWidth } = liveWaveformLaneLayout(rect.width)
    const win = { start: deps.windowStart(), duration: deps.windowDuration() }
    const x = clientX - rect.left - waveformStartX
    // Only the ticks actually drawn are grabbable — a thinned-away word has
    // no pixel to aim at, and hitting it would feel like a misfire.
    return nearestMarker(
      visibleMarkers(markers, win, waveformWidth),
      x,
      win,
      waveformWidth,
      MARKER_HIT_PX,
    )
  }

  /** Hit-test: is clientX within LOOP_HIT_PX of the A or B marker? */
  const getLoopMarkerAtX = (
    clientX: number,
    canvas: HTMLCanvasElement,
  ): 'A' | 'B' | null => {
    const loopEnd = deps.loopEnd()
    if (loopEnd === null) return null
    const rect = canvas.getBoundingClientRect()
    const winStart = deps.windowStart()
    const winDur = deps.windowDuration()
    const { waveformStartX, waveformWidth } = liveWaveformLaneLayout(rect.width)

    const axPx =
      (((deps.loopStart() ?? 0) - winStart) / winDur) * waveformWidth +
      waveformStartX +
      rect.left
    const bxPx =
      ((loopEnd - winStart) / winDur) * waveformWidth +
      waveformStartX +
      rect.left

    // Prefer whichever is closer if both are within tolerance
    const distA = Math.abs(clientX - axPx)
    const distB = Math.abs(clientX - bxPx)

    if (distA <= LOOP_HIT_PX && distA <= distB) return 'A'
    if (distB <= LOOP_HIT_PX) return 'B'
    return null
  }

  /** Edit mode: the editable note under the pointer on the pitch lane, if any.
   *  Pitch Studio uses octave-aware rows, matching the rendered piano roll. */
  const getEditableNoteAtPoint = (
    clientX: number,
    clientY: number,
    canvas: HTMLCanvasElement,
  ): EditableNote | null => {
    const editable = deps.editableNotes?.()
    if (editable === undefined || editable.length === 0) return null
    const rect = canvas.getBoundingClientRect()
    const time = clientXToTime(clientX, canvas)
    const scale = createPitchCanvasScale(
      true,
      editable.map((note) => note.midi),
    )
    const rowH = rect.height / scale.rowCount
    const row = Math.floor((clientY - rect.top) / rowH)
    for (const note of editable) {
      if (time < note.startBeat || time > note.endBeat) continue
      if (midiToPitchCanvasRow(note.midi, scale) === row) return note
    }
    return null
  }

  const handleCanvasPointerDown = (e: PointerEvent) => {
    const canvas = e.currentTarget as HTMLCanvasElement
    if (!deps.duration()) return
    // Secondary clicks belong exclusively to the loop context menu. Letting
    // them enter the primary pointer path arms a pan and the matching
    // pointerup is then mistaken for a click-to-seek.
    if (e.button !== 0) return

    // Pitch edit mode: grab a note to select + drag it (move / resize /
    // retune); empty click deselects (then falls through to pan).
    if (canvas === canvasRefs.pitch && deps.editMode?.() === true) {
      const note = getEditableNoteAtPoint(e.clientX, e.clientY, canvas)
      if (note !== null) {
        const rect = canvas.getBoundingClientRect()
        const winStart = deps.windowStart()
        const winDur = deps.windowDuration()
        const x1 =
          rect.left + ((note.startBeat - winStart) / winDur) * rect.width
        const x2 = rect.left + ((note.endBeat - winStart) / winDur) * rect.width
        const zone: 'body' | 'start' | 'end' =
          Math.abs(e.clientX - x1) <= EDIT_EDGE_PX
            ? 'start'
            : Math.abs(e.clientX - x2) <= EDIT_EDGE_PX
              ? 'end'
              : 'body'
        const editable = deps.editableNotes?.() ?? []
        const scale = createPitchCanvasScale(
          true,
          editable.map((editableNote) => editableNote.midi),
        )
        const startRow = Math.floor(
          (e.clientY - rect.top) / (rect.height / scale.rowCount),
        )
        editDrag = {
          note,
          zone,
          startTime: clientXToTime(e.clientX, canvas),
          startRow,
          scale,
        }
        deps.onSelectNote?.(note.id)
        deps.onBeginEdit?.()
        canvas.setPointerCapture(e.pointerId)
        queueCanvasRedraw()
        e.preventDefault()
        e.stopPropagation()
        return
      }
      deps.onSelectNote?.(null)
      queueCanvasRedraw()
    }

    const isOverview = isOverviewCanvas(canvas)
    const hit = isOverview ? getLoopMarkerAtX(e.clientX, canvas) : null

    if (hit && deps.loopEnabled()) {
      e.preventDefault()
      e.stopPropagation()
      loopDragTarget = hit
      canvas.setPointerCapture(e.pointerId)
      return
    }

    // A word tick beats a pan. It is a small target that someone aimed at,
    // and panning is available everywhere else on the lane.
    if (isOverview) {
      const marker = getWordMarkerAtX(e.clientX, canvas)
      if (marker !== null) {
        e.preventDefault()
        e.stopPropagation()
        markerDrag = {
          lineIdx: marker.lineIdx,
          wordIdx: marker.wordIdx,
          time: marker.time,
        }
        markerDragMoved = false
        canvas.setPointerCapture(e.pointerId)
        return
      }
    }

    // Initiate mouse pan
    mousePanActive = true
    mouseDidPan = false
    mousePanStartX = e.clientX
    mousePanStartWin = deps.windowStart()
    userPanning = true
    activePanCanvas = canvas
    canvas.setPointerCapture(e.pointerId)
  }

  const handleCanvasPointerMove = (e: PointerEvent) => {
    const canvas = e.currentTarget as HTMLCanvasElement

    // Pitch edit drag in progress: live-preview move / resize / retune.
    if (editDrag !== null) {
      e.preventDefault()
      const { note, zone, startTime, startRow, scale } = editDrag
      const time = clientXToTime(e.clientX, canvas)
      if (zone === 'start') {
        deps.onPreviewEdit?.(note, {
          startBeat: Math.min(time, note.endBeat - EDIT_MIN_DUR),
        })
      } else if (zone === 'end') {
        deps.onPreviewEdit?.(note, {
          endBeat: Math.max(time, note.startBeat + EDIT_MIN_DUR),
        })
      } else {
        // Body: move in time and retune by the number of lanes the pointer has
        // moved. Pitch Studio rows are octave-aware, so the note can cross an
        // octave boundary without being folded back to its pitch class.
        const dt = time - startTime
        const rect = canvas.getBoundingClientRect()
        const row = Math.floor(
          (e.clientY - rect.top) / (rect.height / scale.rowCount),
        )
        const rowDelta = row - startRow
        const startMidi = pitchCanvasRowToMidi(startRow, scale)
        const nextMidi = pitchCanvasRowToMidi(startRow + rowDelta, scale)
        deps.onPreviewEdit?.(note, {
          startBeat: note.startBeat + dt,
          endBeat: note.endBeat + dt,
          midi: note.midi + (nextMidi - startMidi),
        })
      }
      return
    }

    if (markerDrag !== null && isOverviewCanvas(canvas)) {
      e.preventDefault()
      const time = Math.max(
        0,
        Math.min(deps.duration(), clientXToTime(e.clientX, canvas)),
      )
      if (Math.abs(time - markerDrag.time) > 1e-6) markerDragMoved = true
      markerDrag = { ...markerDrag, time }
      queueCanvasRedraw()
      return
    }

    if (loopDragTarget && isOverviewCanvas(canvas)) {
      // Active drag — update loop boundary
      e.preventDefault()
      const time = clientXToTime(e.clientX, canvas)
      const clamped = Math.max(0, Math.min(deps.duration(), time))
      // A drag starts on a set B (getLoopMarkerAtX), and B comes with an A.
      const loopStart = deps.loopStart() ?? 0
      const loopEnd = deps.loopEnd() ?? deps.duration()

      if (loopDragTarget === 'A') {
        if (clamped > loopEnd - LOOP_MIN_GAP) {
          // Cross over: old B becomes A, and we are now dragging B
          deps.setLoopStart(loopEnd - LOOP_MIN_GAP)
          deps.setLoopEnd(clamped + LOOP_MIN_GAP)
          loopDragTarget = 'B'
        } else {
          deps.setLoopStart(clamped)
        }
      } else {
        if (clamped < loopStart + LOOP_MIN_GAP) {
          // Cross over: old A becomes B, and we are now dragging A
          deps.setLoopEnd(loopStart + LOOP_MIN_GAP)
          deps.setLoopStart(Math.max(0, clamped - LOOP_MIN_GAP))
          loopDragTarget = 'A'
        } else {
          deps.setLoopEnd(clamped)
        }
      }
      redrawAll()
    } else if (mousePanActive && activePanCanvas === canvas) {
      e.preventDefault()
      const deltaX = e.clientX - mousePanStartX
      if (Math.abs(deltaX) > 3) {
        mouseDidPan = true
      }
      if (mouseDidPan) {
        const rect = canvas.getBoundingClientRect()
        const timelineWidth = isOverviewCanvas(canvas)
          ? liveWaveformLaneLayout(rect.width).waveformWidth
          : rect.width
        const pxPerSec = timelineWidth / deps.windowDuration()
        const deltaTime = deltaX / pxPerSec
        const newStart = Math.max(
          0,
          Math.min(
            deps.duration() - deps.windowDuration(),
            mousePanStartWin - deltaTime,
          ),
        )
        deps.setWindowStart(newStart)
        redrawAll()
      }
    } else {
      // Hover — update cursor
      const isOverview = isOverviewCanvas(canvas)
      if (isOverview && getWordMarkerAtX(e.clientX, canvas) !== null) {
        canvas.style.cursor = 'ew-resize'
      } else if (isOverview && deps.loopEnabled() && deps.loopEnd() !== null) {
        const hit = getLoopMarkerAtX(e.clientX, canvas)
        canvas.style.cursor = hit ? 'ew-resize' : 'pointer'
      } else {
        canvas.style.cursor = 'pointer'
      }
    }
  }

  const handleCanvasPointerUp = (e: PointerEvent) => {
    const canvas = e.currentTarget as HTMLCanvasElement

    // Finish a pitch edit drag.
    if (editDrag !== null) {
      editDrag = null
      deps.onEndEdit?.()
      try {
        canvas.releasePointerCapture(e.pointerId)
      } catch {
        // pointer may already be released
      }
      e.preventDefault()
      return
    }

    if (markerDrag !== null && isOverviewCanvas(canvas)) {
      const { lineIdx, wordIdx, time } = markerDrag
      markerDrag = null
      try {
        canvas.releasePointerCapture(e.pointerId)
      } catch {
        // pointer may already be released
      }
      // A press that never moved is someone asking to go there, not to
      // retime the word they pressed.
      if (markerDragMoved) {
        deps.onWordMarkerMove?.(lineIdx, wordIdx, time)
      } else {
        deps.onWordMarkerPick?.(lineIdx, wordIdx, time)
      }
      markerDragMoved = false
      queueCanvasRedraw()
      e.preventDefault()
      return
    }

    if (loopDragTarget && isOverviewCanvas(canvas)) {
      canvas.releasePointerCapture(e.pointerId)
      loopDragTarget = null
    } else if (mousePanActive && activePanCanvas === canvas) {
      canvas.releasePointerCapture(e.pointerId)
      mousePanActive = false
      userPanning = false
      activePanCanvas = null

      if (!mouseDidPan) {
        // It was a click, not a drag. Seek!
        deps.seekTo(clientXToTime(e.clientX, canvas))
      }
    }
  }

  // ── Interaction handlers ──────────────────────────────────────

  const handleCanvasWheel = (e: WheelEvent) => {
    e.preventDefault()
    const canvas = e.currentTarget as HTMLCanvasElement
    const mouseX = clientXToTimelineRatio(e.clientX, canvas)
    const mouseTime = deps.windowStart() + mouseX * deps.windowDuration()
    const delta = e.deltaY > 0 ? 5 : -5
    const newDuration = Math.max(
      10,
      Math.min(150, deps.windowDuration() + delta),
    )
    if (newDuration === deps.windowDuration()) return
    const newStart = Math.max(0, mouseTime - mouseX * newDuration)
    deps.setWindowDuration(newDuration)
    deps.setWindowStart(newStart)
    redrawAll()
  }

  // ── Touch state (not signals — not rendered) ──────────────────

  interface ActiveTouch {
    id: number
    startX: number
    startY: number
    clientX: number
    clientY: number
  }

  let activeTouches: ActiveTouch[] = []
  let pinchStartDistance = 0
  let pinchStartWindowStart = 0
  let pinchStartWindowDuration = 0
  let userPanning = false

  const getTouchDistance = (t1: ActiveTouch, t2: ActiveTouch): number =>
    Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY)

  const handleCanvasTouchStart = (e: TouchEvent) => {
    const touches = Array.from(e.changedTouches)
    for (const t of touches) {
      const existing = activeTouches.find((at) => at.id === t.identifier)
      if (!existing) {
        activeTouches.push({
          id: t.identifier,
          startX: t.clientX,
          startY: t.clientY,
          clientX: t.clientX,
          clientY: t.clientY,
        })
      }
    }
    userPanning = true
    // Capture initial pinch state
    if (activeTouches.length >= 2) {
      pinchStartDistance = getTouchDistance(activeTouches[0], activeTouches[1])
      pinchStartWindowStart = deps.windowStart()
      pinchStartWindowDuration = deps.windowDuration()
    }
  }

  const handleCanvasTouchMove = (e: TouchEvent) => {
    e.preventDefault()

    // Update tracked touch positions
    for (const t of Array.from(e.changedTouches)) {
      const at = activeTouches.find((a) => a.id === t.identifier)
      if (at) {
        at.clientX = t.clientX
        at.clientY = t.clientY
      }
    }

    if (activeTouches.length === 1) {
      // One-finger pan: scroll horizontally without changing playback
      const touch = activeTouches[0]
      const canvas = e.currentTarget as HTMLCanvasElement
      const deltaX = touch.startX - touch.clientX
      const rect = canvas.getBoundingClientRect()
      const timelineWidth = isOverviewCanvas(canvas)
        ? liveWaveformLaneLayout(rect.width).waveformWidth
        : rect.width
      const pxPerSec = timelineWidth / deps.windowDuration()
      const deltaTime = (deltaX / pxPerSec) * 0.6
      const newStart = Math.max(
        0,
        Math.min(
          deps.duration() - deps.windowDuration(),
          deps.windowStart() + deltaTime,
        ),
      )
      deps.setWindowStart(newStart)
      // Incremental tracking: re-baseline so sensitivity stays consistent
      touch.startX = touch.clientX
      redrawAll()
    } else if (activeTouches.length >= 2) {
      const curDist = getTouchDistance(activeTouches[0], activeTouches[1])
      const dx =
        activeTouches[0].clientX -
        activeTouches[0].startX +
        (activeTouches[1].clientX - activeTouches[1].startX)
      const dy =
        activeTouches[0].clientY -
        activeTouches[0].startY +
        (activeTouches[1].clientY - activeTouches[1].startY)
      const absDx = Math.abs(dx)
      const absDy = Math.abs(dy)

      if (absDy > absDx * 1.5 && deps.onCanvasVerticalPinch) {
        // Primarily vertical pinch — delegate to layout resize
        deps.onCanvasVerticalPinch(
          (e.currentTarget as HTMLCanvasElement).dataset.canvasId ?? '',
          dy * 0.15,
        )
        // Re-baseline for incremental resize
        for (const at of activeTouches) {
          at.startX = at.clientX
          at.startY = at.clientY
        }
      } else if (pinchStartDistance > 0) {
        // Horizontal pinch — zoom (dampened for smooth scaling). The old
        // hardcoded 150s ceiling made long songs impossible to zoom out
        // of by pinch; the song's own length is the bound now.
        const ratio = curDist / pinchStartDistance
        const dampenedRatio = 1 + (ratio - 1) * 0.35
        const canvas = e.currentTarget as HTMLCanvasElement
        const midClientX =
          (activeTouches[0].clientX + activeTouches[1].clientX) / 2
        const midRatio = clientXToTimelineRatio(midClientX, canvas)
        const midTime =
          pinchStartWindowStart + midRatio * pinchStartWindowDuration
        const wanted = pinchStartWindowDuration / dampenedRatio
        const next = clampOverviewWindow(
          midTime - midRatio * wanted,
          wanted,
          deps.duration(),
        )
        if (next.duration !== deps.windowDuration()) {
          deps.setWindowDuration(next.duration)
          deps.setWindowStart(next.start)
          redrawAll()
        }
      }
    }
  }

  const handleCanvasTouchEnd = (e: TouchEvent) => {
    const endedIds = new Set(
      Array.from(e.changedTouches).map((t) => t.identifier),
    )
    activeTouches = activeTouches.filter((at) => !endedIds.has(at.id))

    // Re-baseline for remaining touches
    if (activeTouches.length === 1) {
      activeTouches[0].startX = activeTouches[0].clientX
      activeTouches[0].startY = activeTouches[0].clientY
    } else if (activeTouches.length >= 2) {
      for (const at of activeTouches) {
        at.startX = at.clientX
        at.startY = at.clientY
      }
      pinchStartDistance = getTouchDistance(activeTouches[0], activeTouches[1])
      pinchStartWindowStart = deps.windowStart()
      pinchStartWindowDuration = deps.windowDuration()
    } else {
      pinchStartDistance = 0
      userPanning = false
    }
  }

  // ── Formatting ────────────────────────────────────────────────

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60)
    const s = Math.floor(secs % 60)
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  // ── ResizeObserver lifecycle ──────────────────────────────────

  const initObserver = (): ResizeObserver => {
    observer = new ResizeObserver(queueCanvasRedraw)
    for (const ref of Object.values(canvasRefs)) {
      if (ref) observer.observe(ref)
    }
    return observer
  }

  const reconnectObserver = () => {
    if (!observer) return
    observer.disconnect()
    // Double-rAF ensures the browser has completed layout and
    // SolidJS ref callbacks have fired before we measure and redraw.
    const obs = observer
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        for (const ref of Object.values(canvasRefs)) {
          if (ref) obs.observe(ref)
        }
        redrawAll()
      })
    })
  }

  const disconnectObserver = () => {
    observer?.disconnect()
    observer = null
  }

  // Browser zoom / moving the window between monitors changes the device
  // pixel ratio without necessarily resizing any element — resync the
  // backing stores or everything renders blurry (or at the wrong scale).
  const dprWatcher = createDprWatcher(queueCanvasRedraw)
  onCleanup(() => {
    dprWatcher.dispose()
    redrawScheduler.cancel()
    disconnectObserver()
  })

  return {
    setCanvasRef,
    formatTime,
    syncCanvasSizes,
    drawWaveformOverview,
    drawLiveWaveform,
    drawPitchCanvas,
    drawMidiCanvas,
    redrawAll,
    queueCanvasRedraw,
    timelineTimeAtClientX: clientXToTime,
    handleCanvasWheel,
    handleCanvasTouchStart,
    handleCanvasTouchMove,
    handleCanvasTouchEnd,
    handleCanvasPointerDown,
    handleCanvasPointerMove,
    handleCanvasPointerUp,
    isUserPanning: () => userPanning,
    initObserver,
    reconnectObserver,
    disconnectObserver,
  }
}
