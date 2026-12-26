// ============================================================
// The door's words, on every picture a room can be given
// ============================================================
//
// They stand on the picture itself, and the shade over it was drawn for the
// two pictures the rooms open with, which are dark. Over the others, held
// sideways above all, the small gray lines vanished in a window or a lamp:
// 1.3 to 1 over Morning Conservatory, where 4.5 to 1 is what small print
// asks for. Each picture was photographed without its shade at seven sizes
// of phone, and the darkest shade any line asked for is written down here.
// Read from the stylesheet as written, since jsdom lays nothing out.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const CSS = readFileSync(
  'src/features/instrument-rooms/ui/room-ui.module.css',
  'utf8',
).replace(/\/\*[\s\S]*?\*\//gu, '')

const rule = (selector: string): string =>
  [...CSS.matchAll(/([^{}]+?)\s*\{([^{}]*)\}/gu)]
    .filter(([, name]) => name.trim() === selector)
    .map(([, , body]) => body)
    .join('\n')

const percent = (body: string, pattern: RegExp): number =>
  Number(pattern.exec(body)?.[1] ?? Number.NaN) / 100

const GROUND = {
  dark: percent(rule('.room'), /--door-ground: (\d+)%/u),
  light: percent(
    rule(".room[data-room-treatment='light']"),
    /--door-ground: (\d+)%/u,
  ),
}

/** The shade over the whole picture: its three stops, from the top down. */
const [top, thin, foot] = [
  ...rule('.veil').matchAll(/rgb\(8 11 16 \/ (\d+)%\) (\d+)%/gu),
].map(([, shade, at]) => ({ shade: Number(shade) / 100, at: Number(at) / 100 }))
const between = (
  from: { shade: number; at: number },
  to: { shade: number; at: number },
  at: number,
): number =>
  from.shade + ((to.shade - from.shade) * (at - from.at)) / (to.at - from.at)

/** What both leave dark, this far above the foot of a screen this tall. */
const shade = (above: number, height: number, ground: number): number => {
  const at = 1 - above / height
  const veil = at < thin.at ? between(top, thin, at) : between(thin, foot, at)
  const [full, gone] = [...rule('.veil::after').matchAll(/(\d+)px/gu)].map(
    ([, px]) => Number(px),
  )
  const share = Math.min(1, Math.max(0, (gone - above) / (gone - full)))
  return 1 - (1 - veil) * (1 - ground * share)
}

describe("the door's words", () => {
  it.each([
    // [what, above the foot, height of the screen, dark rooms, light rooms]
    ['the kind of room, on a phone 740 by 360', 271, 360, 0.24, 0.64],
    ['the kind of room, on a phone 320 by 568', 347, 568, 0.52, 0.66],
    ['the sentence, on a phone 740 by 360', 238, 360, 0.18, 0.54],
    ['the small lines, on a phone 740 by 360', 181, 360, 0.6, 0.67],
    ['the small lines, on a phone 568 by 320', 201, 320, 0.22, 0.66],
    ['the name, on a phone 320 by 568', 439, 568, 0.32, 0.34],
  ])('can be read: %s', (_what, above, height, dark, light) => {
    expect(shade(above, height, GROUND.dark)).toBeGreaterThanOrEqual(dark)
    expect(shade(above, height, GROUND.light)).toBeGreaterThanOrEqual(light)
  })

  it('leave the picture as it is above them', () => {
    expect(shade(520, 844, GROUND.light)).toBeCloseTo(shade(520, 844, 0), 6)
  })

  it('take their ground with them when a song goes on', () => {
    expect(rule(".veil[data-deep='true']::after")).toMatch(/opacity: 0;/u)
    expect(rule('.veil::after')).toMatch(/transition: opacity/u)
  })

  it('leave the name to the header where the screen is too short', () => {
    expect(rule('.door')).toMatch(/container-type: size;/u)
    const short = /@container \(max-height: 225px\) \{([\s\S]*?)\n {2}\}/u.exec(
      CSS,
    )?.[1]
    expect(short).toMatch(/\.doorName,\s*\.doorKind \{[^}]*clip-path/u)
    expect(short).not.toMatch(/display: none|visibility: hidden/u)
  })
})
