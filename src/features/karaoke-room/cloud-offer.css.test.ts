// ============================================================
// The Cloud offer's line on what stays free, as its stylesheet sets it
// ============================================================
//
// jsdom applies no stylesheet, so CloudOffer.test.tsx sees none of this. The
// line is two lines of fine print above the plan. The art above gives up
// their height, so the room above the deal, which the status line takes, is
// the room it had before the line, and Subscribe stays where it is. On a
// short phone the art can give only part of it and the steps give the rest;
// held sideways there is no art, so the sheet widens to keep the line to two
// lines, and under 380 px tall the line stands down. That height is written
// in several places, in the line's own type and margin, the art's height and
// the steps' spacing, and only this file holds them together. Read from the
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

/** The narrowest phones, where a step's name has the least room. */
const NARROW = CSS.indexOf('@media (max-width: 340px)')

/** A phone held sideways, then one held sideways under 380 px tall. */
const SIDEWAYS = CSS.indexOf('@media (max-height: 500px)')
const SHORT_SIDEWAYS = CSS.indexOf('@media (max-height: 379px)')

/** A short phone's spacing between the steps before the line went in: the
 *  path's margins, 12 and 10 px, and each of the two gaps between the three
 *  steps, 10 px. */
const SHORT_PATH_MARGINS_BEFORE = 22
const SHORT_STEP_GAP_BEFORE = 10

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

  it('makes a short phone pay for the line between the art and the steps, so Subscribe stays put', () => {
    const hero = rule('\n  .hero', SHORT)
    const [fallback, stands] = givenUp(hero)
    const [top, , bottom] = value(rule('\n  .path', SHORT), 'margin')
      .split(' ')
      .map((side) => Number.parseInt(side, 10))
    const gap = Number.parseInt(
      value(rule('\n  .step', SHORT), 'padding-bottom'),
      10,
    )
    const fromSteps =
      SHORT_PATH_MARGINS_BEFORE -
      (top + bottom) +
      2 * (SHORT_STEP_GAP_BEFORE - gap)

    expect(stands).toBe(fallback)
    expect(stands).toBeGreaterThan(0)
    expect(stands + fromSteps).toBe(lineCost())
    // Under 68 px of art the title runs into Not now.
    for (const height of values(hero, 'height')) {
      expect(height).toMatch(/^clamp\(68px, /u)
    }
  })

  it('hides Merc on a short phone, where he would stand whole behind Not now', () => {
    expect(value(rule('\n  .heroGuest', SHORT), 'visibility')).toBe('hidden')
  })

  it('widens the sheet held sideways, and stands the line down under 380 px tall', () => {
    expect(SIDEWAYS).toBeGreaterThan(SHORT)
    expect(value(rule('\n  .night.panel', SIDEWAYS), 'max-width')).toBe('none')
    expect(SHORT_SIDEWAYS).toBeGreaterThan(SIDEWAYS)
    expect(value(rule('\n  .staysFree', SHORT_SIDEWAYS), 'display')).toBe(
      'none',
    )
  })

  it('arrives with the plan, and holds still under reduced motion', () => {
    const plan = CSS.indexOf('\n.moving .plan,')
    const group = CSS.slice(
      CSS.lastIndexOf('}', plan) + 1,
      CSS.indexOf('{', plan),
    )
    const still = CSS.slice(
      CSS.indexOf('@media (prefers-reduced-motion: reduce)'),
      CSS.indexOf('@keyframes cloudFade'),
    )

    expect(group).toMatch(/\.moving \.staysFree[,\s]/u)
    expect(still).toMatch(/\n\s+\.staysFree,\n/u)
  })
})

// "Create a free account" was a line of blue text under Subscribe, and the
// owner did not take it for something to tap (27 Dec 2026).
describe('the free account under Subscribe', () => {
  const night = rule('\n.night')
  const button = rule('\n.freeAccount')
  const named = (property: string): string =>
    value(
      night,
      /^var\((--[\w-]+)\)$/u.exec(value(button, property))?.[1] ?? '',
    )

  it("stands on a ground of its own, in Subscribe's shape", () => {
    expect(named('background')).not.toBe(value(night, '--sheet-bg'))
    expect(value(button, 'border-radius')).toBe(
      value(rule('\n.subscribe'), 'border-radius'),
    )
  })

  it('is read on it at 4.5:1 or more', () => {
    expect(
      contrast(named('color'), named('background')),
    ).toBeGreaterThanOrEqual(4.5)
  })
})

describe('a line of the offer that needs two rows', () => {
  // "up to 12 / minutes" and "comes on 1 / November" on the narrow phones, and
  // in German "Unser Server nimmt den Gesang / heraus".
  it.each(['.stepTitle', '.stepDetail', '.freeLine'])(
    'leaves no lone word on the second (%s)',
    (selector) => {
      expect(value(rule(selector), 'text-wrap')).toBe('pretty')
    },
  )
})

describe('the three steps of the offer', () => {
  it('begin 4 px closer to their numbers on the narrowest phones, for a name to keep to its line', () => {
    const gap = (step: string) => Number.parseInt(value(step, 'column-gap'), 10)

    expect(NARROW).toBeGreaterThan(CSS.indexOf('\n.step {'))
    expect(gap(rule('\n.step')) - gap(rule('\n  .step', NARROW))).toBe(4)
  })
})

// Four links need more than a phone's width in most languages. They break
// between the pairs only, and the room a line takes is the same as before
// Sign in was there: 44 px for one, 32 more for a second.
describe('the small links at the foot', () => {
  const pair = rule('\n.pair')
  const between = rule('\n.dot')
  const pulledIn = Number(/^-(\d+)px 0$/u.exec(value(pair, 'margin'))?.[1])

  it('never part a pair', () => {
    expect(value(pair, 'display')).toBe('inline-block')
    expect(value(pair, 'white-space')).toBe('nowrap')
  })

  it('take a line of 44 px where one line is enough', () => {
    expect(value(rule('\n.footer'), 'padding')).toBe(`${pulledIn}px 0`)
    expect(value(between, 'line-height')).toBe(
      `calc(var(--touch-target, 44px) - ${2 * pulledIn}px)`,
    )
    expect(value(rule('\n.footer a'), 'min-height')).toBe(
      'var(--touch-target, 44px)',
    )
  })
})
