// ============================================================
// The score on a phone lying on its side
// ============================================================
//
// The Piano leaves its score 138 px there (844x390), and the score's own floor
// of 220 px put the lower half of the staff under the tab bar. No test in
// jsdom lays a stylesheet out, so the rules that give the staff the height
// there is are read here as text.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const SCORE = readFileSync('src/components/SheetMusicView.module.css', 'utf8')
const APP = readFileSync('src/styles/app.css', 'utf8')

/** What stands between the braces that open after `start`. */
function bodyAfter(css: string, start: string): string {
  const open = css.indexOf('{', css.indexOf(start))
  let depth = 1
  let at = open + 1
  while (depth > 0 && at < css.length) {
    if (css[at] === '{') depth++
    if (css[at] === '}') depth--
    at++
  }
  return css.slice(open + 1, at - 1)
}

describe('the score in a host lower than its floor', () => {
  const short = bodyAfter(SCORE, '@container (max-height: 230px)')

  it('takes the height there is', () => {
    expect(bodyAfter(short, '.frame,')).toMatch(/min-height:\s*0;/)
    expect(short).toMatch(/\.frame,\s*\.sheetScroll\s*\{/)
  })

  it('gives its header up to the staff', () => {
    expect(bodyAfter(short, '.header')).toMatch(/display:\s*none;/)
  })

  it("keeps the lines that stand in the staff's place whole", () => {
    expect(bodyAfter(short, '.emptyState')).toMatch(/min-height:\s*0;/)
    expect(bodyAfter(short, '.emptyMark')).toMatch(/display:\s*none;/)
    // The sheet behind them is taller than what is seen of it.
    expect(bodyAfter(short, '.errorState')).toMatch(/height:\s*calc\(100cqh/)
  })

  it("hears of the height from the Piano's surface", () => {
    const surface = bodyAfter(APP, '\n.practice-sheet-surface {')
    expect(surface).toMatch(/container-type:\s*size;/)
    expect(bodyAfter(APP, '.practice-sheet-surface > .sheet-loading')).toMatch(
      /min-height:\s*0;/,
    )
  })
})
