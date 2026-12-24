// ============================================================
// Long note's note picker on a narrow phone
// ============================================================
//
// Before the first note the picker says "Any easy note" between its two
// round buttons. In Spanish those words are 191 px wide, and on a phone
// 360 px wide they broke into two lines at the left of the pill, tight
// against its edges, while the buttons beside them were drawn oval.
//
// jsdom lays nothing out, so the room the words get is worked out here from
// the stylesheet as written. The widths of the words were measured in the
// built app (Inter 600 at 17 px).

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(
  resolve(process.cwd(), 'src/features/long-note/LongNoteRoom.module.css'),
  'utf8',
).replace(/\/\*[\s\S]*?\*\//gu, '')

const NARROW = '@media (max-width: 374px) {'

/** The narrow phone's rules, and the sheet without any media query. */
const narrow = css.slice(css.indexOf(NARROW) + NARROW.length)
const always = css.slice(0, css.indexOf('@media'))

/** One declaration of the first rule for exactly this selector. */
function value(sheet: string, selector: string, property: string): string {
  const rule = new RegExp(
    `(?:^|[{}])\\s*\\${selector}\\s*\\{([^}]*)\\}`,
    'u',
  ).exec(sheet)?.[1]
  return (
    new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+);`, 'u')
      .exec(rule ?? '')?.[1]
      ?.trim() ?? ''
  )
}

/** The px of one side of a `0 12px` or a `10px 16px 28px`. */
const side = (shorthand: string): number =>
  Number(/^\S+ (\d+)px/u.exec(shorthand)?.[1] ?? Number.NaN)

/** What a phone of this width leaves for the words on one line. */
function room(phone: number): number {
  const small = phone < 375
  const gap = value(small ? narrow : always, '.picker', 'gap')
  const pad = value(
    small ? narrow : always,
    small ? '.anyNote' : '.hear',
    'padding',
  )
  const step = value(always, '.step', 'width')
  const border = 1
  return (
    phone -
    2 * side(value(always, '.bottom', 'padding')) -
    2 * Number.parseInt(step, 10) -
    2 * Number.parseInt(gap, 10) -
    2 * (side(pad) + border)
  )
}

describe("Long note's note picker on a narrow phone", () => {
  it.each([
    ['Spanish', 360, 191],
    ['Spanish', 375, 191],
    ['German', 320, 149],
    ['English', 320, 117],
  ])('keeps the %s words on one line at %i px', (_, phone, words) => {
    expect(room(phone)).toBeGreaterThanOrEqual(words)
  })

  it('stands words that need two lines whole, in the middle of the pill', () => {
    expect(value(always, '.anyNote', 'text-align')).toBe('center')
    const lines = 2 * Number(value(always, '.anyNote', 'line-height'))
    const letters = Number(/(\d+)px/u.exec(value(always, '.hear', 'font'))?.[1])
    const pill = Number.parseInt(value(always, '.hear', 'height'), 10)
    expect(lines * letters).toBeLessThanOrEqual(pill - 2)
  })

  it('keeps the two buttons beside them round', () => {
    expect(value(always, '.step', 'flex')).toBe('none')
    expect(value(always, '.step', 'width')).toBe(
      value(always, '.step', 'height'),
    )
  })
})
