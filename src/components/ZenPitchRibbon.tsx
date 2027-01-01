// ============================================================
// ZenPitchRibbon — live pitch coach strip for the zen stage
// ============================================================
//
// A slim glass ribbon under the zen header: the target notes of the
// next few seconds flow left through a fixed "now" marker, and the
// singer's live pitch rides it as a glowing dot with a short comet
// trail. Green while the note is held (same octave-agnostic 50-cent
// judgement as the score), warm rose when off the pitch, a soft violet
// while singing between targets, and a dim ghost when silent — red
// means wrong, never resting. The dot is the trail's end while somebody
// sings; silent, it goes to the next note's height and waits there
// (lib/singer-dot.ts, the same on the TV).
//
// One small DPR-aware canvas, drawn by its own rAF loop only while the
// ribbon is visible; the trail advances only during playback. Sizing
// follows the container via ResizeObserver (never pin canvas width).

import type { Component } from 'solid-js'
import { createEffect, onCleanup } from 'solid-js'
import type { RibbonNote, SingerReading, SingerState, } from '@/features/stem-mixer/zen-pitch-ribbon'
import { judgeSinger, midiToRibbonY, notesAroundPlayhead, notesInWindow, RIBBON_AHEAD_SEC, RIBBON_BEHIND_SEC, RIBBON_NOW_RATIO, ribbonBand, ribbonBandEase, targetNoteAt, timeToX, } from '@/features/stem-mixer/zen-pitch-ribbon'
import { presentationFps, recordAnimationFrame, renderScale, } from '@/lib/device-tier'
import { createFrameRateLimiter } from '@/lib/frame-rate-limiter'
import type { DetectedPitch } from '@/lib/pitch-detector'
import { DOT_HOLD_SEC, glided, nearestOctave, waitingMidi, } from '@/lib/singer-dot'
import { KARAOKE_STAGE } from './karaoke-stage.messages'
import styles from './ZenPitchRibbon.module.css'

interface ZenPitchRibbonProps {
  playing: () => boolean
  elapsed: () => number
  notes: () => RibbonNote[]
  micPitch: () => DetectedPitch | null
}

const DOT_COLOR: Record<SingerState, string> = {
  hit: '#6ee7b7',
  off: '#fb7185',
  free: 'rgba(196, 181, 253, 0.85)',
  silent: 'rgba(238, 228, 255, 0.22)',
}

const DOT_GLOW: Record<SingerState, number> = {
  hit: 14,
  off: 9,
  free: 7,
  silent: 0,
}

interface TrailSample {
  t: number
  midi: number
  state: SingerState
}

const TRAIL_SEC = 1.2
/** Samples further apart than this, in seconds, are not one line. */
const TRAIL_GAP_SEC = 0.2

export const ZenPitchRibbon: Component<ZenPitchRibbonProps> = (props) => {
  let wrapRef: HTMLDivElement | undefined
  let canvasRef: HTMLCanvasElement | undefined
  let rafId = 0
  let trail: TrailSample[] = []
  // The band eases toward the visible notes so phrase changes glide
  // instead of snapping; kept across empty (instrumental) windows.
  let bandMin = 55
  let bandMax = 79
  // When the last frame was drawn, for the band's ease; none before the first.
  let lastDrawMs: number | null = null

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // Read once: the tier is stable for a session apart from a one-way demotion.
  const frameRate = presentationFps()

  const syncCanvasSize = (): void => {
    if (!wrapRef || !canvasRef) return
    const dpr = renderScale()
    const { clientWidth, clientHeight } = wrapRef
    const w = Math.round(clientWidth * dpr)
    const h = Math.round(clientHeight * dpr)
    if (canvasRef.width !== w || canvasRef.height !== h) {
      canvasRef.width = w
      canvasRef.height = h
    }
  }

  /** Seconds since the last frame drawn, at `nowMs`; none before the first. */
  const frameSecAt = (nowMs: number): number => {
    const since =
      lastDrawMs === null
        ? Number.POSITIVE_INFINITY
        : (nowMs - lastDrawMs) / 1000
    lastDrawMs = nowMs
    return since
  }

  /**
   * The height the singer is drawn at, null while silent. On a target it is
   * the judged one. Between targets the voice stays in the octave it was
   * just drawn in, or begins by the note to come.
   */
  const drawnMidi = (
    reading: SingerReading,
    now: number,
    waits: number | null,
  ): number | null => {
    const midi = reading.displayMidi
    if (midi === null || reading.state !== 'free') return midi
    const last = trail.at(-1)
    // The mixer's clock steps back a little now and then (audibleSongTime).
    const isHeld = last !== undefined && Math.abs(now - last.t) <= TRAIL_GAP_SEC
    return nearestOctave(
      midi,
      isHeld ? last.midi : (waits ?? (bandMin + bandMax) / 2),
    )
  }

  /** A silent singer's dot: where they were, then on its way to where it waits. */
  const silentMidi = (now: number, waits: number | null): number | null => {
    const last = trail.at(-1)
    if (last === undefined) return waits
    if (waits === null) return last.midi
    return last.midi + (waits - last.midi) * glided(now - last.t - DOT_HOLD_SEC)
  }

  const draw = (frameSec: number): void => {
    const canvas = canvasRef
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = renderScale()
    const w = canvas.width / dpr
    const h = canvas.height / dpr
    if (w <= 0 || h <= 0) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)

    const now = props.elapsed()
    const winStart = now - RIBBON_BEHIND_SEC
    const winEnd = now + RIBBON_AHEAD_SEC
    const visible = notesInWindow(props.notes(), winStart, winEnd)

    const band = ribbonBand(visible)
    if (band) {
      // Ease toward the target band (snap under reduced motion), by the time
      // the frame took, so it glides alike at any frame rate.
      const ease = reducedMotion ? 1 : ribbonBandEase(frameSec)
      bandMin += (band.minMidi - bandMin) * ease
      bandMax += (band.maxMidi - bandMax) * ease
    }
    const easedBand = { minMidi: bandMin, maxMidi: bandMax }

    const target = targetNoteAt(visible, now)
    const mic = props.micPitch()
    // The mic pipeline only runs during playback — while paused the last
    // detection is stale, so show the honest ghost instead of a frozen
    // verdict.
    const reading = props.playing()
      ? judgeSinger(mic?.frequency ?? 0, target)
      : judgeSinger(0, target)
    const waits = waitingMidi(notesAroundPlayhead(props.notes(), now), now)
    const singsAt = drawnMidi(reading, now, waits)

    // Target pills. The one under the now marker fills green while held.
    for (const note of visible) {
      const x1 = Math.max(0, timeToX(note.startBeat, winStart, winEnd, w))
      const x2 = Math.min(w, timeToX(note.endBeat, winStart, winEnd, w))
      const y = midiToRibbonY(note.midi, easedBand, h)
      const pillW = Math.max(3, x2 - x1)
      const pillH = 5
      const held = note === target && reading.state === 'hit'
      ctx.save()
      if (held) {
        ctx.shadowColor = DOT_COLOR.hit
        ctx.shadowBlur = 10
        ctx.fillStyle = 'rgba(110, 231, 183, 0.34)'
        ctx.strokeStyle = 'rgba(110, 231, 183, 0.7)'
      } else {
        ctx.fillStyle = 'rgba(238, 228, 255, 0.13)'
        ctx.strokeStyle = 'rgba(238, 228, 255, 0.22)'
      }
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.roundRect(x1, y - pillH / 2, pillW, pillH, pillH / 2)
      ctx.fill()
      ctx.stroke()
      ctx.restore()
    }

    // Now marker — a quiet hairline.
    const nowX = RIBBON_NOW_RATIO * w
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(nowX, 3)
    ctx.lineTo(nowX, h - 3)
    ctx.stroke()

    // Comet trail (skipped under reduced motion; advances only while
    // playing so pausing freezes the picture instead of smearing it).
    if (props.playing() && singsAt !== null) {
      trail.push({ t: now, midi: singsAt, state: reading.state })
    }
    trail = trail.filter((s) => now - s.t <= TRAIL_SEC && s.t <= now)
    if (!reducedMotion && trail.length > 1) {
      for (let k = 1; k < trail.length; k++) {
        const a = trail[k - 1]
        const b = trail[k]
        if (b.t - a.t > TRAIL_GAP_SEC) continue
        const age = (now - b.t) / TRAIL_SEC
        ctx.strokeStyle = DOT_COLOR[b.state]
        ctx.globalAlpha = 0.35 * (1 - age)
        ctx.lineWidth = 2
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(
          timeToX(a.t, winStart, winEnd, w),
          midiToRibbonY(a.midi, easedBand, h),
        )
        ctx.lineTo(
          timeToX(b.t, winStart, winEnd, w),
          midiToRibbonY(b.midi, easedBand, h),
        )
        ctx.stroke()
      }
      ctx.globalAlpha = 1
    }

    // The singer's dot at the now marker: where they sing, or where they will.
    const dotMidi = singsAt ?? silentMidi(now, waits)
    const y = dotMidi === null ? h / 2 : midiToRibbonY(dotMidi, easedBand, h)
    const radius = reading.state === 'hit' ? 5 : 3.5
    ctx.save()
    if (!reducedMotion && DOT_GLOW[reading.state] > 0) {
      ctx.shadowColor = DOT_COLOR[reading.state]
      ctx.shadowBlur = DOT_GLOW[reading.state]
    }
    ctx.fillStyle = DOT_COLOR[reading.state]
    ctx.beginPath()
    ctx.arc(nowX, y, radius, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  createEffect(() => {
    // Rebuild the loop when the note set identity changes is unnecessary —
    // the loop reads signals each frame. The effect exists only to own the
    // rAF lifecycle alongside the component.
    //
    // Zen mode is the one surface that is running while the user is singing,
    // so on a low-tier device its frames compete directly with pitch detection.
    // The limiter is a no-op on a capable device (`presentationFps()` is
    // Infinity there) and holds the ribbon to 30 Hz on a television.
    const limiter = Number.isFinite(frameRate)
      ? createFrameRateLimiter(frameRate)
      : null
    const tick = (timestampMs: number): void => {
      recordAnimationFrame(timestampMs)
      if (!limiter || limiter.shouldRun(timestampMs / 1000)) {
        draw(frameSecAt(timestampMs))
      }
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    onCleanup(() => cancelAnimationFrame(rafId))
  })

  const observer =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => syncCanvasSize())
      : null
  onCleanup(() => observer?.disconnect())

  return (
    <div
      ref={(el) => {
        wrapRef = el
        observer?.observe(el)
        queueMicrotask(syncCanvasSize)
      }}
      class={styles.ribbon}
      aria-label={KARAOKE_STAGE.ribbon}
      role="img"
    >
      <canvas ref={canvasRef} class={styles.canvas} />
    </div>
  )
}
