// ============================================================
// FallingNotesCanvas — Synthesia-style falling notes visualization
// ============================================================

import type { Component } from 'solid-js'
import { createMemo, onCleanup, onMount } from 'solid-js'
import { PIANO_ROOM } from '@/components/piano/piano-room.messages'
import type { DragGestureOptions } from '@/components/shared/drag-gesture'
import { dragGesture } from '@/components/shared/drag-gesture'
import { drawAbLoopOverlay, hitTestAbLoopMarker } from '@/lib/ab-loop-canvas'
import { renderScale } from '@/lib/device-tier'
import { formatPlain } from '@/lib/i18n/format'
import { wroteNoteB } from '@/lib/note-b'
import type { FallingNote, NoteJudgment } from '@/stores/falling-notes-store'
import { setVisibleBeatWindow, showNoteLabels, } from '@/stores/falling-notes-store'

interface FallingNotesCanvasProps {
  songNotes: () => FallingNote[]
  gameState: () => string
  playheadBeat: () => number
  hitResults: () => NoteJudgment[]
  combo: () => number
  score: () => number
  totalNotes: () => number
  notesMissed: () => number
  currentPitch: () => {
    frequency: number
    noteName: string
    octave: number
    cents: number
  } | null
  isMicActive: () => boolean
  inputMode?: () => 'mic' | 'midi'
  visibleBeatWindow?: () => number
  midiHeldNotes?: () => { midi: number; velocity: number }[]
  onClickPianoOn?: (midi: number, pointerId?: number) => void
  onClickPianoMove?: (pointerId: number, midi: number) => void
  onClickPianoOff?: (pointerId?: number) => void
  onClickPianoCancel?: (pointerId: number) => void
  onReleaseAllClickPianoNotes?: () => void
  clickPianoEnabled?: () => boolean
  // ── A-B loop (beats; 0 = unset). Markers on the falling-notes lane;
  //    draggable via onMoveLoopA/B (the note area has no other pointer use). ──
  loopA?: () => number
  loopB?: () => number
  loopEnabled?: () => boolean
  onMoveLoopA?: (beat: number) => void
  onMoveLoopB?: (beat: number) => void
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  alpha: number
  color: string
  size: number
  life: number
  maxLife: number
}

const getKeyboardStartRatio = (w: number, h: number) =>
  h > w * 1.2 ? 0.7 : 0.85
// Judgment now happens at the keyboard top edge -- no separate floating line
const BLACK_KEY_HEIGHT_RATIO = 0.6
const BLACK_KEY_WIDTH_RATIO = 0.58
const getMinWhiteKeysVisible = (w: number, h: number) => (h > w * 1.2 ? 9 : 15)
const NOTE_BORDER_RADIUS = 8
const PARTICLE_BURST_COUNT = 24

const WHITE_KEY_OFFSETS = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6]
const IS_BLACK_KEY = [
  false,
  true,
  false,
  true,
  false,
  false,
  true,
  false,
  true,
  false,
  true,
  false,
]

const NOTE_COLORS: Record<string, string> = {
  C: '#e74c3c',
  'C#': '#e67e22',
  D: '#f1c40f',
  'D#': '#2ecc71',
  E: '#1abc9c',
  F: '#3498db',
  'F#': '#9b59b6',
  G: '#e91e63',
  'G#': '#ff6f00',
  A: '#00bcd4',
  'A#': '#4caf50',
  B: '#8bc34a',
}

function midiToWhiteIndex(midi: number): number {
  return Math.floor(midi / 12) * 7 + WHITE_KEY_OFFSETS[midi % 12]
}

function midiToNoteName(midi: number): string {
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
  return names[midi % 12]
}

function noteColor(midi: number): string {
  return NOTE_COLORS[midiToNoteName(midi)] ?? '#8b949e'
}

function darkenColor(hex: string, factor: number): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgb(${Math.floor(r * factor)},${Math.floor(g * factor)},${Math.floor(b * factor)})`
}

function lightenColor(hex: string, amount: number): string {
  const r = Math.min(
    255,
    parseInt(hex.slice(1, 3), 16) + Math.floor(amount * 255),
  )
  const g = Math.min(
    255,
    parseInt(hex.slice(3, 5), 16) + Math.floor(amount * 255),
  )
  const b = Math.min(
    255,
    parseInt(hex.slice(5, 7), 16) + Math.floor(amount * 255),
  )
  return `rgb(${r},${g},${b})`
}

export const FallingNotesCanvas: Component<FallingNotesCanvasProps> = (
  props,
) => {
  let canvasRef: HTMLCanvasElement | undefined
  let ctx: CanvasRenderingContext2D | null = null
  let animFrameId: number | null = null
  const particles: Particle[] = []

  // MIDI range of the loaded song. Memoized so the keyboard-layout math runs
  // once per song (when songNotes changes) instead of ~60x/second in draw(),
  // and in a single pass instead of two array spreads. Shared by all three
  // call sites (hit-test, particles, draw).
  const midiRange = createMemo<{ min: number; max: number }>(() => {
    const notes = props.songNotes()
    if (notes.length === 0) return { min: 60, max: 72 }
    let min = Infinity
    let max = -Infinity
    for (const n of notes) {
      if (n.midi < min) min = n.midi
      if (n.midi > max) max = n.midi
    }
    return { min, max }
  })

  let lastHitCount = 0
  const pianoPointerKeys = new Map<number, number | null>()
  const pianoPointerOrigins = new Map<number, { x: number; y: number }>()
  // Which A/B loop boundary the pointer is dragging in the note lane.
  let loopDrag: 'A' | 'B' | null = null

  // Beat ↔ canvas-Y mapping for the loop markers — the same formula the render
  // uses (see beatToY in draw()), recomputed on demand so the hit-test and drag
  // stay in lockstep with the drawn lines.
  const loopAxis = () => {
    const w = canvasRef?.clientWidth ?? 0
    const h = canvasRef?.clientHeight ?? 0
    const jLineY = h * getKeyboardStartRatio(w, h) // = kbTop = note-area height
    const bps = jLineY / (props.visibleBeatWindow?.() ?? 8)
    const currentBeat = props.playheadBeat()
    return {
      kbTop: jLineY,
      beatToY: (beat: number) => jLineY - (beat - currentBeat) * bps,
      beatFromClientY: (clientY: number) => {
        if (!canvasRef || bps <= 0) return 0
        const rect = canvasRef.getBoundingClientRect()
        return currentBeat + (jLineY - (clientY - rect.top)) / bps
      },
    }
  }

  // The loop marker under the pointer, if any — only in the note area above the
  // keyboard, so it never competes with the piano keys below.
  const hitLoopMarker = (clientY: number): 'A' | 'B' | null => {
    if (!canvasRef) return null
    const a = props.loopA?.() ?? 0
    const b = props.loopB?.() ?? 0
    if (a <= 0 && b <= 0) return null
    const axis = loopAxis()
    const y = clientY - canvasRef.getBoundingClientRect().top
    if (y < 0 || y > axis.kbTop) return null
    return hitTestAbLoopMarker(y, a, b, axis.beatToY)
  }

  // Hit-test: convert mouse/touch coordinates to MIDI note number
  const hitTestKeyboard = (clientX: number, clientY: number): number | null => {
    if (!canvasRef) return null
    const rect = canvasRef.getBoundingClientRect()
    const x = clientX - rect.left
    const y = clientY - rect.top
    const w = canvasRef.clientWidth
    const h = canvasRef.clientHeight

    const kbTop = h * getKeyboardStartRatio(w, h)
    if (y < kbTop) return null

    const kbHeightVal = h - kbTop
    const notes = props.songNotes()
    if (notes.length === 0) return null

    const { min: minMidi, max: maxMidi } = midiRange()
    const minWhiteLocal = midiToWhiteIndex(minMidi)
    const maxWhiteLocal = midiToWhiteIndex(maxMidi)
    const rangeWhiteLocal = maxWhiteLocal - minWhiteLocal + 1
    const displayRangeLocal = Math.max(
      rangeWhiteLocal,
      getMinWhiteKeysVisible(w, h),
    )
    const paddingLocal = Math.floor((displayRangeLocal - rangeWhiteLocal) / 2)
    const displayMinWhiteLocal = minWhiteLocal - paddingLocal
    const colWidthLocal = w / displayRangeLocal

    // Check black keys first (they sit on top of white keys)
    const blackKeyH = kbHeightVal * BLACK_KEY_HEIGHT_RATIO
    if (y < kbTop + blackKeyH) {
      for (let wi = 0; wi < displayRangeLocal; wi++) {
        const midi = whiteIndexToMidi(displayMinWhiteLocal + wi)
        const nextMidi = midi + 1
        if (nextMidi % 12 !== 0 && nextMidi % 12 !== 5) {
          if (IS_BLACK_KEY[nextMidi % 12]) {
            const bw = colWidthLocal * BLACK_KEY_WIDTH_RATIO
            const bx = wi * colWidthLocal + colWidthLocal * 0.7 - bw / 2
            if (x >= bx && x <= bx + bw) {
              return nextMidi
            }
          }
        }
      }
    }

    // White key hit-test
    const wi = Math.floor(x / colWidthLocal)
    if (wi >= 0 && wi < displayRangeLocal) {
      return whiteIndexToMidi(displayMinWhiteLocal + wi)
    }
    return null
  }

  // ── A/B marker pointer gesture ────────────────────────────────────
  // Piano keys use the multi-pointer lifecycle installed in onMount below;
  // the shared single-pointer drag owner remains dedicated to loop markers.

  const canvasDrag: DragGestureOptions = {
    canStart: (event) => hitLoopMarker(event.clientY) !== null,
    onStart: (event) => {
      const loopHit = hitLoopMarker(event.clientY)
      if (loopHit !== null) {
        loopDrag = loopHit
      }
    },
    onMove: (event) => {
      if (loopDrag !== null) {
        const beat = loopAxis().beatFromClientY(event.clientY)
        if (loopDrag === 'A') props.onMoveLoopA?.(beat)
        else props.onMoveLoopB?.(beat)
      }
    },
    onEnd: () => {
      if (loopDrag !== null) {
        loopDrag = null
      }
    },
  }

  onMount(() => {
    if (!canvasRef) return
    ctx = canvasRef.getContext('2d')
    resizeCanvas()

    const ro = new ResizeObserver(() => resizeCanvas())
    ro.observe(canvasRef.parentElement!)

    startLoop()

    // Ctrl+scroll zoom
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const step = e.deltaY < 0 ? -1 : 1
      const current = props.visibleBeatWindow?.() ?? 8
      const next = Math.max(2, Math.min(24, current + step))
      if (next !== current) {
        setVisibleBeatWindow(next)
      }
    }

    const releasePianoPointer = (
      event: PointerEvent,
      cancelled: boolean,
    ): void => {
      if (!pianoPointerKeys.has(event.pointerId)) return
      const midi = pianoPointerKeys.get(event.pointerId)
      pianoPointerKeys.delete(event.pointerId)
      pianoPointerOrigins.delete(event.pointerId)
      if (midi !== null && midi !== undefined) {
        if (cancelled && props.onClickPianoCancel !== undefined) {
          props.onClickPianoCancel(event.pointerId)
        } else {
          props.onClickPianoOff?.(event.pointerId)
        }
      }
      if (
        event.type !== 'lostpointercapture' &&
        canvasRef !== undefined &&
        canvasRef.hasPointerCapture(event.pointerId)
      ) {
        canvasRef.releasePointerCapture(event.pointerId)
      }
    }

    const releaseAllPianoPointers = (): void => {
      const pointerIds = Array.from(pianoPointerKeys.keys())
      if (pointerIds.length === 0) return
      pianoPointerKeys.clear()
      pianoPointerOrigins.clear()
      if (props.onReleaseAllClickPianoNotes !== undefined) {
        props.onReleaseAllClickPianoNotes()
      } else {
        for (const pointerId of pointerIds) {
          props.onClickPianoOff?.(pointerId)
        }
      }
      for (const pointerId of pointerIds) {
        if (canvasRef !== undefined && canvasRef.hasPointerCapture(pointerId)) {
          canvasRef.releasePointerCapture(pointerId)
        }
      }
    }

    const onPianoPointerDown = (event: PointerEvent): void => {
      if (
        props.clickPianoEnabled?.() !== true ||
        hitLoopMarker(event.clientY) !== null ||
        (event.pointerType === 'mouse' && event.button !== 0)
      ) {
        return
      }
      const midi = hitTestKeyboard(event.clientX, event.clientY)
      if (midi === null || canvasRef === undefined) return
      event.preventDefault()
      try {
        canvasRef.setPointerCapture(event.pointerId)
      } catch {
        return
      }
      pianoPointerKeys.set(event.pointerId, midi)
      pianoPointerOrigins.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      })
      props.onClickPianoOn?.(midi, event.pointerId)
    }

    const onPianoPointerMove = (event: PointerEvent): void => {
      if (!pianoPointerKeys.has(event.pointerId)) return
      const origin = pianoPointerOrigins.get(event.pointerId)
      if (
        origin !== undefined &&
        Math.abs(event.clientX - origin.x) < 5 &&
        Math.abs(event.clientY - origin.y) < 5
      ) {
        return
      }

      const previousMidi = pianoPointerKeys.get(event.pointerId) ?? null
      const nextMidi = hitTestKeyboard(event.clientX, event.clientY)
      if (previousMidi === nextMidi) return
      pianoPointerKeys.set(event.pointerId, nextMidi)

      if (previousMidi === null && nextMidi !== null) {
        props.onClickPianoOn?.(nextMidi, event.pointerId)
      } else if (previousMidi !== null && nextMidi === null) {
        props.onClickPianoOff?.(event.pointerId)
      } else if (nextMidi !== null) {
        if (props.onClickPianoMove !== undefined) {
          props.onClickPianoMove(event.pointerId, nextMidi)
        } else {
          props.onClickPianoOff?.(event.pointerId)
          props.onClickPianoOn?.(nextMidi, event.pointerId)
        }
      }
    }

    const onPianoPointerUp = (event: PointerEvent): void =>
      releasePianoPointer(event, false)
    const onPianoPointerCancel = (event: PointerEvent): void =>
      releasePianoPointer(event, true)
    const onPianoLostPointerCapture = (event: PointerEvent): void =>
      releasePianoPointer(event, true)

    canvasRef.addEventListener('pointerdown', onPianoPointerDown)
    canvasRef.addEventListener('pointermove', onPianoPointerMove)
    canvasRef.addEventListener('pointerup', onPianoPointerUp)
    canvasRef.addEventListener('pointercancel', onPianoPointerCancel)
    canvasRef.addEventListener('lostpointercapture', onPianoLostPointerCapture)

    const onPointerHover = (event: PointerEvent): void => {
      // Idle hover: show a resize cursor over a loop marker.
      if (
        pianoPointerKeys.size === 0 &&
        loopDrag === null &&
        canvasRef !== undefined
      ) {
        canvasRef.style.cursor =
          hitLoopMarker(event.clientY) !== null ? 'ns-resize' : ''
      }
    }
    canvasRef.addEventListener('pointermove', onPointerHover)

    // Touch pinch-to-zoom (only for multi-touch; single-finger is piano click)
    let pinchStartDist = 0
    let pinchStartWindow = 0
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        // Pinch takes ownership from every active piano pointer atomically.
        releaseAllPianoPointers()
        pinchStartDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY,
        )
        pinchStartWindow = props.visibleBeatWindow?.() ?? 8
      }
    }
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 2 || pinchStartDist === 0) return
      e.preventDefault()
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY,
      )
      const scale = pinchStartDist / dist
      const next = Math.max(
        2,
        Math.min(24, Math.round(pinchStartWindow * scale)),
      )
      setVisibleBeatWindow(next)
    }
    const onTouchEnd = () => {
      pinchStartDist = 0
    }

    canvasRef.addEventListener('wheel', onWheel, { passive: false })
    canvasRef.addEventListener('touchstart', onTouchStart, { passive: true })
    canvasRef.addEventListener('touchmove', onTouchMove, { passive: false })
    canvasRef.addEventListener('touchend', onTouchEnd)

    onCleanup(() => {
      releaseAllPianoPointers()
      ro.disconnect()
      canvasRef?.removeEventListener('wheel', onWheel)
      canvasRef?.removeEventListener('pointerdown', onPianoPointerDown)
      canvasRef?.removeEventListener('pointermove', onPianoPointerMove)
      canvasRef?.removeEventListener('pointerup', onPianoPointerUp)
      canvasRef?.removeEventListener('pointercancel', onPianoPointerCancel)
      canvasRef?.removeEventListener(
        'lostpointercapture',
        onPianoLostPointerCapture,
      )
      canvasRef?.removeEventListener('pointermove', onPointerHover)
      canvasRef?.removeEventListener('touchstart', onTouchStart)
      canvasRef?.removeEventListener('touchmove', onTouchMove)
      canvasRef?.removeEventListener('touchend', onTouchEnd)
      if (animFrameId !== null) cancelAnimationFrame(animFrameId)
    })
  })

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
  }

  const startLoop = () => {
    const loop = () => {
      spawnHitParticles()
      updateParticles()
      draw()
      animFrameId = requestAnimationFrame(loop)
    }
    animFrameId = requestAnimationFrame(loop)
  }

  // ── Particle System ──────────────────────────────────────────

  const spawnHitParticles = () => {
    const results = props.hitResults()
    if (results.length === lastHitCount) return

    for (let i = lastHitCount; i < results.length; i++) {
      const r = results[i]
      if (!ctx || !canvasRef) continue
      const w = canvasRef.clientWidth
      const h = canvasRef.clientHeight
      const jLineY = h * getKeyboardStartRatio(w, h)
      const col = midiToWhiteIndex(r.midiNote)

      const activeNotes = props.songNotes()
      if (activeNotes.length === 0) continue
      const { min: pMinMidi, max: pMaxMidi } = midiRange()
      const pMinWhite = midiToWhiteIndex(pMinMidi)
      const pMaxWhite = midiToWhiteIndex(pMaxMidi)
      const pRange = pMaxWhite - pMinWhite + 1
      const pDisplay = Math.max(pRange, getMinWhiteKeysVisible(w, h))
      const pPad = Math.floor((pDisplay - pRange) / 2)
      const pDisplayMin = pMinWhite - pPad
      const pColWidth = w / pDisplay
      const x = (col - pDisplayMin) * pColWidth + pColWidth / 2

      const isMiss = r.timing === 'miss'
      const isPerfect = r.timing === 'perfect'
      const color = isMiss ? '#f85149' : isPerfect ? '#ffd700' : '#3fb950'
      const burstCount = isPerfect
        ? PARTICLE_BURST_COUNT + 6
        : PARTICLE_BURST_COUNT

      for (let p = 0; p < burstCount; p++) {
        const angle = Math.random() * Math.PI * 2
        const speed = 60 + Math.random() * 200
        particles.push({
          x,
          y: jLineY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 80,
          alpha: 1,
          color,
          size: 1.5 + Math.random() * 3,
          life: 0,
          maxLife: 0.35 + Math.random() * 0.5,
        })
      }
    }
    lastHitCount = results.length
  }

  const updateParticles = () => {
    const dt = 1 / 60
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += 140 * dt
      p.life += dt
      p.alpha = Math.max(0, 1 - p.life / p.maxLife)
      if (p.alpha <= 0) particles.splice(i, 1)
    }
  }

  const drawParticles = () => {
    if (!ctx) return
    for (const p of particles) {
      ctx.globalAlpha = p.alpha
      // Trail effect — draw smaller fading dot behind
      if (p.alpha > 0.3) {
        const trailAlpha = p.alpha * 0.4
        ctx.globalAlpha = trailAlpha
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(
          p.x - p.vx * 0.015,
          p.y - p.vy * 0.015,
          p.size * 0.6,
          0,
          Math.PI * 2,
        )
        ctx.fill()
      }
      ctx.globalAlpha = p.alpha
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  // ── Main Draw ────────────────────────────────────────────────

  const draw = () => {
    if (!ctx || !canvasRef) return
    const w = canvasRef.clientWidth
    const h = canvasRef.clientHeight
    if (w <= 0 || h <= 0) return

    ctx.clearRect(0, 0, w, h)

    // Background
    ctx.fillStyle = '#0d1117'
    ctx.fillRect(0, 0, w, h)

    const notes = props.songNotes()
    if (notes.length === 0) {
      drawEmptyState(w, h)
      return
    }

    const jLineY = h * getKeyboardStartRatio(w, h)
    const kbTop = h * getKeyboardStartRatio(w, h)
    const kbHeight = h - kbTop
    const noteAreaH = jLineY

    // Compute column layout with minimum visible range for good scaling
    const { min: minMidi, max: maxMidi } = midiRange()
    const minWhite = midiToWhiteIndex(minMidi)
    const maxWhite = midiToWhiteIndex(maxMidi)
    const rangeWhite = maxWhite - minWhite + 1
    const displayRange = Math.max(rangeWhite, getMinWhiteKeysVisible(w, h))
    const padding = Math.floor((displayRange - rangeWhite) / 2)
    const displayMinWhite = minWhite - padding
    const colWidth = w / displayRange

    const currentBeat = props.playheadBeat()
    const visibleBeats = props.visibleBeatWindow?.() ?? 8
    const bps = noteAreaH / visibleBeats

    const beatToY = (beat: number) => jLineY - (beat - currentBeat) * bps

    // Draw grid guide lines
    drawGridLines(w, noteAreaH, currentBeat, bps, jLineY)

    // Clip notes so they are consumed by the piano keyboard
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, w, kbTop)
    ctx.clip()

    // Index judgments by note id once per frame (avoids an O(n^2) find per note).
    const judgmentById = new Map(
      props.hitResults().map((r) => [r.itemIndex, r] as const),
    )

    // Draw notes
    for (const note of notes) {
      const endBeat = note.startBeat + note.duration
      const y = beatToY(endBeat)
      const noteH = Math.max(note.duration * bps, 8)
      if (y + noteH < 0 || y > kbTop) continue // off-screen or past piano

      const col = midiToWhiteIndex(note.midi)
      const x = (col - displayMinWhite) * colWidth
      const isBlack = IS_BLACK_KEY[note.midi % 12]
      const wNote = isBlack ? colWidth * 0.52 : colWidth * 0.82
      const xOffset = (colWidth - wNote) / 2

      // Determine if note has been judged
      const judgment = judgmentById.get(note.id)
      const isJudged = judgment !== undefined
      const wasMiss = judgment?.timing === 'miss'
      const wasHit = isJudged && !wasMiss

      // Color and gradient
      let fillColor: string
      let useGradient = false
      if (note.isBacking === true) {
        fillColor = noteColor(note.midi)
        useGradient = true
      } else if (wasMiss) {
        fillColor = '#f8514999'
      } else if (wasHit) {
        fillColor = '#3fb95099'
      } else if (note.startBeat <= currentBeat && currentBeat <= endBeat) {
        fillColor = '#f0f6fc'
      } else {
        const base = noteColor(note.midi)
        fillColor = base
        useGradient = true
      }

      // Border
      let strokeColor = 'transparent'
      if (note.isBacking !== true) {
        if (wasMiss) strokeColor = '#f85149'
        else if (wasHit) strokeColor = '#3fb950'
        else if (note.startBeat <= currentBeat && currentBeat <= endBeat)
          strokeColor = '#ffffff'
      }

      // Shadow beneath note
      const drawShadow = useGradient && note.isBacking !== true
      if (drawShadow) ctx.save()
      if (note.isBacking === true) {
        ctx.globalAlpha = 0.35
      } else if (wasMiss) {
        ctx.globalAlpha = 0.3
      } else {
        ctx.globalAlpha = 0.92
      }
      if (drawShadow) {
        ctx.shadowColor = 'rgba(0,0,0,0.4)'
        ctx.shadowBlur = 4
        ctx.shadowOffsetY = 2
      }

      // Draw note rectangle with gradient or flat fill
      if (useGradient) {
        const grad = ctx.createLinearGradient(
          x + xOffset,
          y,
          x + xOffset,
          y + noteH,
        )
        grad.addColorStop(0, lightenColor(fillColor, 0.35))
        grad.addColorStop(0.3, fillColor)
        grad.addColorStop(0.7, darkenColor(fillColor, 0.85))
        grad.addColorStop(1, darkenColor(fillColor, 0.65))
        ctx.fillStyle = grad
      } else {
        ctx.fillStyle = fillColor
      }

      ctx.strokeStyle = strokeColor
      ctx.lineWidth = strokeColor !== 'transparent' ? 2.5 : 0
      ctx.beginPath()
      const r = Math.min(NOTE_BORDER_RADIUS, noteH / 2)
      ctx.moveTo(x + xOffset + r, y)
      ctx.lineTo(x + xOffset + wNote - r, y)
      ctx.arcTo(x + xOffset + wNote, y, x + xOffset + wNote, y + r, r)
      ctx.lineTo(x + xOffset + wNote, y + noteH - r)
      ctx.arcTo(
        x + xOffset + wNote,
        y + noteH,
        x + xOffset + wNote - r,
        y + noteH,
        r,
      )
      ctx.lineTo(x + xOffset + r, y + noteH)
      ctx.arcTo(x + xOffset, y + noteH, x + xOffset, y + noteH - r, r)
      ctx.lineTo(x + xOffset, y + r)
      ctx.arcTo(x + xOffset, y, x + xOffset + r, y, r)
      ctx.closePath()
      ctx.fill()
      if (strokeColor !== 'transparent') ctx.stroke()

      if (drawShadow) ctx.restore()
      ctx.globalAlpha = 1

      // Note name label — always visible when showNoteLabels is on
      if (showNoteLabels() && note.isBacking !== true) {
        const noteName = midiToNoteName(note.midi)
        const octave = Math.floor(note.midi / 12) - 1
        const labelFontSize = Math.max(9, Math.min(noteH * 0.5, 13))
        ctx.fillStyle = wasMiss
          ? '#f85149'
          : wasHit
            ? '#3fb950'
            : isJudged
              ? '#8b949e'
              : '#ffffff'
        ctx.font = `bold ${labelFontSize}px sans-serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(
          `${noteName}${octave}`,
          x + xOffset + wNote / 2,
          y + noteH / 2,
        )
      }
    }

    ctx.restore()

    // A-B loop markers — horizontal lines across the falling-notes lane at the
    // loop beats (read-only; set/drag them from the song bar's seek rail).
    drawLoopMarkers(w, jLineY, beatToY)

    // Draw keyboard-top glow (subtle indicator where notes get consumed)
    drawKeyboardTopGlow(w, jLineY)

    // Draw keyboard
    drawKeyboard(
      w,
      kbTop,
      kbHeight,
      displayMinWhite,
      displayRange,
      colWidth,
      currentBeat,
      notes,
      jLineY,
    )

    // Draw pitch indicator on keyboard
    drawPitchIndicator(
      w,
      kbTop,
      kbHeight,
      displayMinWhite,
      displayRange,
      colWidth,
    )

    // Draw particles on top
    drawParticles()

    // Draw HUD overlay
    drawHUD(w, h)
  }

  // ── A-B loop markers ─────────────────────────────────────────
  // Horizontal lines across the note lane at the loop beats (the shared
  // overlay helper, in 'horizontal' orientation since this canvas scrolls in
  // Y), clipped to the note area [0, noteAreaH] so it never overlaps the
  // keyboard. Draggable — see loopAxis / hitLoopMarker below.
  const drawLoopMarkers = (
    w: number,
    noteAreaH: number,
    beatToY: (beat: number) => number,
  ) => {
    if (!ctx) return
    drawAbLoopOverlay(ctx, {
      a: props.loopA?.() ?? 0,
      b: props.loopB?.() ?? 0,
      enabled: props.loopEnabled?.() ?? false,
      posOf: beatToY,
      orientation: 'horizontal',
      crossExtent: w,
      clipMin: 0,
      clipMax: noteAreaH,
      flag: 'pill',
    })
  }

  // ── Keyboard Top Glow ────────────────────────────────────────

  const drawKeyboardTopGlow = (w: number, y: number) => {
    if (!ctx) return
    // Subtle upward glow at the keyboard top edge. Notes are "consumed"
    // here, so we draw a thin gradient that fades into the note area.
    const shimmerAlpha = 0.2 + 0.1 * Math.sin(performance.now() / 800)
    const glow = ctx.createLinearGradient(0, y - 10, 0, y + 2)
    glow.addColorStop(0, 'rgba(120,200,255,0)')
    glow.addColorStop(0.6, `rgba(120,200,255,${shimmerAlpha * 0.35})`)
    glow.addColorStop(1, `rgba(120,200,255,${shimmerAlpha * 0.6})`)
    ctx.fillStyle = glow
    ctx.fillRect(0, y - 10, w, 12)
  }

  // ── Grid Lines ────────────────────────────────────────────────

  const drawGridLines = (
    w: number,
    noteAreaH: number,
    currentBeat: number,
    bps: number,
    jLineY: number,
  ) => {
    if (!ctx) return
    const visibleBeats = props.visibleBeatWindow?.() ?? 8
    const startBeat = currentBeat
    const endBeat = currentBeat + visibleBeats

    ctx.strokeStyle = 'rgba(60,66,76,0.3)'
    ctx.lineWidth = 0.5

    for (let b = Math.floor(startBeat); b <= Math.ceil(endBeat); b++) {
      const y = jLineY - (b - currentBeat) * bps
      if (y < 0 || y > noteAreaH) continue

      const isBar = b % 4 === 0
      if (isBar) {
        ctx.strokeStyle = 'rgba(80,86,96,0.28)'
        ctx.lineWidth = 1
        ctx.setLineDash([4, 4])
      } else {
        ctx.strokeStyle = 'rgba(60,66,76,0.18)'
        ctx.lineWidth = 0.5
        ctx.setLineDash([])
      }

      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()

      if (isBar) {
        const barNum = Math.floor(b / 4) + 1
        ctx.fillStyle = 'rgba(139,148,158,0.4)'
        ctx.font = '10px sans-serif'
        ctx.textAlign = 'left'
        ctx.fillText(PIANO_ROOM.bar({ bar: barNum }), 6, y - 4)
      }
    }
    ctx.setLineDash([])
  }

  // ── Virtual Keyboard ─────────────────────────────────────────

  const drawKeyboard = (
    w: number,
    kbTop: number,
    kbHeight: number,
    minWhite: number,
    rangeWhite: number,
    colWidth: number,
    _currentBeat: number,
    _notes: FallingNote[],
    _jLineY: number,
  ) => {
    if (!ctx) return

    // Keyboard background with subtle gradient
    const bgGrad = ctx.createLinearGradient(0, kbTop, 0, kbTop + kbHeight)
    bgGrad.addColorStop(0, '#1a1f2b')
    bgGrad.addColorStop(1, '#0f131a')
    ctx.fillStyle = bgGrad
    ctx.fillRect(0, kbTop, w, kbHeight)

    // Top border
    ctx.strokeStyle = '#3a4050'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(0, kbTop)
    ctx.lineTo(w, kbTop)
    ctx.stroke()

    const blackKeyH = kbHeight * BLACK_KEY_HEIGHT_RATIO
    const keyRadius = Math.min(colWidth * 0.12, 4)

    // Draw white keys first with 3D ivory gradient
    for (let wi = 0; wi < rangeWhite; wi++) {
      const x = wi * colWidth

      // 3D ivory gradient
      const wGrad = ctx.createLinearGradient(x, kbTop, x, kbTop + kbHeight)
      wGrad.addColorStop(0, '#fafbfc')
      wGrad.addColorStop(0.15, '#e8ecf0')
      wGrad.addColorStop(0.5, '#d4d8de')
      wGrad.addColorStop(0.85, '#c4c9d1')
      wGrad.addColorStop(1, '#b0b5bd')
      ctx.fillStyle = wGrad

      // Rounded bottom corners
      ctx.beginPath()
      ctx.moveTo(x + 1, kbTop + 1)
      ctx.lineTo(x + colWidth - 1, kbTop + 1)
      ctx.lineTo(x + colWidth - 1, kbTop + kbHeight - keyRadius)
      ctx.arcTo(
        x + colWidth - 1,
        kbTop + kbHeight - 1,
        x + colWidth - keyRadius,
        kbTop + kbHeight - 1,
        keyRadius,
      )
      ctx.lineTo(x + 1 + keyRadius, kbTop + kbHeight - 1)
      ctx.arcTo(
        x + 1,
        kbTop + kbHeight - 1,
        x + 1,
        kbTop + kbHeight - keyRadius,
        keyRadius,
      )
      ctx.closePath()
      ctx.fill()

      // Subtle inner shadow edge at key bottom
      ctx.strokeStyle = '#9da3ad'
      ctx.lineWidth = 0.5
      ctx.stroke()

      // Key separator
      ctx.strokeStyle = '#0d1117'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(x, kbTop)
      ctx.lineTo(x, kbTop + kbHeight)
      ctx.stroke()
    }

    // Draw black keys with 3D dark gradient
    for (let wi = 0; wi < rangeWhite; wi++) {
      const midi = whiteIndexToMidi(minWhite + wi)
      const nextMidi = midi + 1
      if (nextMidi % 12 !== 0 && nextMidi % 12 !== 5) {
        const nextIsBlack = IS_BLACK_KEY[nextMidi % 12]
        if (nextIsBlack) {
          const bw = colWidth * BLACK_KEY_WIDTH_RATIO
          const bx = wi * colWidth + colWidth * 0.7 - bw / 2

          // 3D dark gradient
          const bGrad = ctx.createLinearGradient(
            bx,
            kbTop,
            bx + bw,
            kbTop + blackKeyH,
          )
          bGrad.addColorStop(0, '#3a3e45')
          bGrad.addColorStop(0.3, '#1a1c22')
          bGrad.addColorStop(0.7, '#0d0e14')
          bGrad.addColorStop(1, '#1f2128')
          ctx.fillStyle = bGrad

          const bRadius = Math.min(bw * 0.15, 3)
          ctx.beginPath()
          ctx.moveTo(bx, kbTop + 1)
          ctx.lineTo(bx + bw, kbTop + 1)
          ctx.lineTo(bx + bw, kbTop + blackKeyH - bRadius)
          ctx.arcTo(
            bx + bw,
            kbTop + blackKeyH,
            bx + bw - bRadius,
            kbTop + blackKeyH,
            bRadius,
          )
          ctx.lineTo(bx + bRadius, kbTop + blackKeyH)
          ctx.arcTo(
            bx,
            kbTop + blackKeyH,
            bx,
            kbTop + blackKeyH - bRadius,
            bRadius,
          )
          ctx.closePath()
          ctx.fill()

          // Subtle highlight on black key top
          ctx.strokeStyle = 'rgba(255,255,255,0.08)'
          ctx.lineWidth = 1
          ctx.stroke()
        }
      }
    }

    // Highlight keys for notes at judgment line
    for (const note of _notes) {
      const endBeat = note.startBeat + note.duration
      const atLine = note.startBeat <= _currentBeat && _currentBeat <= endBeat
      if (!atLine) continue

      const col = midiToWhiteIndex(note.midi)
      const wi = col - minWhite
      if (wi < 0 || wi >= rangeWhite) continue
      const x = wi * colWidth

      const hlGrad = ctx.createLinearGradient(x, kbTop, x, kbTop + kbHeight)
      hlGrad.addColorStop(0, 'rgba(56,139,253,0.45)')
      hlGrad.addColorStop(1, 'rgba(56,139,253,0.25)')
      ctx.fillStyle = hlGrad
      ctx.fillRect(x + 1, kbTop + 1, colWidth - 2, kbHeight - 2)
    }

    // Highlight keys being pressed via MIDI input
    const held = props.midiHeldNotes?.()
    if (held && held.length > 0) {
      for (const e of held) {
        const isBlackKey = IS_BLACK_KEY[e.midi % 12]
        const col = midiToWhiteIndex(e.midi)
        const wi = col - minWhite
        if (wi < 0 || wi >= rangeWhite) continue

        // Velocity-based opacity for subtlety
        const opacity = 0.15 + (e.velocity / 127) * 0.25

        if (isBlackKey) {
          const bw = colWidth * BLACK_KEY_WIDTH_RATIO
          const bx = wi * colWidth + colWidth * 0.7 - bw / 2
          const blackKeyH = kbHeight * BLACK_KEY_HEIGHT_RATIO
          const bRadius = Math.min(bw * 0.15, 3)

          // Subtle lighter overlay for pressed black keys
          ctx.fillStyle = `rgba(255,255,255,${opacity * 0.5})`
          ctx.beginPath()
          ctx.moveTo(bx, kbTop + 1)
          ctx.lineTo(bx + bw, kbTop + 1)
          ctx.lineTo(bx + bw, kbTop + blackKeyH - bRadius)
          ctx.arcTo(
            bx + bw,
            kbTop + blackKeyH,
            bx + bw - bRadius,
            kbTop + blackKeyH,
            bRadius,
          )
          ctx.lineTo(bx + bRadius, kbTop + blackKeyH)
          ctx.arcTo(
            bx,
            kbTop + blackKeyH,
            bx,
            kbTop + blackKeyH - bRadius,
            bRadius,
          )
          ctx.closePath()
          ctx.fill()
        } else {
          const x = wi * colWidth

          // Subtle darker gradient for pressed white keys, simulating depth
          const midiGrad = ctx.createLinearGradient(
            x,
            kbTop,
            x,
            kbTop + kbHeight,
          )
          midiGrad.addColorStop(0, `rgba(0,0,0,${opacity})`)
          midiGrad.addColorStop(1, `rgba(0,0,0,${opacity * 0.2})`)
          ctx.fillStyle = midiGrad
          ctx.fillRect(x + 1, kbTop + 1, colWidth - 2, kbHeight - 2)

          // Very subtle blue tint at the bottom edge
          ctx.fillStyle = `rgba(56,180,255,${opacity * 0.6})`
          ctx.fillRect(x + 1, kbTop + kbHeight - 6, colWidth - 2, 4)
        }
      }
    }

    // Finally, draw note labels on top of all highlights
    for (let wi = 0; wi < rangeWhite; wi++) {
      const x = wi * colWidth
      const midi = whiteIndexToMidi(minWhite + wi)
      const noteName = midiToNoteName(midi)
      if (noteName === 'B') wroteNoteB(canvasRef)
      const octave = Math.floor(midi / 12) - 1
      ctx.fillStyle = '#1a1f2b'
      ctx.font = `${Math.max(8, Math.min(colWidth * 0.65, 11))}px sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'bottom'
      ctx.fillText(
        `${noteName}${octave}`,
        x + colWidth / 2,
        kbTop + kbHeight - 5,
      )
    }
  }

  // ── Pitch Indicator ───────────────────────────────────────────

  const noteNameToMidi = (noteName: string, octave: number): number => {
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
    const semitone = names.indexOf(noteName)
    if (semitone < 0) return 60
    return (octave + 1) * 12 + semitone
  }

  const drawPitchIndicator = (
    _w: number,
    kbTop: number,
    kbHeight: number,
    minWhite: number,
    rangeWhite: number,
    colWidth: number,
  ) => {
    if (!ctx) return
    const pitch = props.currentPitch()
    const isMidi = props.inputMode?.() === 'midi'
    const hasInput =
      props.isMicActive() || isMidi || activePianoNotes().length > 0
    if (!pitch || !hasInput) return

    const midi = noteNameToMidi(pitch.noteName, pitch.octave)
    const col = midiToWhiteIndex(midi)
    const wi = col - minWhite
    if (wi < -0.5 || wi > rangeWhite + 0.5) return

    const x = wi * colWidth + colWidth / 2
    const y = kbTop + kbHeight * 0.25

    // Glow
    const glow = ctx.createRadialGradient(x, y, 0, x, y, colWidth * 0.7)
    glow.addColorStop(0, 'rgba(56,200,120,0.7)')
    glow.addColorStop(0.5, 'rgba(56,200,120,0.25)')
    glow.addColorStop(1, 'rgba(56,200,120,0)')
    ctx.fillStyle = glow
    ctx.fillRect(
      x - colWidth * 0.7,
      y - colWidth * 0.7,
      colWidth * 1.4,
      colWidth * 1.4,
    )

    // Dot
    ctx.fillStyle = '#3fb950'
    ctx.beginPath()
    ctx.arc(x, y, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#f0f6fc'
    ctx.lineWidth = 2
    ctx.stroke()

    // Label
    const labelY = kbTop - 8
    ctx.fillStyle = 'rgba(0,0,0,0.7)'
    const labelW =
      ctx.measureText(`${pitch.noteName}${pitch.octave}`).width + 12
    ctx.fillRect(x - labelW / 2, labelY - 14, labelW, 18)

    ctx.fillStyle = '#3fb950'
    ctx.font = 'bold 12px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(`${pitch.noteName}${pitch.octave}`, x, labelY - 5)

    // Cents deviation
    if (pitch.cents !== 0) {
      const centsStr =
        pitch.cents > 0
          ? `+${Math.round(pitch.cents)}¢`
          : `${Math.round(pitch.cents)}¢`
      ctx.fillStyle =
        Math.abs(pitch.cents) < 15
          ? '#3fb950'
          : Math.abs(pitch.cents) < 30
            ? '#f1c40f'
            : '#f85149'
      ctx.font = '9px sans-serif'
      ctx.fillText(centsStr, x, labelY - 28)
    }
  }

  // ── HUD Overlay ──────────────────────────────────────────────

  const drawHUD = (w: number, _h: number) => {
    if (!ctx) return
    const gs = props.gameState()
    if (gs === 'idle') return

    const s = props.score()
    const c = props.combo()
    const t = props.totalNotes()
    const m = props.notesMissed()

    // Glass-morphism overlay
    const glassGrad = ctx.createLinearGradient(0, 0, 0, 48)
    glassGrad.addColorStop(0, 'rgba(13,17,23,0.85)')
    glassGrad.addColorStop(0.6, 'rgba(13,17,23,0.75)')
    glassGrad.addColorStop(1, 'rgba(13,17,23,0.45)')
    ctx.fillStyle = glassGrad
    ctx.fillRect(0, 0, w, 48)

    // Subtle bottom border
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(0, 48)
    ctx.lineTo(w, 48)
    ctx.stroke()

    // Set consistent text baseline for the entire HUD
    ctx.textBaseline = 'middle'

    // Score at the left, combo in the middle, in one size: 20 px, or as much
    // of it as keeps a combo of two digits 8 px clear of this score, which is
    // less on a narrow phone and beside a long score. It counts with a combo
    // when there is none too, so the score holds still as combos come and go.
    const scoreText = PIANO_ROOM.score({ score: formatPlain(s) })
    ctx.font = 'bold 20px sans-serif'
    const across =
      ctx.measureText(scoreText).width +
      ctx.measureText(PIANO_ROOM.combo({ combo: 88 })).width / 2
    const size = Math.min(20, Math.floor((20 * (w / 2 - 14 - 8)) / across))
    ctx.font = `bold ${size}px sans-serif`
    ctx.fillStyle = '#f0f6fc'
    ctx.textAlign = 'left'
    ctx.fillText(scoreText, 14, 24)

    ctx.textAlign = 'center'
    if (c > 1) {
      ctx.fillStyle = '#3fb950'
      ctx.fillText(PIANO_ROOM.combo({ combo: formatPlain(c) }), w / 2, 24)
    }

    // Hit/miss — right
    ctx.fillStyle = '#8b949e'
    ctx.textAlign = 'right'
    ctx.font = '13px sans-serif'
    const hits = PIANO_ROOM.hits({
      hit: formatPlain(t - m),
      total: formatPlain(t),
      missed: formatPlain(m),
    })
    ctx.fillText(hits, w - 14, 18)

    // State text
    if (gs === 'countdown' || gs === 'paused') {
      ctx.fillStyle = gs === 'countdown' ? '#f1c40f' : '#8b949e'
      ctx.font = 'bold 14px sans-serif'
      ctx.fillText(
        gs === 'countdown' ? PIANO_ROOM.getReady : PIANO_ROOM.paused,
        w - 14,
        34,
      )
    }
  }

  // ── Empty State ──────────────────────────────────────────────

  const drawEmptyState = (w: number, h: number) => {
    if (!ctx) return
    ctx.fillStyle = '#8b949e'
    ctx.font = '18px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(PIANO_ROOM.selectSong, w / 2, h / 2)
  }

  // ── Helper: white index → MIDI ───────────────────────────────

  function whiteIndexToMidi(whiteIdx: number): number {
    const octave = Math.floor(whiteIdx / 7)
    const noteInOctave = ((whiteIdx % 7) + 7) % 7
    const whiteToChromatic = [0, 2, 4, 5, 7, 9, 11]
    return octave * 12 + whiteToChromatic[noteInOctave]
  }

  const activePianoNotes = () => props.midiHeldNotes?.() ?? []
  const activePianoPitches = () =>
    Array.from(new Set(activePianoNotes().map((note) => note.midi)))
      .sort((left, right) => left - right)
      .join(',')

  return (
    <canvas
      ref={(element) => {
        canvasRef = element
        dragGesture(element, () => canvasDrag)
      }}
      id="falling-notes-canvas"
      role="img"
      aria-label={PIANO_ROOM.canvas}
      aria-description={PIANO_ROOM.activeKeys(activePianoNotes().length)}
      data-active-key-count={activePianoNotes().length}
      data-active-pitches={activePianoPitches()}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        'border-radius': '6px',
        'touch-action': 'manipulation',
        'user-select': 'none',
        '-webkit-user-select': 'none',
        '-webkit-touch-callout': 'none',
      }}
    />
  )
}
