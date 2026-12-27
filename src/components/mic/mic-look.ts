// ============================================================
// The mic's look for a canvas — shapes, proportions and sRGB colours
// ============================================================
//
// The app draws its microphone with SVG and CSS (icons.tsx, MicFace.tsx and
// MicFace.module.css). The karaoke party's TV draws the same one on a canvas,
// in browsers that know no custom properties and no color-mix(). It reads it
// from here, and mic-look.test.ts holds these values to the app's files. The
// app doesn't import this: every page would load it with its icons.
//
// No DOM and no framework, so the party's Chromium 53 bundle can take it.

export interface MicTheme {
  /** Lit colour (--mic-lit, #2dd4bf by default). */
  readonly lit: string
  /** Fill inside a hollow disc (--mic-ground, #11161f by default). */
  readonly ground: string
  /** Outlined mic icon colour in the ready state (--mic-ink, #ffffff). */
  readonly ink: string
  /** Page text ink blended 18% into the wave rings (--text-primary, #ffffff). */
  readonly waveInk?: string
}

export const DEFAULT_MIC_THEME: MicTheme = {
  lit: '#2dd4bf',
  ground: '#11161f',
  ink: '#ffffff',
  waveInk: '#ffffff',
}

/** Proportions and timings of MicFace.tsx and MicFace.module.css. */
export const MIC_LOOK = {
  /** Default disc diameter (--mic-size: 84px). */
  discSize: 84,
  /** Small disc diameter (MicButton: 30px). */
  smallDiscSize: 30,
  /** Small icon ratio from MicButton (17 / 30). */
  smallIconRatio: 17 / 30,
  /** Rim thickness relative to disc diameter (2 / 84). */
  rimRatio: 2 / 84,
  /** Glow diameter relative to disc diameter (--glow). */
  glowRatio: 2.26,
  /** Wave ring stroke relative to disc diameter (--wave-line). */
  waveLineRatio: 0.034,
  /** Outer shadow blur in the sing state relative to disc diameter. */
  singShadowBlurRatio: 0.36,
  /** Radial gradient centre inside the lit disc (35% 30%) and farthest-corner reach in radii. */
  singCenterX: 0.35,
  singCenterY: 0.3,
  singGradientRadii: Math.hypot(0.65, 0.7) * 2,
  /** Ready rim angle in degrees (linear-gradient(135deg, ...)). */
  readyRimAngleDeg: 135,
  /** Done state inset ring thickness in px at default size. */
  doneRimPx: 1.5,
  /** Fade-in and fade-out duration when entering/leaving sing, ms. */
  fadeMs: 350,
  /** Longest animation frame delta clamped on tab return, ms. */
  longestFrameMs: 100,
} as const

/** The 24x24 mic of icons.tsx (Mic and MicFilled). */
export const MIC_GLYPH = {
  viewBox: 24,
  strokeWidth: 2,
  capsulePath: 'M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z',
  cradlePath: 'M19 10v2a7 7 0 0 1-14 0v-2',
  capsule: { x: 9, y: 1, w: 6, h: 14, r: 3 },
  cradle: { cx: 12, cy: 12, r: 7, topY: 10 },
  stem: { x: 12, y1: 19, y2: 23 },
  base: { x1: 8, x2: 16, y: 23 },
} as const

export type ColorStop = readonly [at: number, color: string]

export interface MicPalette {
  /** Three-stop diagonal rim gradient for the ready/off state. */
  readonly readyRim: readonly ColorStop[]
  readonly readyGround: string
  readonly readyInk: string
  /** Hollow dimmed state for wait/connecting. */
  readonly waitGround: string
  readonly waitRim: string
  readonly waitInk: string
  /** Lit disc gradient stops (0%, 55%, 100%) for sing/listening. */
  readonly singStops: readonly ColorStop[]
  readonly singRing: string
  readonly singShadow: string
  readonly singInk: string
  /** Radial glow gradient stops under the lit disc (0%, 40%, 68%, 100%). */
  readonly glowStops: readonly ColorStop[]
  /** Expanding wave circle stroke colour. */
  readonly wave: string
}

const READY_RIM_STOPS: readonly ColorStop[] = [
  [0, '#49f0e0'],
  [0.45, '#2a86e8'],
  [1, '#7b4cf5'],
]
const SING_SHADE = '#2a3aa8'
const SING_INK = '#0a1238'

function parseHex(hex: string): readonly [number, number, number] {
  const clean = hex.charAt(0) === '#' ? hex.slice(1) : hex
  const full =
    clean.length === 3
      ? clean.charAt(0) +
        clean.charAt(0) +
        clean.charAt(1) +
        clean.charAt(1) +
        clean.charAt(2) +
        clean.charAt(2)
      : clean
  const n = parseInt(full, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** Exact equivalent of CSS `color-mix(in srgb, a (shareA*100)%, b)`. */
export function mixSrgb(a: string, b: string, shareA: number): string {
  const ca = parseHex(a)
  const cb = parseHex(b)
  const shareB = 1 - shareA
  const r = Math.round(ca[0] * shareA + cb[0] * shareB)
  const g = Math.round(ca[1] * shareA + cb[1] * shareB)
  const bl = Math.round(ca[2] * shareA + cb[2] * shareB)
  return `rgb(${String(r)}, ${String(g)}, ${String(bl)})`
}

/** Exact equivalent of CSS `color-mix(in srgb, hex (alpha*100)%, transparent)`. */
export function withAlpha(hex: string, alpha: number): string {
  const c = parseHex(hex)
  return `rgba(${String(c[0])}, ${String(c[1])}, ${String(c[2])}, ${String(alpha)})`
}

/** Works out every colour MicFace uses once, from plain sRGB hex tokens. */
export function micPalette(theme: MicTheme = DEFAULT_MIC_THEME): MicPalette {
  const { lit, ground, ink } = theme
  const waveInk = theme.waveInk ?? '#ffffff'
  return {
    readyRim: READY_RIM_STOPS,
    readyGround: ground,
    readyInk: ink,
    waitGround: ground,
    waitRim: withAlpha(lit, 0.45),
    waitInk: withAlpha(lit, 0.62),
    singStops: [
      [0, mixSrgb(lit, '#ffffff', 0.3)],
      [0.55, lit],
      [1, mixSrgb(lit, SING_SHADE, 0.62)],
    ],
    singRing: mixSrgb(lit, '#ffffff', 0.55),
    singShadow: withAlpha(lit, 0.55),
    singInk: SING_INK,
    glowStops: [
      [0, withAlpha(lit, 0.5)],
      [0.4, withAlpha(lit, 0.5)],
      [0.68, withAlpha(lit, 0.2)],
      [1, withAlpha(lit, 0)],
    ],
    wave: mixSrgb(lit, waveInk, 0.82),
  }
}
