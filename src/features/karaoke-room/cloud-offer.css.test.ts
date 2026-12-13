// ============================================================
// The Cloud offer's line on what stays free, as its stylesheet sets it
// ============================================================
//
// jsdom applies no stylesheet, so CloudOffer.test.tsx sees none of this. The
// line is two lines of fine print above the plan. The art above gives up
// their height, so the room above the deal, which the status line takes, is
// the room it had before the line, and Subscribe stays where it is. That
// height is written twice, in the line's own type and margin and in the
// art's height, and only this file holds the two together. Read from the
// rules as written; a browser measured the result when the line went in.

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const CSS = readFileSync(
  resolve(process.cwd(), 'src/features/karaoke-room/cloud-offer.module.css'),
  'utf8',
)

/** The short phone's rules start here (an SE and smaller). */
const SHORT = CSS.indexOf('@media (max-height: 740px) and (min-height: 501px)')

/** The body of the first rule written for exactly `selector`, from `at` on. */
function rule(selector: string, at = 0): string {
  const open = CSS.indexOf(`${selector} {\n`, at)
  if (open === -1) throw new Error(`no rule for ${selector}`)
  return CSS.slice(open, CSS.indexOf('}', open))
}

/** Every value a rule gives `property`, in order: a fallback, then the one
 *  that stands. */
function values(body: string, property: string): string[] {
  return [
    ...body.matchAll(new RegExp(`\\n\\s*${property}:\\s*([^;]+);`, 'gu')),
  ].map((found) => found[1].replace(/\s+/gu, ' ').trim())
}

function value(body: string, property: string): string {
  const [found] = values(body, property)
  if (found === undefined) throw new Error(`no ${property} in the rule`)
  return found
}

function luminance(hex: string): number {
  const [r, g, b] = (hex.match(/[\da-f]{2}/giu) ?? []).map((pair) => {
    const channel = Number.parseInt(pair, 16) / 255
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(ink: string, ground: string): number {
  const [hi, lo] = [luminance(ink), luminance(ground)].sort((a, b) => b - a)
  return (hi + 0.05) / (lo + 0.05)
}

/** What the line takes on a phone: two lines of its type, and its margin. */
function lineCost(): number {
  const line = rule('\n.staysFree')
  const type = /(\d+)px\/(\d+)px/u.exec(value(line, 'font'))
  const under = /^0 0 (\d+)px$/u.exec(value(line, 'margin'))
  if (type === null || under === null) {
    throw new Error('the line is not set in px')
  }
  return 2 * Number(type[2]) + Number(under[1])
}

/** The px each of a rule's heights takes off the art: the vh fallback's,
 *  then the dvh rule's that stands. */
function givenUp(hero: string): number[] {
  return values(hero, 'height').map((height) =>
    Number(/d?vh - (\d+)px/u.exec(height)?.[1] ?? 0),
  )
}

describe("the Cloud offer's line on what stays free", () => {
  it('is read on the night at 4.5:1 or more, in type no smaller than 13 px', () => {
    const night = rule('\n.night')
    const line = rule('\n.staysFree')
    const ink = /^var\((--[\w-]+)\)$/u.exec(value(line, 'color'))?.[1] ?? ''

    expect(
      contrast(value(night, ink), value(night, '--sheet-bg')),
    ).toBeGreaterThanOrEqual(4.5)
    expect(Number(/(\d+)px\//u.exec(value(line, 'font'))?.[1])).toBe(13)
  })

  it('costs the art exactly its own two lines, so nothing under the art moves', () => {
    expect(givenUp(rule('\n.hero'))).toEqual([lineCost(), lineCost()])
  })

  it('takes from a short phone some of what the line costs, never more', () => {
    const [fallback, stands] = givenUp(rule('\n  .hero', SHORT))

    expect(stands).toBe(fallback)
    expect(stands).toBeGreaterThan(0)
    expect(stands).toBeLessThanOrEqual(lineCost())
  })

  it('arrives with the plan, and holds still under reduced motion', () => {
    const plan = CSS.indexOf('\n.moving .plan,')
    const arrives = CSS.slice(CSS.lastIndexOf('\n\n', plan), plan)
    const still = CSS.slice(
      CSS.indexOf('@media (prefers-reduced-motion: reduce)'),
      CSS.indexOf('@keyframes cloudFade'),
    )

    expect(arrives).toContain('.moving .staysFree,')
    expect(still).toMatch(/\n\s+\.staysFree,\n/u)
  })
})
