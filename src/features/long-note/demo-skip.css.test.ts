// ============================================================
// Long note's Skip on a phone on its side
// ============================================================
//
// While the demo plays, Skip takes the stage's top corner, and the note's
// name stands over the line at the same edge. On a phone on its side the
// stage is so low that the two met: "Skip" and "E3" were drawn over each
// other.
//
// jsdom lays nothing out, so their places are worked out here from the
// stylesheet as written. The names were measured in the built app (Inter
// 700 at 15 px).

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(
  resolve(process.cwd(), 'src/features/long-note/LongNoteRoom.module.css'),
  'utf8',
).replace(/\/\*[\s\S]*?\*\//gu, '')

const SIDEWAYS = '@media (orientation: landscape) and (max-height: 500px) {'

const always = css.slice(0, css.indexOf('@media'))
const sideways = css.slice(css.indexOf(SIDEWAYS) + SIDEWAYS.length)

/** The px of one declaration, in the first rule for exactly this selector. */
function px(sheet: string, selector: string, property: string): number {
  const rule = new RegExp(
    `(?:^|[{}])\\s*\\${selector}\\s*\\{([^}]*)\\}`,
    'u',
  ).exec(sheet)?.[1]
  return Number(
    new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*(?:0 )?(\\d+)px;`, 'u').exec(
      rule ?? '',
    )?.[1] ?? Number.NaN,
  )
}

/** "A#4", the widest name the tag shows, px. */
const WIDEST_NAME = 31.1

/** How far the tag reaches in from the stage's right edge, px. */
const tagEnds =
  px(always, '.noteTag', 'right') +
  Math.max(
    px(always, '.noteTag', 'min-width'),
    2 * px(always, '.noteTag', 'padding') + WIDEST_NAME,
  )

describe("Long note's Skip on a phone on its side", () => {
  it('stands beside the note, not over its name', () => {
    expect(css).toContain(SIDEWAYS)
    expect(px(sideways, '.skip', 'right') - tagEnds).toBeGreaterThan(6)
  })

  it('keeps the corner where the stage is high', () => {
    expect(px(always, '.skip', 'right')).toBe(px(always, '.noteTag', 'right'))
  })
})
