// ============================================================
// One song: what the rooms are drawn with
// ============================================================
//
// The few shapes every room is made of: a note with its light, a glow, the
// line a voice draws, and a piano's keys. Plain canvas 2D, called once a
// frame, so nothing here allocates more than the gradients it paints with.

/** A color from its light side to its dark side. */
export interface Tone {
  light: readonly [number, number, number]
  deep: readonly [number, number, number]
}

const tone = (
  ...c: [number, number, number, number, number, number]
): Tone => ({ light: [c[0], c[1], c[2]], deep: [c[3], c[4], c[5]] })

export const TONES = {
  gold: tone(255, 212, 122, 240, 164, 42),
  coral: tone(255, 166, 146, 228, 98, 80),
  amber: tone(255, 214, 150, 224, 154, 78),
  cyan: tone(150, 226, 240, 72, 164, 194),
} as const

export const DISPLAY_FONT = "'Outfit', system-ui, sans-serif"

const css = (c: readonly number[], alpha: number): string =>
  `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${alpha})`

export const light = (t: Tone, alpha = 1): string => css(t.light, alpha)
export const deep = (t: Tone, alpha = 1): string => css(t.deep, alpha)

export const clamp = (value: number, min = 0, max = 1): number =>
  Math.min(max, Math.max(min, value))
export const mix = (from: number, to: number, share: number): number =>
  from + (to - from) * share

export const easeInOut = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
export const easeOut = (t: number): number => 1 - (1 - t) ** 4

export function mixTone(from: Tone, to: Tone, share: number): Tone {
  const side = (
    a: Tone['light'],
    b: Tone['light'],
  ): [number, number, number] => [
    mix(a[0], b[0], share),
    mix(a[1], b[1], share),
    mix(a[2], b[2], share),
  ]
  return { light: side(from.light, to.light), deep: side(from.deep, to.deep) }
}

/** One note as it is drawn in a room, its middle at x and y. */
export interface Look {
  x: number
  y: number
  w: number
  h: number
  radius: number
  turn: number
  tone: Tone
  alpha: number
  /** How much it shines, 0 to 1. */
  glow: number
  /** A word on it, with how much of it shows and its size. */
  text: string
  textAlpha: number
  textSize: number
}

export const freshLook = (): Look => ({
  x: 0,
  y: 0,
  w: 0,
  h: 0,
  radius: 0,
  turn: 0,
  tone: TONES.gold,
  alpha: 0,
  glow: 0,
  text: '',
  textAlpha: 0,
  textSize: 0,
})

type Ctx = CanvasRenderingContext2D

export function roundRect(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
): void {
  const r = Math.max(0, Math.min(radius, w / 2, h / 2))
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

export function setFont(
  ctx: Ctx,
  weight: number,
  size: number,
  align: CanvasTextAlign = 'left',
  baseline: CanvasTextBaseline = 'alphabetic',
): void {
  ctx.font = `${weight} ${size}px ${DISPLAY_FONT}`
  ctx.textAlign = align
  ctx.textBaseline = baseline
}

/** A note: a bar or a disc, lit from above, with its light around it. */
export function drawNote(ctx: Ctx, look: Look): void {
  const { w, h } = look
  if (look.alpha <= 0.01 || w <= 0.5 || h <= 0.5) return
  ctx.save()
  ctx.translate(look.x, look.y)
  if (look.turn !== 0) ctx.rotate(look.turn)
  const r = Math.min(look.radius, w / 2, h / 2)
  if (look.glow > 0.02) {
    ctx.globalCompositeOperation = 'lighter'
    ctx.fillStyle = deep(look.tone)
    for (const [edge, share] of [
      [14, 0.1],
      [6, 0.2],
    ]) {
      ctx.globalAlpha = look.alpha * share * look.glow
      roundRect(
        ctx,
        -w / 2 - edge,
        -h / 2 - edge,
        w + 2 * edge,
        h + 2 * edge,
        r + edge,
      )
      ctx.fill()
    }
    ctx.globalCompositeOperation = 'source-over'
  }
  ctx.globalAlpha = look.alpha
  const fill = ctx.createLinearGradient(0, -h / 2, 0, h / 2)
  fill.addColorStop(0, light(look.tone))
  fill.addColorStop(1, deep(look.tone))
  ctx.fillStyle = fill
  roundRect(ctx, -w / 2, -h / 2, w, h, r)
  ctx.fill()
  if (h > 9 && w > 12) {
    ctx.globalAlpha = look.alpha * 0.5
    ctx.fillStyle = '#fff'
    roundRect(ctx, -w / 2 + r * 0.8, -h / 2 + 1.5, w - r * 1.6, 1.5, 1)
    ctx.fill()
  }
  if (look.text !== '' && look.textAlpha > 0.01) {
    ctx.globalAlpha = look.alpha * look.textAlpha
    ctx.fillStyle = '#1b1206'
    setFont(ctx, 700, look.textSize, 'center', 'middle')
    ctx.fillText(look.text, 0, 1)
  }
  ctx.restore()
}

export function drawGlow(
  ctx: Ctx,
  x: number,
  y: number,
  radius: number,
  color: string,
  alpha: number,
): void {
  if (alpha <= 0.005 || radius <= 0) return
  const fill = ctx.createRadialGradient(x, y, 0, x, y, radius)
  fill.addColorStop(0, color)
  fill.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.globalAlpha = alpha
  ctx.globalCompositeOperation = 'lighter'
  ctx.fillStyle = fill
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius)
  ctx.globalCompositeOperation = 'source-over'
  ctx.globalAlpha = 1
}

/** A point of a voice's line; `y` is null where nobody sings. */
export interface LinePoint {
  x: number
  y: number | null
}

export type LineColors = readonly [string, string, string]

/** The line a voice draws, its newest point first, and the light at its tip. */
export function drawVoiceLine(
  ctx: Ctx,
  points: readonly LinePoint[],
  colors: LineColors,
  span: readonly [number, number],
  weight: number,
): void {
  const fill = ctx.createLinearGradient(span[0], 0, span[1], 0)
  fill.addColorStop(0, colors[0])
  fill.addColorStop(0.35, colors[1])
  fill.addColorStop(1, colors[2])
  ctx.strokeStyle = fill
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  for (const [width, alpha] of [
    [13, 0.16],
    [7, 0.34],
    [3.6, 1],
  ]) {
    ctx.beginPath()
    let down = false
    for (const point of points) {
      if (point.y === null) {
        down = false
        continue
      }
      if (down) ctx.lineTo(point.x, point.y)
      else ctx.moveTo(point.x, point.y)
      down = true
    }
    ctx.lineWidth = width * weight
    ctx.globalAlpha = alpha
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  const tip = points.at(0)
  if (tip === undefined || tip.y === null) return
  drawGlow(ctx, tip.x, tip.y, 26 * weight, 'rgba(160, 255, 240, 0.9)', 0.7)
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.arc(tip.x, tip.y, 5.5 * weight, 0, Math.PI * 2)
  ctx.fill()
}
