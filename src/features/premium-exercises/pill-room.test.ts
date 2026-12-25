// ============================================================
// The Sing screen's pill: room for "Warmed up today" and the week's dots
// ============================================================
//
// Once the day's warm-up is sung, the pill's second line holds words and the
// week's seven dots. On a phone 360 or 375 px wide the words ended in "…":
// "Warmed up …" beside dots that may not shrink, since today's ring would
// touch its neighbors. There the glyph gives them its room.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const SHEET = readFileSync(
  'src/features/premium-exercises/premium-exercises.module.css',
  'utf8',
)

/** The body of the first rule in `css` that opens with `head`. */
function body(css: string, head: string): string {
  const at = css.indexOf(`${head} {`)
  if (at < 0) return ''
  let depth = 0
  for (let end = css.indexOf('{', at); end < css.length; end++) {
    if (css[end] === '{') depth++
    if (css[end] === '}' && --depth === 0) return css.slice(at, end)
  }
  return ''
}

const px = (rule: string, declaration: RegExp): number =>
  Number(declaration.exec(rule)?.[1])

const NARROWEST_WITH_GLYPH = 380
const NARROW = body(SHEET, `@media (max-width: ${NARROWEST_WITH_GLYPH - 1}px)`)
const BESIDE_DOTS = '.pill[data-words-beside-dots]'

/**
 * What the words have on a phone `width` px wide. Beside the glyph it is
 * 81 px at 360, measured in a browser, and the pill grows with the phone.
 */
function roomAt(width: number): number {
  const besideGlyph = 81 + width - 360
  if (width >= NARROWEST_WITH_GLYPH) return besideGlyph
  if (!/\sdisplay: none;/u.test(body(NARROW, `${BESIDE_DOTS} .glyph`))) {
    return besideGlyph
  }
  const glyph = px(body(SHEET, '\n.glyph'), /\swidth: (\d+)px/u)
  const gap = px(body(SHEET, '\n.pill'), /\sgap: (\d+)px/u)
  const left = px(body(SHEET, '\n.pill'), /\spadding: 0 8px 0 (\d+)px/u)
  const leftNow = px(body(NARROW, BESIDE_DOTS), /\spadding-left: (\d+)px/u)
  return besideGlyph + glyph + gap - (leftNow - left)
}

describe('the words beside the dots, once the day is warmed up', () => {
  // In Inter 400 at 12 px, measured in a browser.
  it.each([
    ['Warmed up today', 100.4],
    ['Ya has calentado', 96.9],
    ['Eingesungen', 73.5],
  ])('stand whole from 360 px up: %s', (_, words) => {
    for (const width of [360, 375, NARROWEST_WITH_GLYPH]) {
      expect(roomAt(width), `${width} px`).toBeGreaterThanOrEqual(words)
    }
  })
})
