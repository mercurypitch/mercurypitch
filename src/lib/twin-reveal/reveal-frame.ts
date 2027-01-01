// ============================================================
// Reveal frame — the stage's measures, and where the card stands on it
// ============================================================
//
// Two stages share one sequence. Tall (a phone held upright): the card comes
// to rest over the buttons. Wide (a computer, a TV, a phone on its side): it
// rests left of them. While it plays it fills nearly the whole stage either
// way; at rest it makes room for what comes next. On a phone on its side the
// card goes further left, and the words get all that it leaves.
//
// A page can keep part of the stage for itself (a phone's status bar, the
// first visit's bar with "Not now"). The card only gives way where it would
// run under that, so a stage with enough room looks the same with or without.

import type { EdgeLight } from './card-edge'
import { edgeLight, edgeShine } from './card-edge'
import { CARD_WIDTH } from './card-mesh'
import type { RevealLook } from './reveal-clock'
import { clamp, ease, mix, REVEAL_LAND } from './reveal-clock'

/** A card's place on the stage: its middle and its height, in CSS pixels. */
export interface CardSpot {
  readonly x: number
  readonly y: number
  readonly height: number
}

export interface StageLayout {
  readonly width: number
  readonly height: number
  readonly wide: boolean
  /** How tight the words beside the card have to stand, if at all. */
  readonly low?: 1 | 2
  /** Where it plays. */
  readonly middle: CardSpot
  /** Where it rests. */
  readonly rest: CardSpot
  /** The box of the words and buttons, as CSS. */
  readonly end: Readonly<
    Record<'left' | 'right' | 'top' | 'bottom' | 'width' | 'margin-top', string>
  >
}

/** What the page keeps of the stage for itself, in CSS pixels. */
export interface StageInsets {
  readonly top: number
  readonly bottom: number
}

export const NO_INSETS: StageInsets = { top: 0, bottom: 0 }

/** All that the card has to leave free. */
export interface StageNeeds extends StageInsets {
  /** How tall the words and buttons are, as laid out. */
  readonly foot: number
  /** What a phone on its side keeps for its camera. */
  readonly left?: number
  readonly right?: number
}

/** The buttons' share of a tall stage: a button, a row of small ones. */
const FOOT = 124
/** Between the card and what must stay free of it. */
const CLEAR = 8
/** Around everything on a wide stage. */
const EDGE = 16
/** A wide stage lower than this is a phone on its side. */
const ON_ITS_SIDE = 500
/** The least between its card and its words, and the least those words need. */
const GAP = 28
const WORDS = 320
/** With less room than this its words get tighter, and tighter again. */
const LOW = 330
const LOWEST = 255

/**
 * Where a wide stage's words begin, from its middle: two lines of heading over
 * it, a longer one growing both ways. On a phone on its side they stand in the
 * middle of the room that is left. Always clear of the page's own bar as far as
 * the buttons have room, and up, not under what the page keeps at the foot.
 */
function wordsTop(height: number, ceiling: number, needs: StageNeeds): number {
  const lowest = height - needs.bottom - CLEAR - needs.foot
  const highest = Math.min(Math.max(ceiling, CLEAR), lowest)
  const wanted =
    height < ON_ITS_SIDE
      ? (highest + lowest) / 2
      : Math.min(height / 2 - 150, (height - needs.foot) / 2)
  return clamp(wanted, highest, lowest) - height / 2
}

/** By what the page leaves of the stage, never by how tall the words are. */
function lowness(height: number, needs: StageNeeds): 1 | 2 | undefined {
  const room = height - needs.top - needs.bottom
  return room < LOWEST ? 2 : room < LOW ? 1 : undefined
}

/** A wide stage's card, where the page leaves it that much. */
const cardBeside = (height: number): number => Math.min(height * 0.8, 720)

/**
 * Whether the words go beside the card. A stage hardly wider than high has no
 * room for both (a browser on half of a phone's screen, an unfolded phone on
 * its side), and is laid out like a phone held upright.
 */
function isWide(width: number, height: number, needs: StageNeeds): boolean {
  if (width <= height * 1.05) return false
  const across = cardBeside(height) * CARD_WIDTH
  if (height >= ON_ITS_SIDE) return width * 0.46 >= across
  const sides = (needs.left ?? 0) + (needs.right ?? 0) + 2 * EDGE
  return width - sides - across - GAP >= WORDS
}

export function stageLayout(
  width: number,
  height: number,
  needs: StageNeeds = { ...NO_INSETS, foot: 0 },
): StageLayout {
  const wide = isWide(width, height, needs)
  const middle = {
    x: width / 2,
    y: height / 2,
    height: Math.min(height * 0.79, (width * 0.885) / CARD_WIDTH),
  }
  const ceiling = needs.top > 0 ? needs.top + CLEAR : 0
  if (wide) {
    const full = cardBeside(height)
    const roof = Math.max(EDGE, ceiling)
    const floor = height - Math.max(EDGE, needs.bottom + CLEAR)
    const crowded =
      height / 2 - full / 2 < ceiling || height / 2 + full / 2 > floor
    const tall = crowded ? Math.min(full, floor - roof) : full
    const across = tall * CARD_WIDTH
    const after = Math.min(50, width * 0.03)
    let gap = Math.min(70, width * 0.04) + after
    let words = Math.min(460, width * 0.44)
    let from = width * 0.5 + after
    if (height < ON_ITS_SIDE) {
      const left = (needs.left ?? 0) + EDGE
      const free = width - left - (needs.right ?? 0) - EDGE - across
      gap = clamp(free - 460, GAP, gap)
      words = Math.min(460, free - gap)
      from = left + (free - gap - words) / 2 + across + gap
    }
    return {
      width,
      height,
      wide,
      low: lowness(height, needs),
      middle,
      rest: {
        x: from - gap - across * 0.5,
        y: clamp(height / 2, roof + tall / 2, floor - tall / 2),
        height: tall,
      },
      end: {
        left: `${Math.round(from)}px`,
        right: 'auto',
        top: '50%',
        bottom: 'auto',
        width: `${words}px`,
        'margin-top': `${Math.round(wordsTop(height, ceiling, needs))}px`,
      },
    }
  }
  const room = height - FOOT - needs.bottom
  const top = clamp(room * 0.05, 18, 46)
  const widest = (width * 0.92) / CARD_WIDTH
  const margin = (height > 700 ? 18 : 10) + needs.bottom
  let tall = Math.min(room - top - 22, widest)
  let y = top + (room - top - 14) / 2
  const lowest = height - margin - needs.foot - CLEAR
  if (y - tall / 2 < ceiling || y + tall / 2 > lowest) {
    const roof = Math.max(ceiling, CLEAR)
    tall = Math.max(0, Math.min(tall, lowest - roof))
    y = clamp(y, roof + tall / 2, Math.max(roof, lowest - tall / 2))
  }
  return {
    width,
    height,
    wide,
    middle,
    rest: { x: width / 2, y, height: Math.max(0, tall) },
    end: {
      left: '20px',
      right: '20px',
      top: 'auto',
      bottom: `${margin}px`,
      width: 'auto',
      'margin-top': '0',
    },
  }
}

/** How the singer's hand and mouse have turned the resting card. */
export interface HandTurn {
  /** Degrees added by dragging. */
  readonly yaw: number
  readonly pitch: number
  /** The mouse over the card, -1 to 1 each way. */
  readonly hoverX: number
  readonly hoverY: number
}

export const NO_HAND: HandTurn = { yaw: 0, pitch: 0, hoverX: 0, hoverY: 0 }

/** One picture of the card, as the renderer needs it. */
export interface CardFrame extends CardSpot {
  readonly yaw: number
  readonly pitch: number
  readonly roll: number
  readonly line: number
  readonly veil: number
  readonly caption: number
  readonly band: number
  readonly lightX: number
  readonly lightY: number
  readonly brightness: number
  /** How much of its reflection on the floor is seen, 0 for none. */
  readonly mirror: number
  /** The light in the side toward the eye, and how much of it, 0 to 1. */
  readonly edge: EdgeLight
  readonly shine: number
}

export function cardFrame(
  look: RevealLook,
  layout: StageLayout,
  hand: HandTurn = NO_HAND,
  /** Motion is switched off: no light runs along the card's side. */
  still = false,
): CardFrame {
  const { middle, rest, wide } = layout
  const u = look.settle
  const x = mix(middle.x, rest.x, u)
  const height = mix(middle.height, rest.height, u) * look.size
  const yaw = look.angle + hand.yaw + hand.hoverX * 13
  return {
    x,
    y: mix(middle.y, rest.y, u),
    height,
    yaw,
    pitch: look.tilt + hand.pitch + hand.hoverY * 9,
    roll: look.roll,
    line: look.line,
    veil: look.veil,
    caption: look.caption,
    band: look.band,
    lightX: hand.hoverX * 0.5,
    lightY: hand.hoverY * 0.4,
    brightness: mix(0.8, 1, ease(0.25, 1, look.size)),
    // Not on a phone at full size: the buttons are where the floor would be.
    mirror: wide
      ? 1 - 0.35 * ease(0.4, 1, look.size) * (1 - u)
      : 1 - ease(0.45, 0.8, look.size),
    edge: edgeLight(yaw, (layout.width / 2 - x) / Math.max(1, height), still),
    shine: edgeShine(height, u),
  }
}

/** The pool of light behind the card, as the drawn 900 px circle's scale. */
export const poolScale = (height: number, wide: boolean): number =>
  (height / 620) * (wide ? 1.25 : 1.1)

export const poolOpacity = (t: number): number =>
  0.35 + 0.65 * ease(0.9, 2.4, t)

/** The ring of light that leaves the card as it lands (drawn 600 px wide). */
export function ringAt(
  t: number,
  height: number,
): { scale: number; opacity: number } {
  const k = clamp((t - REVEAL_LAND + 0.12) / 0.62, 0, 1)
  return {
    scale: (height / 600) * (0.9 + 0.75 * (1 - Math.pow(1 - k, 3))),
    opacity: k > 0 && k < 1 ? 0.75 * (1 - k) : 0,
  }
}

/** The stars behind it all, at the same places every time. */
export function paintSky(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
): void {
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (ctx === null) return
  let seed = 9
  const next = (): number => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  for (let i = 0; i < 150; i++) {
    ctx.globalAlpha = 0.12 + next() * 0.42
    ctx.fillStyle = next() > 0.86 ? '#ffe2a3' : '#cdd6ff'
    ctx.beginPath()
    ctx.arc(next() * width, next() * height, 0.5 + next() * 1.1, 0, 7)
    ctx.fill()
  }
}
