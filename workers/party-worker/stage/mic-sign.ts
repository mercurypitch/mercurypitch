// ============================================================
// Party TV mic sign — the app's MicFace drawn on the stage canvas
// ============================================================
//
// Draws MercuryPitch's own listening mic (src/components/mic/mic-look.ts and
// mic-waves.ts) at the top right of the pitch lane, opposite the active note
// pill, clear of every note, with a short label beside it and no button chrome.
//
//   off         -> app's ready  (hollow disc, 3-stop gradient rim, still)
//   connecting  -> app's wait   (hollow disc, dimmed teal rim + mic, still)
//   listening   -> app's sing   (lit disc, filled mic, waves + glow with voice)
//   lost        -> broken warning ring in party error colour ("Mic lost")
//
// What stands still is a picture (src/lib/tv-stage/stills.ts): the label, and
// the whole mic while nobody is heard. So are the lit disc, whose shadow would
// be the one blur in a frame, and the glow under it. Only the waves are drawn
// anew each time.

import type { ColorStop } from '@/components/mic/mic-look'
import { DEFAULT_MIC_THEME, MIC_GLYPH, MIC_LOOK, micPalette, } from '@/components/mic/mic-look'
import type { Wave } from '@/components/mic/mic-waves'
import { createMicWaves, discScale, glowLook, REACH, smoothLevel, STEP_WAVES, stepGlow, stepLook, voiceLevel, waveBox, waveLook, } from '@/components/mic/mic-waves'
import type { MicState } from '@/components/room-kit/mic-state'
import { watchReducedMotion } from '@/components/room-kit/reduced-motion'
import type { TvStageLayout } from '@/lib/tv-stage/layout'
import { stageFont } from '@/lib/tv-stage/layout'
import { remembered } from '@/lib/tv-stage/remembered'
import type { SpriteCache } from '@/lib/tv-stage/sprites'
import { createSpriteCache } from '@/lib/tv-stage/sprites'
import { drawStillText, wholeBox } from '@/lib/tv-stage/stills'
import type { MicSignState } from '../client/stage-api'

/** Disc diameter at 1080p: 30 px with full app REACH (94/42) keeps the widest
 * loud wave (33.6 px radius) cleanly inside the 0..69 px strip above the
 * highest note without squeezing rings into one glow. */
const SIGN_DISC_UNITS = MIC_LOOK.smallDiscSize
/** Vertical centre inside the pitch panel, giving full room for the widest ring. */
const SIGN_CY_UNITS = 35
/** Right margin inside the pitch panel, mirroring C4's 30-unit left margin. */
const SIGN_RIGHT_INSET = 30
/** Gap between the disc's right edge and the label, clear of the widest wave. */
const SIGN_TEXT_GAP = 24
/** Label font size and weight at 1080p: one size and weight for all four states. */
const SIGN_TEXT_UNITS = 32
const SIGN_TEXT_WEIGHT = 600
/** Party warning colour (--error in brand.css) for the Mic lost fault state. */
const FAULT_COLOR = '#ff9a9a'
const FAULT_RIM = 'rgba(255, 154, 154, 0.85)'

const STATE_MAP: Record<MicSignState, MicState> = {
  off: 'ready',
  connecting: 'wait',
  listening: 'sing',
  lost: 'done',
}

const LABELS: Record<MicSignState, string> = {
  off: 'Mic off',
  connecting: 'Connecting',
  listening: 'Listening',
  lost: 'Mic lost',
}

const LABEL_COLORS: Record<MicSignState, string> = {
  off: 'rgba(237, 245, 255, 0.68)',
  connecting: 'rgba(140, 231, 220, 0.88)',
  listening: 'rgba(237, 245, 255, 0.96)',
  lost: FAULT_COLOR,
}

const TV_PALETTE = micPalette(DEFAULT_MIC_THEME)

export interface MicSignBounds {
  readonly left: number
  readonly right: number
  readonly top: number
  readonly bottom: number
  readonly discX: number
  readonly cy: number
  readonly discSize: number
}

/** Where the sign and its loudest waves sit inside the pitch panel. Without
 * one it ends where the singer's name above it does. */
export function micSignBounds(
  layout: TvStageLayout,
  textWidth: number,
): MicSignBounds {
  const { lane, unit } = layout
  const discSize = SIGN_DISC_UNITS * unit
  const r = discSize / 2
  const cy = lane.y + SIGN_CY_UNITS * unit
  const inset = layout.noLane === true ? 0 : SIGN_RIGHT_INSET
  const right = lane.x + lane.w - inset * unit
  const discX = right - textWidth - SIGN_TEXT_GAP * unit - r
  const reachR = r * REACH.loud
  return {
    left: discX - reachR,
    right,
    top: cy - reachR,
    bottom: cy + reachR,
    discX,
    cy,
    discSize,
  }
}

/** Draws the shared 24x24 mic icon (MIC_GLYPH) centred at (0, 0). */
function drawMicGlyph(
  ctx: CanvasRenderingContext2D,
  iconSize: number,
  color: string,
  filled: boolean,
): void {
  const s = iconSize / MIC_GLYPH.viewBox
  const cap = MIC_GLYPH.capsule
  const cr = MIC_GLYPH.cradle
  const half = MIC_GLYPH.viewBox / 2
  ctx.save()
  ctx.translate(-half * s, -half * s)
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = Math.max(0.8, MIC_GLYPH.strokeWidth * s)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  ctx.beginPath()
  ctx.arc((cap.x + cap.r) * s, (cap.y + cap.r) * s, cap.r * s, Math.PI, 0)
  ctx.arc(
    (cap.x + cap.r) * s,
    (cap.y + cap.h - cap.r) * s,
    cap.r * s,
    0,
    Math.PI,
  )
  ctx.closePath()
  if (filled) ctx.fill()
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo((cr.cx + cr.r) * s, cr.topY * s)
  ctx.lineTo((cr.cx + cr.r) * s, cr.cy * s)
  ctx.arc(cr.cx * s, cr.cy * s, cr.r * s, 0, Math.PI, false)
  ctx.lineTo((cr.cx - cr.r) * s, cr.topY * s)
  ctx.moveTo(MIC_GLYPH.stem.x * s, MIC_GLYPH.stem.y1 * s)
  ctx.lineTo(MIC_GLYPH.stem.x * s, MIC_GLYPH.stem.y2 * s)
  ctx.moveTo(MIC_GLYPH.base.x1 * s, MIC_GLYPH.base.y * s)
  ctx.lineTo(MIC_GLYPH.base.x2 * s, MIC_GLYPH.base.y * s)
  ctx.stroke()
  ctx.restore()
}

interface CanvasMicFaceOptions {
  readonly sprites: SpriteCache
  readonly cx: number
  readonly cy: number
  readonly size: number
  readonly state: MicState
  readonly level: number
  readonly waves: readonly Wave[]
  readonly shown: number
  readonly openSec: number
  readonly reduced: boolean
}

function fillStops(
  gradient: CanvasGradient,
  stops: readonly ColorStop[],
): CanvasGradient {
  for (const [stop, color] of stops) gradient.addColorStop(stop, color)
  return gradient
}

function circle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
): void {
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
}

function paintGlow(
  ctx: CanvasRenderingContext2D,
  at: { readonly cx: number; readonly cy: number; readonly radius: number },
): void {
  const { cx, cy, radius } = at
  ctx.fillStyle = fillStops(
    ctx.createRadialGradient(cx, cy, 0, cx, cy, radius),
    TV_PALETTE.glowStops,
  )
  circle(ctx, cx, cy, radius)
  ctx.fill()
}

/** The glow under the disc, painted as large as it gets and stamped to size. */
function drawGlow(
  ctx: CanvasRenderingContext2D,
  { sprites, cx, cy, size, level, shown, reduced }: CanvasMicFaceOptions,
): void {
  const glow = reduced ? stepGlow(level) : glowLook(level)
  const alpha = glow.opacity * shown
  if (alpha <= 0.005) return
  const radius = (size / 2) * MIC_LOOK.glowRatio * glow.scale
  const half = Math.ceil((size / 2) * MIC_LOOK.glowRatio * glowLook(1).scale)
  const painted = sprites.get(
    `mic-glow:${String(half)}`,
    { width: half * 2, height: half * 2 },
    (to) => paintGlow(to, { cx: half, cy: half, radius: half }),
  )
  const base = ctx.globalAlpha
  ctx.globalAlpha = base * alpha
  if (painted === null) paintGlow(ctx, { cx, cy, radius })
  else {
    const wide = radius * 2
    ctx.drawImage(painted.image, cx - radius, cy - radius, wide, wide)
  }
  ctx.globalAlpha = base
}

function drawWaves(
  ctx: CanvasRenderingContext2D,
  { cx, cy, size, level, waves, shown, reduced }: CanvasMicFaceOptions,
): void {
  const line = Math.max(0.8, size * MIC_LOOK.waveLineRatio)
  const reach = (size / 2) * waveBox(REACH)
  const count = reduced ? STEP_WAVES : waves.length
  const base = ctx.globalAlpha
  ctx.strokeStyle = TV_PALETTE.wave
  for (let i = 0; i < count; i += 1) {
    const look = reduced
      ? stepLook(i, level, REACH)
      : waveLook(waves[i], level, REACH)
    const alpha = look.opacity * shown
    if (alpha <= 0.01) continue
    const width = line * look.scale
    ctx.globalAlpha = base * alpha
    circle(ctx, cx, cy, Math.max(0.5, reach * look.scale - width / 2))
    ctx.lineWidth = width
    ctx.stroke()
  }
  ctx.globalAlpha = base
}

function drawGlyphAt(
  ctx: CanvasRenderingContext2D,
  { cx, cy, size }: CanvasMicFaceOptions,
  color: string,
): void {
  ctx.save()
  ctx.translate(cx, cy)
  drawMicGlyph(ctx, size * MIC_LOOK.smallIconRatio, color, false)
  ctx.restore()
}

/** How many sizes the lit disc is painted in, to a pixel of its radius. */
const DISC_STEPS = 16

/**
 * Listening: the lit disc with the filled mic, breathing with the voice. One
 * picture for each size it has had: a voice swells it by half a pixel, so
 * there are a handful.
 */
function drawLitDisc(
  ctx: CanvasRenderingContext2D,
  { sprites, cx, cy, size, level, openSec, reduced }: CanvasMicFaceOptions,
): void {
  const r = size / 2
  const wanted = reduced ? 1 : discScale(level, openSec)
  const step = Math.round(r * wanted * DISC_STEPS)
  const scale = step / DISC_STEPS / r
  // A canvas shadow reaches one and a half times its blur.
  const reach = r * scale + size * MIC_LOOK.singShadowBlurRatio * 1.5 + 2
  const box = wholeBox(cx - reach, cy - reach, reach * 2, reach * 2)
  // Dimmed, as while the song stands, its layers shine through each other. One
  // picture of them all would not do that.
  const isDimmed = ctx.globalAlpha < 1
  const key = `mic-disc:${String(step)}:${cx.toFixed(2)}:${cy.toFixed(2)}`
  const painted = isDimmed
    ? null
    : sprites.get(key, { width: box.w, height: box.h }, (to) => {
        const at = { cx: cx - box.x, cy: cy - box.y, size, scale }
        paintLitDisc(to, at)
      })
  if (painted === null) paintLitDisc(ctx, { cx, cy, size, scale: wanted })
  else ctx.drawImage(painted.image, box.x, box.y)
}

function paintLitDisc(
  ctx: CanvasRenderingContext2D,
  at: {
    readonly cx: number
    readonly cy: number
    readonly size: number
    readonly scale: number
  },
): void {
  const { cx, cy, size, scale } = at
  const r = size / 2
  ctx.save()
  ctx.translate(cx, cy)
  ctx.scale(scale, scale)

  const gx = (MIC_LOOK.singCenterX - 0.5) * size
  const gy = (MIC_LOOK.singCenterY - 0.5) * size
  const reach = r * MIC_LOOK.singGradientRadii
  ctx.save()
  ctx.shadowColor = TV_PALETTE.singShadow
  ctx.shadowBlur = size * MIC_LOOK.singShadowBlurRatio
  circle(ctx, 0, 0, r)
  ctx.fillStyle = fillStops(
    ctx.createRadialGradient(gx, gy, 0, gx, gy, reach),
    TV_PALETTE.singStops,
  )
  ctx.fill()
  ctx.restore()

  const ringW = Math.max(0.8, size / MIC_LOOK.discSize)
  circle(ctx, 0, 0, r + ringW / 2)
  ctx.strokeStyle = TV_PALETTE.singRing
  ctx.lineWidth = ringW
  ctx.stroke()

  const iconSize = size * MIC_LOOK.smallIconRatio
  drawMicGlyph(ctx, iconSize, TV_PALETTE.singInk, true)
  ctx.restore()
}

/** Off and Connecting: a hollow disc with a rim. */
function drawHollowDisc(
  ctx: CanvasRenderingContext2D,
  face: CanvasMicFaceOptions,
  look: {
    readonly ground: string
    readonly rim: string | CanvasGradient
    readonly ink: string
  },
): void {
  const line = Math.max(1, face.size * MIC_LOOK.rimRatio)
  circle(ctx, face.cx, face.cy, Math.max(1, face.size / 2 - line / 2))
  ctx.fillStyle = look.ground
  ctx.fill()
  ctx.strokeStyle = look.rim
  ctx.lineWidth = line
  ctx.stroke()
  drawGlyphAt(ctx, face, look.ink)
}

/** The app's three-colour rim, at its angle. */
function readyRim(
  ctx: CanvasRenderingContext2D,
  { cx, cy, size }: CanvasMicFaceOptions,
): CanvasGradient {
  const angle = (MIC_LOOK.readyRimAngleDeg * Math.PI) / 180
  const ux = Math.sin(angle)
  const uy = -Math.cos(angle)
  const half = (size / 2) * (Math.abs(ux) + Math.abs(uy))
  const [dx, dy] = [ux * half, uy * half]
  return fillStops(
    ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy),
    TV_PALETTE.readyRim,
  )
}

/** Lost: a broken ring in the party's error colour. */
function drawBrokenRing(
  ctx: CanvasRenderingContext2D,
  face: CanvasMicFaceOptions,
): void {
  const { cx, cy, size } = face
  const line = Math.max(1, (MIC_LOOK.doneRimPx / MIC_LOOK.discSize) * size)
  const radius = Math.max(1, size / 2 - line / 2)
  ctx.beginPath()
  ctx.lineCap = 'round'
  ctx.arc(cx, cy, radius, -0.12 * Math.PI, 1.62 * Math.PI)
  ctx.strokeStyle = FAULT_RIM
  ctx.lineWidth = line
  ctx.stroke()
  drawGlyphAt(ctx, face, FAULT_COLOR)
}

function drawMicFaceOnCanvas(
  ctx: CanvasRenderingContext2D,
  face: CanvasMicFaceOptions,
): void {
  if (face.shown > 0.005) {
    drawGlow(ctx, face)
    drawWaves(ctx, face)
  }
  if (face.state === 'sing') {
    drawLitDisc(ctx, face)
    return
  }
  const { cx, cy, size, state } = face
  face.sprites.stills.draw(ctx, {
    slot: 'mic-face',
    of: [state, cx, cy, size],
    box: () => wholeBox(cx - size, cy - size, size * 2, size * 2),
    draw: (to) => drawQuietFace(to, face),
  })
}

/** The mic while nobody is heard: it stands still. */
function drawQuietFace(
  ctx: CanvasRenderingContext2D,
  face: CanvasMicFaceOptions,
): void {
  ctx.save()
  if (face.state === 'ready')
    drawHollowDisc(ctx, face, {
      ground: TV_PALETTE.readyGround,
      rim: readyRim(ctx, face),
      ink: TV_PALETTE.readyInk,
    })
  else if (face.state === 'wait')
    drawHollowDisc(ctx, face, {
      ground: TV_PALETTE.waitGround,
      rim: TV_PALETTE.waitRim,
      ink: TV_PALETTE.waitInk,
    })
  else drawBrokenRing(ctx, face)
  ctx.restore()
}

export interface MicSignDrawInput {
  readonly state: MicSignState | null
  /** Raw loudness 0..1 (levelFromRms). */
  readonly level: number
  /** Wall clock in ms for animation stepping. */
  readonly nowMs: number
  /** Dimming factor while paused (0 = playing, 1 = fully paused). */
  readonly paused?: number
}

export interface TvMicSign {
  draw(
    ctx: CanvasRenderingContext2D,
    layout: TvStageLayout,
    input: MicSignDrawInput,
  ): void
}

const labelWidth = remembered(
  (ctx: CanvasRenderingContext2D, label: string, font: string): number => {
    ctx.font = font
    return ctx.measureText(label).width
  },
)

/**
 * Stateful TV mic sign matching MicFace's wave loop and reduced motion rules.
 * Its pictures go where the stage keeps its own; without that it draws all of
 * it anew each time.
 */
export function createMicSign(
  options: {
    readonly reduced?: () => boolean
    readonly sprites?: SpriteCache
  } = {},
): TvMicSign {
  const isReduced = options.reduced ?? watchReducedMotion()
  const sprites = options.sprites ?? createSpriteCache(() => null)
  const air = createMicWaves()
  let level = 0
  let shown = 0
  let openMs = 0
  let lastMs = 0
  let wasListening = false

  function open(reduced: boolean): void {
    openMs = 0
    if (shown === 0) {
      air.clear()
      level = 0
    }
    if (reduced) shown = 1
  }

  /** Moves waves and glow on by the time since the last frame. */
  function step(input: MicSignDrawInput, reduced: boolean): void {
    const live = input.state === 'listening'
    const since = lastMs === 0 ? 0 : Math.max(0, input.nowMs - lastMs)
    const dtMs = Math.min(MIC_LOOK.longestFrameMs, since)
    lastMs = input.nowMs
    if (live && !wasListening) open(reduced)
    wasListening = live
    if (live) openMs += dtMs
    level = smoothLevel(level, live ? voiceLevel(input.level) : 0, dtMs)
    if (reduced) {
      shown = live ? 1 : 0
      return
    }
    shown += (live ? dtMs : -dtMs) / MIC_LOOK.fadeMs
    shown = Math.min(1, Math.max(0, shown))
    if (shown > 0) air.step(dtMs / 1000, level, live)
  }

  return {
    draw(ctx, layout, input) {
      if (input.state === null) {
        wasListening = false
        shown = 0
        level = 0
        lastMs = input.nowMs
        return
      }
      const reduced = isReduced()
      step(input, reduced)

      const label = LABELS[input.state]
      const px = SIGN_TEXT_UNITS * layout.unit
      const font = stageFont(SIGN_TEXT_WEIGHT, px)
      const bounds = micSignBounds(layout, labelWidth(ctx, label, font))
      const base = ctx.globalAlpha
      ctx.globalAlpha = base * (1 - (input.paused ?? 0) * 0.45)
      drawStillText(ctx, sprites.stills, {
        slot: 'mic-label',
        text: label,
        font,
        px,
        color: LABEL_COLORS[input.state],
        align: 'right',
        x: bounds.right,
        y: bounds.cy,
      })
      drawMicFaceOnCanvas(ctx, {
        sprites,
        cx: bounds.discX,
        cy: bounds.cy,
        size: bounds.discSize,
        state: STATE_MAP[input.state],
        level,
        waves: air.waves,
        shown,
        openSec: openMs / 1000,
        reduced,
      })
      ctx.globalAlpha = base
    },
  }
}
