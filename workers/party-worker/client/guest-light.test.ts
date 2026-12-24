// ============================================================
// Party guest light — who has which colour, and whether it can be read
// ============================================================

import { describe, expect, it } from 'vitest'
import type { Rgb } from './fireworks'
import { LIGHT } from './fireworks'
import { GUEST_LIGHTS, lightOf, nameHtml, namesHtml } from './guest-light'

const share = (value: number): number => {
  const v = value / 255
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}
const luminance = ([r, g, b]: Rgb): number =>
  0.2126 * share(r) + 0.7152 * share(g) + 0.0722 * share(b)
const contrast = (light: Rgb, dark: Rgb): number =>
  (luminance(light) + 0.05) / (luminance(dark) + 0.05)

/** How far apart two colours look: in OKLab, where 1 is black to white. */
function distance(one: Rgb, other: Rgb): number {
  const [from, to] = [one, other].map(([red, green, blue]) => {
    const [r, g, b] = [share(red), share(green), share(blue)]
    const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0514 * b)
    const m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b)
    const s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b)
    return [
      0.2105 * l + 0.7936 * m - 0.0041 * s,
      1.978 * l - 2.4286 * m + 0.4506 * s,
      0.0259 * l + 0.7828 * m - 0.8087 * s,
    ]
  })
  return Math.hypot(from[0] - to[0], from[1] - to[1], from[2] - to[2])
}

/** --surface and --signal-ink in public/party/brand.css. */
const CARD: Rgb = [26, 11, 46]
const INK: Rgb = [13, 17, 23]

describe('a guest’s colour', () => {
  it('is another one for each of the first few, whoever comes and goes', () => {
    const first = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'].map(lightOf)
    expect(new Set(first).size).toBe(GUEST_LIGHTS.length)
    expect(lightOf('g7')).toBe(lightOf('g1'))
    expect(lightOf('g31')).toBe(lightOf('g1'))
  })

  it('is a colour even for a guest nobody has numbered', () => {
    expect(lightOf('')).toBe(GUEST_LIGHTS[0])
    expect(lightOf('gx')).toBe(GUEST_LIGHTS[0])
  })

  it('can be read as a name on a card, and with dark words on it', () => {
    for (const light of GUEST_LIGHTS) {
      expect(contrast(light, CARD)).toBeGreaterThan(4.5)
      expect(contrast(light, INK)).toBeGreaterThan(4.5)
    }
  })

  it('is far from every other one, and from the gold of a score', () => {
    const others = [...GUEST_LIGHTS, LIGHT.gold]
    GUEST_LIGHTS.forEach((light, n) => {
      for (const other of others.slice(n + 1))
        expect(distance(light, other)).toBeGreaterThan(0.12)
    })
  })

  it('goes round a name as it was typed', () => {
    const ben = { guestId: 'g2', guestName: '<b>Ben</b>' }
    expect(nameHtml(ben)).toBe(
      '<span style="color:rgb(99,242,220)">&lt;b&gt;Ben&lt;/b&gt;</span>',
    )
  })

  it('goes with each of several names in a line', () => {
    const people = ['Ana', 'Ben', 'Cy', 'Dee', 'Eve'].map((guestName, n) => ({
      guestId: `g${n + 1}`,
      guestName,
    }))
    const line = (count: number): string =>
      namesHtml(people.slice(0, count)).replace(/<[^>]*>/g, '')
    expect([0, 1, 2, 3, 4, 5].map(line)).toEqual([
      '',
      'Ana',
      'Ana and Ben',
      'Ana, Ben and Cy',
      'Ana, Ben and 2\u00a0more',
      'Ana, Ben and 3\u00a0more',
    ])
    expect(namesHtml(people).match(/color:/g)).toHaveLength(2)
  })
})
