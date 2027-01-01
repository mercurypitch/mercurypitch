// ============================================================
// The Warm-up path's layout: where each stop, its name and Merc go
// ============================================================
//
// In W units, a screen's width, as the storyboard was measured
// (DESIGN-warm-up.md §1.2 and §3; bay-layout.ts works the same way), with y
// measured UP from the floor's line of light, because the path stands on
// the floor: the bottom stop sits on it and the others climb from there.
//
// The routine is data, so the path draws however many stops the plan has
// (owner, pw-stops). The storyboard's five places repeat upward: the
// zigzag of their x, and their gaps (the first is wider, the bottom stop
// being the next one and the largest). At the end the stops pack closer
// (screen 3) to make room for Merc on the song stop.
//
// One scale, k, for the whole screen: the smallest that fits both the rest
// layout (start, between, resume) and the end one between the screen's top
// zone and its floor, clamped to 0.6 to 1 so the path does not jump
// between states. A path that does not fit even at 0.6 scrolls. (The floor
// was 0.75 until First note made the owner's routine six stops, 3 Nov
// 2026: at 0.75 it scrolled on a 375 x 667 iPhone SE and a 360 x 640
// phone, its top stop under the chip as it opened.)

/** A waiting orb's rim radius, W (storyboard slots 3 to 5). */
export const RIM_W = 0.1005

/**
 * The side of an orb's sprite, W: the sheet's quarter (627 px) at the
 * scale that gives a waiting orb's rim (140.85 px in it) RIM_W. Every state
 * shares the box; the next orb's rim is wider in its own sprite (0.121 W).
 */
export const ORB_BOX_W = 0.4474

/** The next orb's rim, W: wider in its own sprite than the others'. */
export const NEXT_RIM_W = 0.121

/** The box a stop's icon is drawn in, W: well inside a waiting orb's rim. */
export const GLYPH_W = 0.125

/** The storyboard's x for slots 1 to 4 (slot 5 repeats slot 1). */
const SLOT_X = [0.543, 0.455, 0.553, 0.47] as const

/** The storyboard's gaps between slots 1 and 5, W; past them, the last. */
const REST_GAPS = [0.319, 0.259, 0.266, 0.264] as const

/**
 * The end packs the stops closer (screen 3: 0.21 to 0.24 W apart; a little
 * closer since Merc stands on the song's glass, clear of its icon).
 */
const END_GAP = 0.202

/** The bottom stop's centre above the floor's line, W (slot 1, screen 1). */
const FIRST_ABOVE_FLOOR = 0.132

/**
 * From a stop's centre to its name's near edge, W (0.141 to 0.173 there): near
 * enough that a long name on the right stays off a 360 px screen's edge.
 */
export const NAME_GAP_W = 0.145

/**
 * Merc's canvas, a square, W. His body is about 0.35 W tall in it (the
 * renderer's front view frames him at 0.545 of its height), as the
 * storyboard draws him (0.31 to 0.37 W).
 */
export const MERC_CANVAS_W = 0.64

/** Beside a stop: the gap from its rim to his body, W (§3). */
const MERC_BESIDE_GAP = 0.07
/** Half his body's width beside a stop, W (screen 1's 0.289, at MERC_SCALE). */
const MERC_HALF_BODY = 0.118
/**
 * Beside a stop: his feet under its centre, W. The names on his side, of the
 * stop below and the one above, are 0.525 W apart: he stands between them,
 * clear of the lower one's two lines on the smallest phone.
 */
const MERC_BESIDE_DROP = 0.135
/**
 * On the song stop: his feet on its glass, over the icon, and off its middle
 * to the side away from its name, W (screen 3, its name on the right: him
 * left of it). On a path whose song has its name on the left, toward the
 * name his hop crossed it as the stops packed (six stops, 3 Nov 2026).
 */
const MERC_ON_SONG = { dx: 0.02, dy: 0.08 } as const
/** On the floor at the start, left of the bottom stop (screen 1). */
const MERC_ON_FLOOR = { x: 0.2075, y: 0 } as const
/**
 * His crown's tip over his feet at full size, W, as the renderer drew it in
 * the end fixture at 390 x 844 (PR 1102).
 */
const MERC_CROWN_OVER_FEET = 0.384
/** Screen 3 draws him on the song 0.311 W from his feet to his crown. */
const MERC_SONG_HEIGHT = 0.311
/**
 * On the path he is drawn at screen 3's size (owner, 13c review, option B,
 * for the song): 0.81 of his size on the floor, scaled about his feet as he
 * lands. Beside a stop too: at his full size he stood on a name.
 */
export const MERC_SCALE = MERC_SONG_HEIGHT / MERC_CROWN_OVER_FEET
/** His crown's tip above the song stop's centre at the end, W. */
const MERC_HEAD_OVER_SONG = MERC_ON_SONG.dy + MERC_SONG_HEIGHT

/** The clamp on the screen's one scale (§3; its floor 0.75 before 3 Nov 2026). */
export const MIN_K = 0.6
export const MAX_K = 1

export type PathMode = 'rest' | 'end'

/** One stop's place: x across, y up from the floor, W; its name's side. */
export interface StopPlace {
  readonly x: number
  readonly y: number
  /** Names alternate, right then left, from the bottom (§1.2). */
  readonly side: 'left' | 'right'
}

/** Where every stop of a path of `count` goes. */
export function stopPlaces(count: number, mode: PathMode): StopPlace[] {
  const places: StopPlace[] = []
  let y = FIRST_ABOVE_FLOOR
  for (let i = 0; i < count; i += 1) {
    if (i > 0) {
      y += mode === 'end' ? END_GAP : REST_GAPS[Math.min(i - 1, 3)]
    }
    places.push({
      x: SLOT_X[i % SLOT_X.length],
      y,
      side: i % 2 === 0 ? 'right' : 'left',
    })
  }
  return places
}

/** How far above the floor the layout reaches, W: its top stop, or Merc on it. */
export function layoutTop(
  places: readonly StopPlace[],
  mode: PathMode,
): number {
  const top = places.at(-1)
  if (top === undefined) return 0
  return mode === 'end' ? top.y + MERC_HEAD_OVER_SONG : top.y + RIM_W + 0.02
}

export type MercSpot =
  | { readonly at: 'floor' }
  | { readonly at: 'beside'; readonly index: number }
  | { readonly at: 'on'; readonly index: number }

/** Merc's feet, W: x across, y up from the floor. */
export function mercFeet(
  places: readonly StopPlace[],
  spot: MercSpot,
): { x: number; y: number } {
  if (spot.at === 'floor') return { ...MERC_ON_FLOOR }
  const stop = places[spot.index]
  if (stop === undefined) return { ...MERC_ON_FLOOR }
  if (spot.at === 'on') {
    const away = stop.side === 'right' ? -MERC_ON_SONG.dx : MERC_ON_SONG.dx
    return { x: stop.x + away, y: stop.y + MERC_ON_SONG.dy }
  }
  // Beside, on the side away from the stop's name.
  const reach = RIM_W + MERC_BESIDE_GAP + MERC_HALF_BODY
  return {
    x: stop.side === 'right' ? stop.x - reach : stop.x + reach,
    y: stop.y - MERC_BESIDE_DROP,
  }
}

export interface FitInput {
  /** The column's width, px. */
  readonly width: number
  /** Floor to the bottom of the top zone in the rest states, px. */
  readonly restRoom: number
  /** The same at the end, under its two titles, px. */
  readonly endRoom: number
  /** The plan's stops. */
  readonly count: number
}

export interface Fit {
  readonly k: number
  /** The path is taller than its room even at MIN_K: it scrolls. */
  readonly scrolls: boolean
}

/** The screen's one scale (§3), and whether the path must scroll. */
export function fitScale(input: FitInput): Fit {
  const need = (mode: PathMode, room: number): number => {
    const top = layoutTop(stopPlaces(input.count, mode), mode)
    return room / (top * input.width)
  }
  const fits = Math.min(
    need('rest', input.restRoom),
    need('end', input.endRoom),
  )
  const k = Math.min(MAX_K, Math.max(MIN_K, fits))
  return { k, scrolls: fits < MIN_K }
}

/** A stop's centre in the path's own px, from the floor at `floorPx`. */
export function placePx(
  place: StopPlace,
  unit: number,
  floorPx: number,
): { x: number; y: number } {
  return { x: place.x * unit, y: floorPx - place.y * unit }
}

/**
 * What shows of the path between two stops: the straight piece from one rim
 * to the other, `rim` px round each middle. Null where the rims meet.
 */
export function gapLine(
  from: { readonly x: number; readonly y: number },
  to: { readonly x: number; readonly y: number },
  rim: number,
): { x1: number; y1: number; x2: number; y2: number } | null {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = Math.hypot(dx, dy)
  if (length <= 2 * rim) return null
  const x = (dx / length) * rim
  const y = (dy / length) * rim
  return { x1: from.x + x, y1: from.y + y, x2: to.x - x, y2: to.y - y }
}

/**
 * The path between two stops, in px: one cubic S-curve from the lower
 * centre to the upper one, leaving and arriving upright (screen 1).
 */
export function segmentD(
  from: { x: number; y: number },
  to: { x: number; y: number },
): string {
  const bend = (from.y - to.y) * 0.5
  const r = (v: number): number => Math.round(v * 10) / 10
  return `M${r(from.x)} ${r(from.y)}C${r(from.x)} ${r(from.y - bend)} ${r(to.x)} ${r(to.y + bend)} ${r(to.x)} ${r(to.y)}`
}

// ── The screen around the path ────────────────────────────────
//
// §3's three zones, in CSS px: the shell's bar and the chip (or the end's
// two titles) on top, the buttons at the bottom, the path between, standing
// on the floor just above the buttons. The floor stays where it is in
// every state, so the stops do not move when the card and its buttons come
// and go: it is set by the tallest stack, the card over Skip and Next.

/** The path's column: the screen's width up to this, centred (§3). */
export const COLUMN_MAX_PX = 430
/** Under the bar at rest: the chip's row, px. */
export const TOP_REST_PX = 48
/** Under the bar at the end: the two titles, px. */
export const TOP_END_PX = 84
/**
 * Under the bar once the free run is used: the chip and "You've used your
 * free warm-up." under it (§5.10), px.
 */
export const TOP_LOCKED_PX = 76
/** The card (52), the gap (10) and Skip and Next (52), px. */
export const BOTTOM_STACK_PX = 114
/** Under the buttons, over the safe area, px (§3). */
export const BOTTOM_MARGIN_PX = 12
/** From the floor's line down to the stack's top, px. */
export const FLOOR_GAP_PX = 16
/** What a fit may miss by in floating point, px: far under a pixel. */
const FIT_SLACK_PX = 1e-6

/** The screen the path is drawn on, CSS px. */
export interface ScreenBox {
  readonly width: number
  readonly height: number
  /** The bar's bottom: the shell's --pushed-top. */
  readonly top: number
  /** The safe area under the buttons: the shell's --pushed-bottom. */
  readonly bottom: number
}

export interface PathFrame {
  /** The column's width, px. */
  readonly column: number
  /** One W at the screen's scale, px: the column's width times k. */
  readonly unit: number
  readonly k: number
  /** The floor's line, px from the column's top. */
  readonly floor: number
  /** The column's height, px: the screen's, or more when it scrolls. */
  readonly height: number
  readonly scrolls: boolean
  /** Under the bar and what stands below it: the path's room starts here. */
  readonly top: number
}

/** Where the floor sits on the screen, px from its top. */
function screenFloor(box: ScreenBox): number {
  return (
    box.height - box.bottom - BOTTOM_MARGIN_PX - BOTTOM_STACK_PX - FLOOR_GAP_PX
  )
}

/**
 * The path's frame on this screen in this mode: its scale (one for every
 * state, §3) and, when even the smallest scale does not fit under the top
 * zone, a taller column that scrolls, its floor still on the screen's.
 *
 * A path whose free run is used (`locked`) has a line under its chip, and
 * fits under both at a scale of its own: no other state follows it on
 * screen, so the one scale is kept wherever the singer can see it change.
 */
export function pathFrame(
  box: ScreenBox,
  count: number,
  mode: PathMode,
  locked = false,
): PathFrame {
  const column = Math.min(box.width, COLUMN_MAX_PX)
  const floorOnScreen = screenFloor(box)
  const restTop = box.top + (locked ? TOP_LOCKED_PX : TOP_REST_PX)
  const endTop = box.top + TOP_END_PX
  const { k } = fitScale({
    width: column,
    restRoom: floorOnScreen - restTop,
    endRoom: floorOnScreen - endTop,
    count,
  })
  const unit = column * k
  const zoneTop = mode === 'end' ? endTop : restTop
  const need = zoneTop + layoutTop(stopPlaces(count, mode), mode) * unit
  // k was chosen to fit exactly: a rounding error is not a 1 px scroll.
  const floor =
    need <= floorOnScreen + FIT_SLACK_PX ? floorOnScreen : Math.ceil(need)
  return {
    column,
    unit,
    k,
    floor,
    height: floor + (box.height - floorOnScreen),
    scrolls: floor > floorOnScreen,
    top: zoneTop,
  }
}

/** A screen on its side this short has its words beside the path, px. */
export const SIDE_WORDS_MAX_HEIGHT_PX = 560

/** A phone on its side, as WarmUpPath.module.css asks for it. */
export function onItsSide(box: Pick<ScreenBox, 'width' | 'height'>): boolean {
  return box.height <= SIDE_WORDS_MAX_HEIGHT_PX && box.width >= box.height
}

/**
 * On a phone on its side, what stands over the path at rest stands beside it,
 * at the left, and the path has the screen's whole height.
 */
export function wordsBeside(
  box: Pick<ScreenBox, 'width' | 'height'>,
  mode: PathMode,
): boolean {
  return mode === 'rest' && onItsSide(box)
}

/**
 * What a path that scrolls fades out under, px from the screen's top: the
 * words over it, whatever they are. Nothing where they stand beside it: the
 * bar's controls are at its two ends, clear of the path.
 */
export function clearTop(
  frame: PathFrame,
  mode: PathMode,
  box: Pick<ScreenBox, 'width' | 'height'>,
): number {
  if (wordsBeside(box, mode)) return 0
  return frame.top - (mode === 'end' ? 12 : 4)
}

/**
 * Where a path taller than its screen opens: at its floor, where the run
 * is, except at the end (and the day already warmed up, drawn the same
 * way), which opens at its top so the titles and Merc on the song are
 * clear of each other. On a 320 x 568 phone the end is about 30 px taller
 * than the screen, and opened at its floor it left Merc's crown under the
 * titles; at its top, its bottom stop still clears the end's two buttons.
 */
export function openingScroll(
  frame: PathFrame,
  mode: PathMode,
): 'floor' | 'top' {
  return frame.scrolls && mode === 'rest' ? 'floor' : 'top'
}

/** A W position across, in the column's px: the path centred in it. */
export function columnX(x: number, frame: PathFrame): number {
  return frame.column / 2 + (x - 0.5) * frame.unit
}

/** A W height above the floor, in the column's px from its top. */
export function columnY(y: number, frame: PathFrame): number {
  return frame.floor - y * frame.unit
}

// ── Sparkles ──────────────────────────────────────────────────

/** At most this many points (DESIGN-warm-up.md §11). */
export const SPARKLES_MAX = 40
/** Points per 100,000 px² of the screen: at rest, and at the end (§1.2). */
export const SPARKLES_REST = 8
export const SPARKLES_END = 13.7

export interface Sparkle {
  /** Across the column and down to the floor, 0 to 1. */
  readonly x: number
  readonly y: number
  /** px */
  readonly size: number
  readonly tint: 'blue' | 'violet' | 'white'
  /** How bright it is, 0 to 1: a fixed star, so Merc alone moves up here. */
  readonly light: number
}

const TINTS = ['blue', 'violet', 'white'] as const

/** How many points a screen of `area` px² shows in a mode. */
export function sparkleCount(area: number, mode: PathMode): number {
  const density = mode === 'end' ? SPARKLES_END : SPARKLES_REST
  return Math.min(SPARKLES_MAX, Math.round((area / 100_000) * density))
}

/**
 * The night's points: the same ones on every visit (a fixed seed), so the
 * sky does not reshuffle between states; the end shows more of them, the
 * rest's first (the end's own grow in as it lights).
 */
export function sparkles(area: number, mode: PathMode): Sparkle[] {
  const count = sparkleCount(area, mode)
  let seed = 0x2f6b
  const next = (): number => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const points: Sparkle[] = []
  for (let i = 0; i < SPARKLES_MAX; i += 1) {
    const point: Sparkle = {
      x: 0.04 + next() * 0.92,
      y: 0.06 + next() * 0.86,
      size: 1.5 + next() * 1.8,
      tint: TINTS[Math.floor(next() * TINTS.length)] ?? 'blue',
      light: 0.25 + next() * 0.6,
    }
    if (i < count) points.push(point)
  }
  return points
}

/** From a name's middle to where the night shows again, px: two lines of it. */
const WORDS_CLEAR_PX = 26
/** The same round an orb's rim, px. */
const ORB_CLEAR_PX = 6

/**
 * Whether a point of the night stands clear of what is read: under the top
 * zone, off every orb, and off the side each stop's name is on. A point on a
 * name's letter reads as a speck on the screen.
 */
export function pointClear(
  point: Pick<Sparkle, 'x' | 'y'>,
  places: readonly StopPlace[],
  frame: PathFrame,
): boolean {
  const x = point.x * frame.column
  const y = point.y * frame.floor
  if (y < frame.top) return false
  return places.every((place) => {
    const dx = x - columnX(place.x, frame)
    const dy = y - columnY(place.y, frame)
    if (Math.hypot(dx, dy) < NEXT_RIM_W * frame.unit + ORB_CLEAR_PX)
      return false
    const atName = place.side === 'right' ? dx > 0 : dx < 0
    return !atName || Math.abs(dy) > WORDS_CLEAR_PX
  })
}
