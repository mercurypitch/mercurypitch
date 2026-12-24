// ============================================================
// The Sing room's key and microphone chips: a finger's tap, and a mic that
// shows it is on
// ============================================================
//
// Both chips are drawn 32 px tall, the kit's look, under the 44 px a finger
// needs; and the microphone's chip drew its on state with the glass's own
// edge, 1.26:1 against the room, the same as off. The look stays: a box of
// the chip's own takes the tap over 44 px, and the on state gets an edge of
// 3:1 or more. Worked out here from the stylesheet as written, since jsdom
// lays nothing out; the built room is measured in a browser as well.

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(
  resolve(process.cwd(), 'src/features/sing-room/sing-room.module.css'),
  'utf8',
).replace(/\/\*[\s\S]*?\*\//gu, '')

/** A rule's body in the room's stylesheet, by its exact selector. */
function rule(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
  return (
    new RegExp(`(?:^|\\})\\s*${escaped}\\s*\\{([^}]*)\\}`, 'u').exec(
      css,
    )?.[1] ?? ''
  )
}

/** One declaration of that rule. */
function value(selector: string, property: string): string | null {
  return (
    new RegExp(`(?:^|;|\\{)\\s*${property}\\s*:\\s*([^;]+);`, 'u')
      .exec(rule(selector))?.[1]
      ?.trim() ?? null
  )
}

const px = (text: string | null | undefined): number =>
  Number(/^(-?[\d.]+)px$/u.exec(text ?? '')?.[1] ?? Number.NaN)

const luminance = (hex: string): number => {
  const [r, g, b] = (hex.match(/[a-f\d]{2}/giu) ?? []).map((channel) => {
    const v = Number.parseInt(channel, 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const contrast = (a: string, b: string): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** The room behind the column: the dark stage's surface (dark-stage.css). */
const ROOM = '#0d1117'
/** The chip's glass: the stage's --bg-secondary at 72% over the room. */
const GLASS = '#13181f'

describe("the Sing room's key and microphone chips", () => {
  it('keep their 32 px look and take a tap over 44 px', () => {
    expect(px(value('.chip', 'height'))).toBe(32)
    // The border is 1 px (`border: 1px solid ...`); the reach is measured
    // from the padding box, as an absolute box's inset is.
    const border = px(/^(\d+px)/u.exec(value('.chip', 'border') ?? '')?.[1])
    expect(border).toBe(1)
    expect(value('.chipReach', 'overflow')).toBe('visible')
    expect(value('.chipReach', 'position')).toBe('relative')
    const [vertical] = (value('.chipReach::after', 'inset') ?? '')
      .split(/\s+/u)
      .map(px)
    const reach = 32 - 2 * border - 2 * vertical
    expect(reach).toBeGreaterThanOrEqual(44)
  })

  it('give the reach room in their row, without moving the row', () => {
    // The row clips at its padding box: the reach past the chip's edge
    // fits inside its padding, which a margin as deep takes back.
    const [vertical] = (value('.chipReach::after', 'inset') ?? '')
      .split(/\s+/u)
      .map(px)
    const past = -vertical - 1
    expect(px(value('.hud', 'padding-block'))).toBeGreaterThanOrEqual(past)
    expect(px(value('.hud', 'margin-block'))).toBe(
      -px(value('.hud', 'padding-block')),
    )
  })

  it('keep their row whole on a short phone, where the canvas gives way', () => {
    // A row that clips has no least height of its own in the column.
    expect(value('.hud', 'overflow')).toBe('hidden')
    expect(value('.hud', 'flex')).toBe('0 0 auto')
    expect(value('.canvasWrap', 'flex')).toBe('1 1 auto')
    expect(value('.canvasWrap', 'min-height')).toBe('0')
  })

  it("leave the demo's label off the words under a stage lower than itself", () => {
    const height = px(value('.demoChip', 'height'))
    expect(height).toBe(32)
    expect(value('.traceWrap .demoChip', 'top')).toBe(
      `min(8px, 100% - ${height}px)`,
    )
  })

  it("draws the microphone's on state with an edge of 3:1 against the room and its glass", () => {
    const edge = /#[\da-f]{6}/iu.exec(
      value(".chip[aria-pressed='true']", 'border-color') ?? '',
    )?.[0]
    expect(edge).toBeDefined()
    expect(contrast(edge ?? ROOM, ROOM)).toBeGreaterThanOrEqual(3)
    expect(contrast(edge ?? GLASS, GLASS)).toBeGreaterThanOrEqual(3)
    // Off, the glass's own edge, as it was: the on state is what changed.
    expect(value('.chip', 'border')).toBe('1px solid rgb(230 237 243 / 10%)')
  })
})
