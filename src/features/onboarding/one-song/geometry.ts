// ============================================================
// One song: where everything stands, for any window (pure)
// ============================================================
//
// Three shapes of window: `tall` (a phone, a tablet upright), `wide` (a
// computer, a tablet on its side) and `low` (a phone on its side). The words
// and the controls are laid out by the stylesheet, which reads the same shape
// from the beat's `data-shape`; the numbers here place what the canvas draws
// between them, so a change to one is a change to both.

export type Shape = 'tall' | 'wide' | 'low'

export interface Box {
  x: number
  y: number
  w: number
  h: number
}

/** A running lane: the line where "now" is, and how fast the song runs. */
export interface Lane extends Box {
  nowX: number
  perSec: number
  noteH: number
}

export interface Keys extends Box {
  lowest: number
  highest: number
  /** Where the notes come in, over the keys. */
  top: number
  perSec: number
  leftHand: boolean
}

export interface Strings {
  x: number
  y: number
  w: number
  gap: number
  nowX: number
  perSec: number
  disc: number
  chordSize: number
  chordX: number
}

export interface Lyrics {
  x: number
  y: number
  size: number
  row: number
  /** The widest a line may be, and how many lines show. */
  maxW: number
  rows: number
}

export interface Layout {
  w: number
  h: number
  shape: Shape
  /** A phone with little height, and one with little width. */
  short: boolean
  thin: boolean
  /** So little height that the title is one line and the controls lie flat:
   *  a small phone while the page asks about cookies at its foot. */
  squeezed: boolean
  /** Whether there is room for the picture between the title and the control.
   *  Where there is not, the picture gives way, and the control stays. */
  shows: { sing: boolean; karaoke: boolean; party: boolean }
  insets: Insets
  lane: Lane
  lyrics: Lyrics
  keys: Keys
  strings: Strings
  kit: Box
  tv: Box
  tvLane: Lane
  /** The code to scan, under which "Scan to join" stands; none on its side. */
  code: Box | null
  /** Merc at the microphone, and how far to the side he steps from it. */
  merc: Box & { aside: number }
  /** The stage's picture, and where it fades in on a phone. */
  stage: Box & { fadeFrom: number; fadeTo: number }
}

export function shapeOf(w: number, h: number): Shape {
  if (w / h < 0.85 || w < 560) return 'tall'
  return h < 540 ? 'low' : 'wide'
}

/** A picture that covers the window, held at a point of it. */
export function coverBox(
  ratio: number,
  w: number,
  h: number,
  fx: number,
  fy: number,
): Box {
  const width = Math.max(w, h * ratio)
  const height = width / ratio
  return { x: (w - width) * fx, y: (h - height) * fy, w: width, h: height }
}

const within = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value))

/** One value for each shape of window. */
type ByShape = <T>(tall: T, wide: T, low: T) => T

const byShape =
  (shape: Shape): ByShape =>
  (tall, wide, low) => {
    if (shape === 'tall') return tall
    return shape === 'wide' ? wide : low
  }

/** What the phone keeps for itself: the notch, the bar at the foot. */
export interface Insets {
  top: number
  right: number
  bottom: number
  left: number
}

const NO_INSETS: Insets = { top: 0, right: 0, bottom: 0, left: 0 }

/** A picture over the whole screen, seen from the part that is free. */
function coverScreen(
  ratio: number,
  w: number,
  h: number,
  insets: Insets,
  fx: number,
  fy: number,
): Box {
  const box = coverBox(
    ratio,
    w + insets.left + insets.right,
    h + insets.top + insets.bottom,
    fx,
    fy,
  )
  return { ...box, x: box.x - insets.left, y: box.y - insets.top }
}

/** The stage of Karaoke Night, 1376 by 768, and the microphone on it. */
const STAGE_RATIO = 1376 / 768
const STAGE_MIC = { x: 0.645, foot: 0.865 }
/** On a phone on its side the fader stands at the left, up to here. */
const LOW_FADER_END = 334

function laneBox(w: number, h: number, foot: number, by: ByShape): Lane {
  const y = by(236, 310, 104)
  const end = by(foot - 148, h - 240, h - 120)
  return {
    x: 0,
    y,
    w,
    h: Math.max(80, end - y),
    nowX: w * by(0.37, 0.4, 0.4),
    perSec: by(88, 150, 110),
    noteH: by(17, 24, 15),
  }
}

function lyricsBox(w: number, h: number, foot: number, by: ByShape): Lyrics {
  const row = by(50, 88, 38)
  const y = by(300, 340, 130)
  const room = by(
    (foot - 84 - y - (h > 740 ? 130 : 70)) / row,
    (h - 130 - y) / row,
    (h - 130 - y) / row,
  )
  return {
    x: by(24, 64, 28),
    y,
    size: by(36, 64, 28),
    row,
    maxW: w - by(44, 128, 128),
    rows: by(h < 740, false, false) ? 2 : Math.round(within(room, 2, 4)),
  }
}

function keysBox(w: number, h: number, foot: number, by: ByShape): Keys {
  const high = by(within(h * 0.2, 108, 170), 170, 86)
  const wide = Math.min(w - 112, 1200)
  const width = by(w, wide, wide)
  return {
    x: (w - width) / 2,
    y: foot - high - by(4, 0, 0),
    w: width,
    h: high,
    lowest: by(60, 48, 48),
    highest: by(76, 83, 83),
    top: by(252, 240, 60),
    perSec: by(104, 150, 80),
    leftHand: by(false, true, true),
  }
}

/** Where the chord stands beside the title, clear of the longest one: the
 *  Italian title ends at 561. The widest pair, Em and the C that comes in
 *  after it, is 1.82 times its size and a gap of 48, so a narrow window has
 *  it smaller, and the narrowest not at all. */
const chordBeside = (w: number): { chordX: number; chordSize: number } => {
  const chordX = Math.max(w * 0.5, 592)
  const size = Math.min(112, (w - 16 - 48 - chordX) / 1.82)
  return { chordX, chordSize: size < 28 ? 0 : size }
}

function stringsBox(w: number, h: number, foot: number, by: ByShape): Strings {
  const y = by(Math.max(296, h * 0.455), h * 0.48, 140)
  const gap = within(
    (foot - by(44, 30, 30) - y) / 5,
    by(22, 22, 20),
    by(54, 56, 56),
  )
  return {
    x: 0,
    y,
    w,
    gap,
    nowX: w * by(0.34, 0.36, 0.36),
    perSec: by(124, 160, 110),
    disc: within(gap * 0.74, 26, 42),
    chordSize: by(64, 112, 40),
    chordX: by(22, 64, w * 0.4),
    // Beside the title where there is no room for it below.
    ...by({}, h < 810 ? chordBeside(w) : {}, {}),
  }
}

const tvLaneIn = (tv: Box, noteH: number): Lane => ({
  x: tv.x + tv.w * 0.03,
  y: tv.y + tv.h * 0.24,
  w: tv.w * 0.94,
  h: tv.h * 0.44,
  nowX: tv.w * 0.3,
  perSec: tv.w / 4.6,
  noteH,
})

function tvBoxes(
  w: number,
  h: number,
  by: ByShape,
): Pick<Layout, 'tv' | 'tvLane' | 'code'> {
  const width = by(
    w - 28,
    Math.min(w * 0.56, (h - 440) / 0.5625),
    Math.min(w * 0.56, (h - 190) / 0.5625),
  )
  const middle = (w - width) / 2
  const tv: Box = {
    // On a phone on its side the title stands at the left.
    x: by(middle, middle, Math.max(middle, 250)),
    y: by(h < 700 ? 196 : 222, 226, 54),
    w: width,
    h: width * 0.5625,
  }
  const size = by(58, Math.min(150, tv.h * 0.27), 0)
  const edge = by(8, 16, 0)
  return {
    tv,
    tvLane: tvLaneIn(tv, by(9, 17, 8)),
    code:
      size === 0
        ? null
        : { x: tv.x + edge, y: tv.y + tv.h - size - edge, w: size, h: size },
  }
}

/**
 * The stage and Merc on it. On a phone the picture's lower half, sharp, with
 * the microphone at the right where Merc stands beside it; otherwise it
 * covers the window.
 */
function stageBoxes(
  w: number,
  h: number,
  foot: number,
  shape: Shape,
  insets: Insets,
): Pick<Layout, 'stage' | 'merc'> {
  if (shape !== 'tall') {
    const low = shape === 'low'
    const box = coverScreen(STAGE_RATIO, w, h, insets, 0.5, 0.5)
    const size = box.h * 0.3
    const left = box.x + STAGE_MIC.x * box.w - size * 1.04
    return {
      stage: { ...box, fadeFrom: 0, fadeTo: 0 },
      merc: {
        x: left,
        y: box.y + STAGE_MIC.foot * box.h - size * 0.97,
        w: size,
        h: size,
        aside: low
          ? Math.max(size * -0.4, LOW_FADER_END + size * -0.07 - left)
          : size * -0.9,
      },
    }
  }
  const high = h * 0.5
  const wide = high * STAGE_RATIO
  const micX = w * 0.76
  const floor = foot - 96
  const small = h < 740
  const size = small ? Math.min(high * 0.36, 84) : high * 0.36
  return {
    stage: {
      x: micX - STAGE_MIC.x * wide,
      y: floor - STAGE_MIC.foot * high,
      w: wide,
      h: high,
      fadeFrom: floor - STAGE_MIC.foot * high,
      fadeTo: floor - 0.5 * high,
    },
    merc: {
      x: small ? micX - 4 : micX - size * 1.02,
      y: floor - size * 0.98,
      w: size,
      h: size,
      aside: size * (small ? 0.14 : -0.72),
    },
  }
}

/** The drum kit's pictures, and where each drum is in them. */
export const KIT_RATIO = { tall: 941 / 1672, wide: 1672 / 941 } as const

/** What the title and the controls leave of a squeezed window. */
interface Gap {
  /** Under a room's title, and under the instruments and theirs. */
  top: number
  playedTop: number
  /** Over a room's control, and where what is played ends. */
  bottom: number
  foot: number
  /** How far to the right what is played may go. */
  end: number
}

/** The least that still says something: a lane, and a TV. */
const LEAST_LANE = 34
const LEAST_TV = 52

/** Lower than these, a phone on its side has no room for the title: over the
 *  instruments and their row of names, and at all. It is still read out. */
export const TITLE_OVER_INSTRUMENT = 262
export const TITLE_AT_ALL = 200
/** Upright, a window lower than this has room for the title or for the line
 *  about the voice, not for both. */
export const TITLE_OR_LINE = 322
/** And lower than this, the bar and the rows are flatter than a finger likes:
 *  the cookie question is longest in German, and leaves 111 pixels there. */
export const FLATTEST = 140

function playedTopOf(h: number): number {
  if (h < FLATTEST) return 78
  return h < TITLE_OVER_INSTRUMENT ? 97 : 136
}

/**
 * Upright, what is played stands over the way on. On its side it stands beside
 * it: 148 pixels are left of the smallest phone, and the bar and the row of
 * instruments take 96 of them.
 */
function gapOf(w: number, h: number, tall: boolean): Gap {
  if (tall) {
    return { top: 152, playedTop: 178, bottom: h - 132, foot: h - 66, end: w }
  }
  return {
    top: h < TITLE_AT_ALL ? 68 : 100,
    playedTop: playedTopOf(h),
    bottom: h - 78,
    foot: h - 6,
    end: w - 280,
  }
}

type Boxes = Pick<
  Layout,
  'lane' | 'lyrics' | 'keys' | 'strings' | 'tv' | 'tvLane' | 'code'
>

function squeezedBoxes(w: number, h: number, tall: boolean): Boxes {
  const { top, playedTop, bottom, foot, end } = gapOf(w, h, tall)
  const played = foot - playedTop
  const keysHigh = within(played * 0.62, Math.min(44, played), 120)
  // Keys a finger can tell apart: both hands' only where they are wide enough.
  const bothHands = !tall && end > 500
  const tvRoom = Math.max(0, bottom - 15 - top)
  const tvWide = Math.min(tall ? w - 28 : w * 0.5, tvRoom / 0.5625)
  const tv: Box = {
    x: tall ? (w - tvWide) / 2 : Math.max((w - tvWide) / 2, 250),
    y: top + 7,
    w: tvWide,
    h: tvWide * 0.5625,
  }
  return {
    lane: {
      x: 0,
      y: top + 6,
      w,
      // The word under the lowest note, and the button under that.
      h: Math.max(0, bottom - top - 30),
      nowX: w * 0.38,
      perSec: tall ? 84 : 110,
      noteH: 12,
    },
    lyrics: {
      x: tall ? 20 : 28,
      y: top + 28,
      size: 25,
      row: 34,
      maxW: w - 56,
      rows: within(Math.floor((bottom - 14 - (top + 28)) / 34) + 1, 0, 3),
    },
    keys: {
      x: tall ? 0 : 20,
      y: foot - keysHigh,
      w: tall ? w : end - 20,
      h: keysHigh,
      lowest: bothHands ? 48 : 60,
      highest: bothHands ? 83 : 76,
      top: playedTop,
      perSec: 80,
      leftHand: bothHands,
    },
    strings: {
      x: 0,
      y: playedTop + 8,
      w: end,
      gap: within((played - 16) / 5, 3, 30),
      nowX: end * 0.35,
      perSec: 110,
      disc: within(played / 7, 12, 30),
      // Beside the title, and gone with it.
      chordSize: !tall && h < TITLE_AT_ALL ? 0 : 28,
      chordX: tall ? w * 0.62 : 400,
    },
    tv,
    tvLane: tvLaneIn(tv, 8),
    code: null,
  }
}

/** Everything, for the free part of the screen: `w` by `h` inside `insets`. */
export function layoutFor(
  w: number,
  h: number,
  insets: Insets = NO_INSETS,
): Layout {
  const shape = shapeOf(w, h)
  const tall = shape === 'tall'
  const by = byShape(shape)
  const foot = h - by(92, 130, 84)
  const squeezed = by(h < 560, false, h < 330)
  const boxes: Boxes = squeezed
    ? squeezedBoxes(w, h, tall)
    : {
        lane: laneBox(w, h, foot, by),
        lyrics: lyricsBox(w, h, foot, by),
        keys: keysBox(w, h, foot, by),
        strings: stringsBox(w, h, foot, by),
        ...tvBoxes(w, h, by),
      }
  return {
    w,
    h,
    shape,
    short: tall && h < 700,
    thin: w < 350,
    squeezed,
    shows: {
      sing: boxes.lane.h >= LEAST_LANE,
      karaoke: boxes.lyrics.rows > 0,
      party: boxes.tv.h >= LEAST_TV,
    },
    insets,
    kit: tall
      ? coverScreen(KIT_RATIO.tall, w, h, insets, 0.48, 0.5)
      : coverScreen(KIT_RATIO.wide, w, h, insets, 0.5, 0.62),
    ...boxes,
    ...stageBoxes(w, h, squeezed && tall ? h - 40 : foot, shape, insets),
  }
}

/** The lanes hold two octaves of the song, from a little under its lowest
 *  note to a little over its highest. */
const LANE_LOW = 60.5
const LANE_HIGH = 75.5

export function laneY(lane: Box, midi: number): number {
  const at = (midi - LANE_LOW) / (LANE_HIGH - LANE_LOW)
  return lane.y + lane.h - at * lane.h
}

/** A note comes in and goes out at the edges of its lane. */
export function laneEdge(x: number, w: number, lane: Box): number {
  const from = within((x + w / 2 - lane.x) / 46, 0, 1)
  const to = within((lane.x + lane.w - (x - w / 2)) / 60, 0, 1)
  return from * to
}

// ── The piano's keys ────────────────────────────────────────

const WHITES = [0, 2, 4, 5, 7, 9, 11]
export const isBlack = (midi: number): boolean =>
  [1, 3, 6, 8, 10].includes(midi % 12)

/** How many white keys there are up to this one. */
export const whiteIndex = (midi: number): number =>
  Math.floor(midi / 12) * 7 +
  WHITES.filter((step) => step <= midi % 12).length -
  1

export interface KeyBox {
  x: number
  w: number
  black: boolean
}

export function keyBox(keys: Keys, midi: number): KeyBox {
  const first = whiteIndex(keys.lowest)
  const wide = keys.w / (whiteIndex(keys.highest) - first + 1)
  const x = keys.x + (whiteIndex(midi) - first) * wide
  return isBlack(midi)
    ? { x: x + wide * 0.7, w: wide * 0.6, black: true }
    : { x, w: wide, black: false }
}

/** The key under a point, black ones first, or null beside the keyboard. */
export function keyUnder(keys: Keys, x: number, y: number): number | null {
  if (y < keys.y) return null
  let white: number | null = null
  for (let midi = keys.lowest; midi <= keys.highest; midi++) {
    const key = keyBox(keys, midi)
    if (x < key.x || x >= key.x + key.w) continue
    if (key.black && y < keys.y + keys.h * 0.6) return midi
    if (!key.black) white = midi
  }
  return white
}
