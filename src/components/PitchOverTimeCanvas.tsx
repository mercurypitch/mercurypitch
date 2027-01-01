// ============================================================
// PitchOverTimeCanvas — Scrolling pitch-over-time timeline
// ============================================================

import type { Component } from 'solid-js'
import { createSignal, onCleanup, onMount } from 'solid-js'
import { noteAxisSemitoneStep, pitchTimelineGeometry, pitchTimelineSampleX, timeAxisTicks, } from '@/components/pitch-time-axis'
import { renderScale } from '@/lib/device-tier'
import type { ScaleDegree } from '@/types'
import type { TimeStampedPitchSample } from '@/types/pitch-algorithms'

interface PitchOverTimeCanvasProps {
  samples: () => TimeStampedPitchSample[]
  isDetecting: () => boolean
  visibleWindowSeconds?: number
  zoomLevel?: () => number
  onZoomChange?: (level: number) => void
  scaleNotes?: () => ScaleDegree[]
  autoZoom?: boolean
  onAutoZoomChange?: (enabled: boolean) => void
  targetNoteMidi?: () => number | undefined
  /** Optional guide frequency (Hz) that moves over time — drawn as a vertical
   *  sliding dot so the singer can follow a glide up/down. */
  movingTarget?: () => number | null
  /**
   * The targets still to come, nearest first, as MIDI numbers. Drawn as a
   * ladder in the empty space ahead of the playhead so the singer can prepare
   * the next interval instead of meeting it.
   *
   * Spacing is by ORDER, not by clock: most drills advance on a response, so
   * the sequence is known but its timing is not. The ladder therefore says
   * "then this, then this" and never pretends to say when.
   */
  upcomingTargets?: () => number[]
}

const Y_AXIS_NOTES = [
  { label: 'C2', freq: 65.41 },
  { label: 'C3', freq: 130.81 },
  { label: 'C4', freq: 261.63 },
  { label: 'C5', freq: 523.25 },
  { label: 'C6', freq: 1046.5 },
  { label: 'C7', freq: 2093.0 },
]

const MIN_FREQ = 55 // A1
const MAX_FREQ = 2093 // C7
const LOG_MIN = Math.log2(MIN_FREQ)
const LOG_MAX = Math.log2(MAX_FREQ)
const LOG_RANGE = LOG_MAX - LOG_MIN

const AUTO_ZOOM_WINDOW_SEC = 6
const MARGIN = 32

/** How many upcoming targets the ladder shows before it stops being scannable. */
const MAX_UPCOMING = 6
/** Where the newest sample sits, as a fraction of canvas width. */
const PLAYHEAD_FRACTION = 0.45

const DOT_RADIUS = 3
const GLOW_RADIUS = 12

const ZOOM_STEPS = [1, 2, 3, 5, 8]

const NOTE_NAMES = [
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

const noteNameFromMidi = (midi: number): string => {
  const m = Math.round(midi)
  return `${NOTE_NAMES[((m % 12) + 12) % 12]}${Math.floor(m / 12) - 1}`
}

const noteNameFromFreq = (freq: number): string => {
  if (!Number.isFinite(freq) || freq <= 0) return ''
  return noteNameFromMidi(12 * Math.log2(freq / 440) + 69)
}

export const PitchOverTimeCanvas: Component<PitchOverTimeCanvasProps> = (
  props,
) => {
  let canvasRef: HTMLCanvasElement | undefined
  let ctx: CanvasRenderingContext2D | null = null
  let animFrameId: number | null = null
  let resizeObserver: ResizeObserver | null = null
  // Smoothed auto-zoom bounds (log2 Hz) carried between frames so the view
  // eases into a new range instead of snapping. Reset to null when auto-zoom
  // isn't driving the range, so it re-initializes cleanly on the next entry.
  let smoothedLogMin: number | null = null
  let smoothedLogMax: number | null = null
  // Trail of recent moving-target (guide) positions so it draws a snake-like
  // line, not just a dot. Keyed to the sample timeline for x-alignment.
  let guideTrail: Array<{ time: number; freq: number }> = []

  const [internalZoomLevel, setInternalZoomLevel] = createSignal(1)
  const [internalAutoZoom, setInternalAutoZoom] = createSignal(true)

  const currentZoom = () => props.zoomLevel?.() ?? internalZoomLevel()
  const isAutoZoom = () => props.autoZoom ?? internalAutoZoom()

  const toggleAutoZoom = () => {
    const next = !isAutoZoom()
    setInternalAutoZoom(next)
    props.onAutoZoomChange?.(next)
  }

  const visibleWindow = () => props.visibleWindowSeconds ?? 10

  const setZoom = (level: number) => {
    setInternalZoomLevel(level)
    props.onZoomChange?.(level)
  }

  const handleWheel = (e: WheelEvent) => {
    if (isAutoZoom()) return
    e.preventDefault()
    const current = currentZoom()
    const idx = ZOOM_STEPS.indexOf(current)
    if (e.deltaY < 0 && idx < ZOOM_STEPS.length - 1) {
      setZoom(ZOOM_STEPS[idx + 1]!)
    } else if (e.deltaY > 0 && idx > 0) {
      setZoom(ZOOM_STEPS[idx - 1]!)
    }
  }

  onMount(() => {
    if (!canvasRef) return
    ctx = canvasRef.getContext('2d')
    canvasRef.addEventListener('wheel', handleWheel, { passive: false })
    resizeCanvas()
    startDrawLoop()

    resizeObserver = new ResizeObserver(() => resizeCanvas())
    resizeObserver.observe(canvasRef.parentElement!)

    onCleanup(() => {
      resizeObserver?.disconnect()
      if (animFrameId !== null) cancelAnimationFrame(animFrameId)
      canvasRef?.removeEventListener('wheel', handleWheel)
    })
  })

  const resizeCanvas = () => {
    if (!canvasRef || !ctx) return
    const dpr = renderScale()
    const w = canvasRef.parentElement!.clientWidth
    const h = canvasRef.parentElement!.clientHeight
    canvasRef.width = w * dpr
    canvasRef.height = h * dpr
    canvasRef.style.width = `${w}px`
    canvasRef.style.height = `${h}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  const freqToY = (
    freq: number,
    h: number,
    logMin: number,
    logRange: number,
  ): number => {
    if (!Number.isFinite(freq) || freq <= 0) return h / 2
    const pct = (Math.log2(freq) - logMin) / logRange
    const y = h - MARGIN - pct * (h - MARGIN * 2)
    return Number.isFinite(y) ? y : h / 2
  }

  const sampleToX = (
    sampleTime: number,
    nowTime: number,
    w: number,
    reservesPreviewLane: boolean,
  ): number => {
    return pitchTimelineSampleX(
      sampleTime,
      nowTime,
      w,
      visibleWindow(),
      reservesPreviewLane,
      MARGIN,
      PLAYHEAD_FRACTION,
    )
  }

  /** The upcoming ladder as frequencies, capped and sanitised. */
  const upcomingFreqs = (): number[] => {
    const midis = props.upcomingTargets?.()
    if (midis === undefined || midis.length === 0) return []
    const out: number[] = []
    for (const midi of midis) {
      if (!Number.isFinite(midi) || midi <= 0) continue
      out.push(440 * 2 ** ((midi - 69) / 12))
      if (out.length === MAX_UPCOMING) break
    }
    return out
  }

  const startDrawLoop = () => {
    const draw = () => {
      if (!ctx || !canvasRef) return
      const w = canvasRef.clientWidth
      const h = canvasRef.clientHeight

      // Compute dynamic log range for zoom / auto-zoom
      const samples = props.samples()
      const upcoming = upcomingFreqs()
      // Presence of the accessor identifies a sequence-capable drill. Keep
      // its preview lane stable even after the final upcoming item is
      // consumed; otherwise the live trace jumps from 45% to full width on
      // the last note. Single-target drills omit the accessor entirely.
      const reservesPreviewLane = props.upcomingTargets !== undefined
      let effLogMin = LOG_MIN
      let effLogMax = LOG_MAX

      if (isAutoZoom()) {
        const now = samples.length > 0 ? samples[samples.length - 1]!.time : 0
        const windowStart = now - AUTO_ZOOM_WINDOW_SEC
        const recentFreqs: number[] = []
        for (let i = samples.length - 1; i >= 0; i--) {
          const s = samples[i]!
          if (s.time < windowStart) break
          if (s.freq !== null && s.freq > 0) recentFreqs.push(s.freq)
        }
        // The ladder counts toward the range too. Auto-zoom that framed only
        // what was already sung would push the next leap off the top of the
        // canvas — on Arpeggio Jumper that is precisely the note you needed
        // to see coming.
        if (recentFreqs.length >= 3) recentFreqs.push(...upcoming)
        if (recentFreqs.length >= 3) {
          const minF = Math.min(...recentFreqs)
          const maxF = Math.max(...recentFreqs)
          const rangeOct = Math.log2(maxF / minF)
          const centerLog = (Math.log2(minF) + Math.log2(maxF)) / 2
          // Zoom to roughly one octave when the singer stays within a small
          // range: half the sung range plus ~4 semitones (0.33 oct) of
          // headroom each side, floored at 0.5 oct so the minimum view is
          // ~1 octave total (keeps the line off the edges).
          const halfRange = Math.max(0.5, rangeOct / 2 + 0.33)
          const targetLogMin = Math.max(LOG_MIN, centerLog - halfRange)
          const targetLogMax = Math.min(LOG_MAX, centerLog + halfRange)
          // Ease toward the target bounds to avoid jumpiness frame-to-frame.
          const SMOOTH = 0.15
          smoothedLogMin =
            smoothedLogMin == null
              ? targetLogMin
              : smoothedLogMin + (targetLogMin - smoothedLogMin) * SMOOTH
          smoothedLogMax =
            smoothedLogMax == null
              ? targetLogMax
              : smoothedLogMax + (targetLogMax - smoothedLogMax) * SMOOTH
          effLogMin = smoothedLogMin
          effLogMax = smoothedLogMax
        } else {
          smoothedLogMin = null
          smoothedLogMax = null
        }
      } else {
        smoothedLogMin = null
        smoothedLogMax = null
        const zoom = currentZoom()
        if (zoom > 1) {
          let centerFreq = 440
          for (let i = samples.length - 1; i >= 0; i--) {
            const f = samples[i]!.freq
            if (f !== null && f > 0) {
              centerFreq = f
              break
            }
          }
          const centerLog = Math.log2(centerFreq)
          const halfRange = LOG_RANGE / (2 * zoom)
          effLogMin = Math.max(LOG_MIN, centerLog - halfRange)
          effLogMax = Math.min(LOG_MAX, centerLog + halfRange)
        }
      }
      const effLogRange = effLogMax - effLogMin

      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#0d1117'
      ctx.fillRect(0, 0, w, h)

      drawYAxisLabels(w, h, effLogMin, effLogRange)
      drawScaleGridLines(w, h, effLogMin, effLogRange)
      drawTargetLine(w, h, effLogMin, effLogRange, reservesPreviewLane)
      drawUpcomingTargets(w, h, effLogMin, effLogRange, upcoming)
      drawMovingTarget(w, h, effLogMin, effLogRange, reservesPreviewLane)
      drawTimeLabels(w, h, reservesPreviewLane)
      drawSamples(w, h, effLogMin, effLogRange, reservesPreviewLane)

      animFrameId = requestAnimationFrame(draw)
    }
    animFrameId = requestAnimationFrame(draw)
  }

  const drawYAxisLabels = (
    w: number,
    h: number,
    logMin: number,
    logRange: number,
  ) => {
    if (!ctx) return

    const rightX = w - 8
    const drawMark = (freq: number, label: string, faint: boolean): void => {
      const y = freqToY(freq, h, logMin, logRange)
      if (y < 4 || y > h - 4) return
      ctx!.strokeStyle = faint ? 'rgba(48,54,61,0.4)' : 'rgba(48,54,61,0.7)'
      ctx!.lineWidth = 1
      ctx!.setLineDash([4, 6])
      ctx!.beginPath()
      ctx!.moveTo(MARGIN, y)
      ctx!.lineTo(w - MARGIN, y)
      ctx!.stroke()
      ctx!.setLineDash([])
      ctx!.fillStyle = faint ? '#3b424b' : '#6e7681'
      ctx!.font = '10px sans-serif'
      ctx!.textAlign = 'right'
      ctx!.textBaseline = 'middle'
      ctx!.fillText(label, rightX, y)
    }

    // When wide, the octave C anchors are enough. When zoomed in (≤ ~2.6
    // octaves) label individual notes so the singer can see exactly where they
    // are — every semitone up close, thinning out (every other, every third…)
    // when the canvas is too short to fit them without the labels colliding.
    if (logRange > 2.6) {
      for (const note of Y_AXIS_NOTES) drawMark(note.freq, note.label, false)
      return
    }
    const step = noteAxisSemitoneStep(h - MARGIN * 2, logRange)
    const midiOf = (l: number): number => 12 * (l - Math.log2(440)) + 69
    const lo = Math.ceil(midiOf(logMin))
    const hi = Math.floor(midiOf(logMin + logRange))
    for (let m = lo; m <= hi; m++) {
      if ((m - lo) % step !== 0) continue
      const freq = 440 * 2 ** ((m - 69) / 12)
      // Octave markers (C) a touch brighter for orientation.
      drawMark(freq, noteNameFromMidi(m), m % 12 !== 0)
    }
  }

  const drawScaleGridLines = (
    w: number,
    h: number,
    logMin: number,
    logRange: number,
  ) => {
    if (!ctx) return
    const notes = props.scaleNotes?.()
    if (!notes || notes.length === 0) return

    // Build a set of semitone offsets and their names from the scale
    const semitoneMap = new Map<number, string>()
    for (const note of notes) {
      if (!semitoneMap.has(note.semitone)) {
        semitoneMap.set(note.semitone, note.name)
      }
    }
    const scaleLabelX = w - 30

    // Replicate scale pattern across all octaves in the visible range
    const logMax = logMin + logRange
    const minFreq = 2 ** logMin
    const maxFreq = 2 ** logMax
    const minMidi = Math.floor(12 * Math.log2(minFreq / 440) + 69)
    const maxMidi = Math.ceil(12 * Math.log2(maxFreq / 440) + 69)

    ctx.strokeStyle = 'rgba(88,166,255,0.22)'
    ctx.lineWidth = 1.0
    ctx.fillStyle = 'rgba(88,166,255,0.45)'
    ctx.font = '9px sans-serif'
    ctx.textAlign = 'right'
    ctx.textBaseline = 'middle'

    for (let midi = minMidi; midi <= maxMidi; midi++) {
      const semitone = ((midi % 12) + 12) % 12
      if (!semitoneMap.has(semitone)) continue

      const freq = 440 * 2 ** ((midi - 69) / 12)
      const y = freqToY(freq, h, logMin, logRange)
      if (y < 4 || y > h - 4) continue

      ctx.setLineDash([3, 6])
      ctx.beginPath()
      ctx.moveTo(MARGIN, y)
      ctx.lineTo(w - MARGIN, y)
      ctx.stroke()
      ctx.setLineDash([])

      ctx.fillText(semitoneMap.get(semitone)!, scaleLabelX, y)
    }
  }

  const drawTargetLine = (
    w: number,
    h: number,
    logMin: number,
    logRange: number,
    hasLadder: boolean,
  ) => {
    if (!ctx) return
    const targetMidi = props.targetNoteMidi?.()
    if (targetMidi == null || targetMidi <= 0) return

    const freq = 440 * 2 ** ((targetMidi - 69) / 12)
    const y = freqToY(freq, h, logMin, logRange)
    if (y < 4 || y > h - 4) return

    const label = (() => {
      const names = [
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
      // The octave of the nearest note, as the name is: a pure target a few
      // cents under a C (Drone Intonation's pure third over G#3) is that C.
      const octave = Math.floor((Math.round(targetMidi) - 12) / 12)
      return `${names[((Math.round(targetMidi) % 12) + 12) % 12]}${octave}`
    })()

    // With a ladder drawn, the line stops at the playhead: this note is what
    // is owed NOW, and running it across the lane would claim it is still the
    // target after the next rung, which it is not.
    const lineEnd = hasLadder ? w * PLAYHEAD_FRACTION : w - MARGIN
    ctx.strokeStyle = 'rgba(63,185,80,0.55)'
    ctx.lineWidth = 1.2
    ctx.setLineDash([8, 6])
    ctx.beginPath()
    ctx.moveTo(MARGIN, y)
    ctx.lineTo(lineEnd, y)
    ctx.stroke()
    ctx.setLineDash([])

    // Label pill at the end of the line — the right edge normally, tucked
    // against the playhead when the ladder owns the space beyond it.
    ctx.font = 'bold 10px sans-serif'
    const textWidth = ctx.measureText(label).width
    const pillW = textWidth + 12
    const pillH = 16
    const pillX = lineEnd - pillW
    const pillY = y - pillH / 2

    ctx.fillStyle = 'rgba(13,17,23,0.85)'
    ctx.beginPath()
    ctx.roundRect(pillX - 2, pillY, pillW, pillH, 4)
    ctx.fill()

    ctx.strokeStyle = 'rgba(63,185,80,0.5)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.roundRect(pillX - 2, pillY, pillW, pillH, 4)
    ctx.stroke()

    ctx.fillStyle = 'rgba(63,185,80,0.9)'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, pillX + pillW / 2, y)
  }

  /**
   * The "then this, then this" ladder in the empty half of the canvas.
   *
   * Rungs are evenly spaced by order and fade with distance, and a faint line
   * links the current target to the first rung and onward — so the SHAPE of
   * what is coming (a step, a fourth, an octave leap) reads before any of the
   * note names do.
   */
  const drawUpcomingTargets = (
    w: number,
    h: number,
    logMin: number,
    logRange: number,
    freqs: number[],
  ) => {
    if (!ctx) return
    if (freqs.length === 0) return

    const playheadX = w * PLAYHEAD_FRACTION
    const laneWidth = w - MARGIN - playheadX
    if (laneWidth < 40) return
    const step = laneWidth / (freqs.length + 1)
    const rungWidth = Math.min(28, step * 0.62)

    // Playhead: the boundary between what was sung and what is owed.
    ctx.strokeStyle = 'rgba(110,118,129,0.35)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(playheadX, MARGIN * 0.5)
    ctx.lineTo(playheadX, h - MARGIN)
    ctx.stroke()

    const rungs = freqs.map((freq, i) => ({
      x: playheadX + step * (i + 1),
      y: freqToY(freq, h, logMin, logRange),
      freq,
    }))

    // Connector, starting from the current target when there is one so the
    // first interval is drawn rather than inferred.
    const currentMidi = props.targetNoteMidi?.()
    const from =
      currentMidi != null && currentMidi > 0
        ? {
            x: playheadX,
            y: freqToY(
              440 * 2 ** ((currentMidi - 69) / 12),
              h,
              logMin,
              logRange,
            ),
          }
        : null
    ctx.strokeStyle = 'rgba(63,185,80,0.28)'
    ctx.lineWidth = 1
    ctx.setLineDash([3, 4])
    ctx.beginPath()
    if (from !== null) ctx.moveTo(from.x, from.y)
    else ctx.moveTo(rungs[0]!.x, rungs[0]!.y)
    for (const rung of rungs) ctx.lineTo(rung.x, rung.y)
    ctx.stroke()
    ctx.setLineDash([])

    ctx.lineCap = 'round'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'bottom'
    rungs.forEach((rung, i) => {
      if (rung.y < 6 || rung.y > h - MARGIN) return
      const alpha = Math.max(0.16, 0.62 - i * 0.09)
      ctx!.strokeStyle = `rgba(63,185,80,${alpha})`
      ctx!.lineWidth = i === 0 ? 3 : 2
      ctx!.beginPath()
      ctx!.moveTo(rung.x - rungWidth / 2, rung.y)
      ctx!.lineTo(rung.x + rungWidth / 2, rung.y)
      ctx!.stroke()

      // Only the next two carry a name — past that the shape is the message
      // and more text would just crowd the lane.
      if (i > 1) return
      ctx!.fillStyle = `rgba(63,185,80,${Math.max(0.35, alpha)})`
      ctx!.font = i === 0 ? 'bold 10px sans-serif' : '9px sans-serif'
      ctx!.fillText(noteNameFromFreq(rung.freq), rung.x, rung.y - 5)
    })
    ctx.lineCap = 'butt'
  }

  const drawMovingTarget = (
    w: number,
    h: number,
    logMin: number,
    logRange: number,
    reservesPreviewLane: boolean,
  ) => {
    if (!ctx) return
    const freq = props.movingTarget?.()
    if (freq == null || freq <= 0) {
      guideTrail = []
      return
    }
    const samples = props.samples()
    if (samples.length === 0) return
    const nowTime = samples[samples.length - 1]!.time

    // Record the guide head against the sample timeline. Update in place while
    // "now" hasn't advanced (silence) so the trail doesn't spike vertically.
    const last = guideTrail[guideTrail.length - 1]
    if (last !== undefined && last.time === nowTime) {
      last.freq = freq
    } else {
      guideTrail.push({ time: nowTime, freq })
    }
    const cutoff = nowTime - visibleWindow()
    while (guideTrail.length > 0 && guideTrail[0]!.time < cutoff) {
      guideTrail.shift()
    }

    // Trail: a snake-like line along the path the guide has taken.
    ctx.strokeStyle = 'rgba(219,109,40,0.6)'
    ctx.lineWidth = 2.5
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.beginPath()
    let started = false
    for (const g of guideTrail) {
      const gx = sampleToX(g.time, nowTime, w, reservesPreviewLane)
      const gy = freqToY(g.freq, h, logMin, logRange)
      if (!started) {
        ctx.moveTo(gx, gy)
        started = true
      } else {
        ctx.lineTo(gx, gy)
      }
    }
    if (started) ctx.stroke()

    // Glowing guide dot at the head.
    const y = freqToY(freq, h, logMin, logRange)
    const x = sampleToX(nowTime, nowTime, w, reservesPreviewLane)
    if (y < 4 || y > h - 4 || x < MARGIN || x > w - MARGIN) return
    const grad = ctx.createRadialGradient(x, y, 0, x, y, GLOW_RADIUS)
    grad.addColorStop(0, 'rgba(219,109,40,0.85)')
    grad.addColorStop(1, 'rgba(219,109,40,0)')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(x, y, GLOW_RADIUS, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#f0a868'
    ctx.beginPath()
    ctx.arc(x, y, DOT_RADIUS + 1, 0, Math.PI * 2)
    ctx.fill()
  }

  const drawTimeLabels = (
    w: number,
    h: number,
    reservesPreviewLane: boolean,
  ) => {
    if (!ctx) return

    const samples = props.samples()
    if (samples.length === 0) return

    const window = visibleWindow()
    // Match the sample-to-x mapping so ticks align with the dots.
    const { rightEdge: targetRight, axisWidth: effectiveWidth } =
      pitchTimelineGeometry(w, reservesPreviewLane, MARGIN, PLAYHEAD_FRACTION)
    if (effectiveWidth <= 0) return
    const pxPerSec = effectiveWidth / window

    ctx.fillStyle = '#484f58'
    ctx.font = '10px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    const tickY = h - MARGIN + 8

    // Relative, adaptively-spaced ticks: "now" pinned at the right, older to
    // the left. Numbers stay small (bounded by the window, not an absolute
    // clock that climbs into the hundreds) and only as many as fit are drawn,
    // so the seconds never jam together on a narrow phone canvas.
    for (const t of timeAxisTicks(effectiveWidth, window)) {
      const x = targetRight - t.secondsAgo * pxPerSec
      if (x < MARGIN - 0.5 || x > targetRight + 0.5) continue

      ctx.strokeStyle = 'rgba(48,54,61,0.5)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x, tickY)
      ctx.lineTo(x, tickY + 4)
      ctx.stroke()

      ctx.fillText(t.label, x, tickY + 4)
    }
  }

  const drawSamples = (
    w: number,
    h: number,
    logMin: number,
    logRange: number,
    reservesPreviewLane: boolean,
  ) => {
    if (!ctx) return

    const samples = props.samples()
    if (samples.length === 0) return

    const nowTime = samples[samples.length - 1]!.time

    // Collect valid points for polyline
    const validPoints: { x: number; y: number; freq: number }[] = []

    for (let i = 0; i < samples.length; i++) {
      const s = samples[i]!
      const x = sampleToX(s.time, nowTime, w, reservesPreviewLane)

      // Skip dots outside visible area
      if (x < -10 || x > w + 10) continue

      const freq = s.freq
      if (freq !== null && freq > 0) {
        const y = freqToY(freq, h, logMin, logRange)

        // Clip dots to visible Y range
        if (y < -10 || y > h + 10) continue

        validPoints.push({ x, y, freq })

        // Opacity from clarity
        const alpha = 0.15 + Math.min(1, s.clarity ?? 0) * 0.7

        ctx.fillStyle = `rgba(88,166,255,${alpha})`
        ctx.beginPath()
        ctx.arc(x, y, DOT_RADIUS, 0, Math.PI * 2)
        ctx.fill()
      } else {
        // No detection — draw a dim marker at the bottom
        ctx.fillStyle = 'rgba(248,81,73,0.3)'
        ctx.beginPath()
        ctx.arc(x, h - MARGIN - 4, 2, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // Draw polyline connecting valid points
    if (validPoints.length > 1) {
      ctx.strokeStyle = 'rgba(88,166,255,0.28)'
      ctx.lineWidth = 0.8
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(validPoints[0]!.x, validPoints[0]!.y)
      for (let i = 1; i < validPoints.length; i++) {
        ctx.lineTo(validPoints[i]!.x, validPoints[i]!.y)
      }
      ctx.stroke()
    }

    // Glow on latest valid point + note name pill
    const isActive = props.isDetecting()
    if (isActive && validPoints.length > 0) {
      const latest = validPoints[validPoints.length - 1]!
      const grad = ctx.createRadialGradient(
        latest.x,
        latest.y,
        0,
        latest.x,
        latest.y,
        GLOW_RADIUS,
      )
      grad.addColorStop(0, 'rgba(88,166,255,0.55)')
      grad.addColorStop(1, 'rgba(88,166,255,0)')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(latest.x, latest.y, GLOW_RADIUS, 0, Math.PI * 2)
      ctx.fill()

      // Bright dot center
      ctx.fillStyle = '#a0d0ff'
      ctx.beginPath()
      ctx.arc(latest.x, latest.y, DOT_RADIUS + 1, 0, Math.PI * 2)
      ctx.fill()

      // Note name pill near latest dot. Prefer an explicit sample noteName
      // (singing tab), else derive it from the dot's frequency so exercises —
      // whose samples carry no noteName — still show where the singer is.
      const latestSample = samples[samples.length - 1]
      const noteName =
        (typeof latestSample?.noteName === 'string'
          ? latestSample.noteName
          : '') || noteNameFromFreq(latest.freq)
      if (noteName !== '') {
        const nearRight = latest.x > w - 70
        const labelX = nearRight ? latest.x - 14 : latest.x + 14
        const labelY = latest.y - 10

        ctx.font = 'bold 11px sans-serif'
        const textWidth = ctx.measureText(noteName).width
        const pillW = textWidth + 10
        const pillH = 18

        // Background pill
        ctx.fillStyle = 'rgba(13,17,23,0.8)'
        ctx.beginPath()
        ctx.roundRect(
          nearRight ? labelX - textWidth - 6 : labelX - 4,
          labelY - pillH / 2,
          pillW,
          pillH,
          4,
        )
        ctx.fill()

        // Pill border
        ctx.strokeStyle = 'rgba(88,166,255,0.35)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.roundRect(
          nearRight ? labelX - textWidth - 6 : labelX - 4,
          labelY - pillH / 2,
          pillW,
          pillH,
          4,
        )
        ctx.stroke()

        // Text
        ctx.fillStyle = '#e6edf3'
        ctx.textAlign = nearRight ? 'right' : 'left'
        ctx.textBaseline = 'middle'
        ctx.fillText(noteName, labelX, labelY)
      }
    }
  }

  return (
    <div class="pitch-canvas-wrapper">
      <canvas ref={canvasRef} />
      <button
        type="button"
        class={`pitch-canvas-auto-toggle${isAutoZoom() ? ' pitch-canvas-auto-on' : ''}`}
        onClick={toggleAutoZoom}
        title={
          isAutoZoom()
            ? 'Auto-zoom is on. Click for manual.'
            : 'Manual zoom is on. Click for auto.'
        }
      >
        {isAutoZoom() ? 'AUTO' : 'MAN'}
      </button>
    </div>
  )
}
