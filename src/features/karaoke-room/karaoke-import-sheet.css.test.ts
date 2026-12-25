// ============================================================
// The asking sheet is as tall as its content needs
// ============================================================
//
// "Separate this song?" ends in its answer. A sheet stops at 68% of the
// screen unless its host says otherwise, and on a small phone held upright
// that left the answer below the fold: Separate stood at the screen's edge
// for one song, and under it for two. jsdom lays nothing out, so this holds
// the rule as written: the height the phone has, in every posture.

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const read = (path: string): string =>
  readFileSync(resolve(process.cwd(), path), 'utf8').replace(
    /\/\*[\s\S]*?\*\//gu,
    '',
  )

const CSS = read('src/features/karaoke-room/karaoke-room.module.css')
/** A sheet's head and title, the same in every room. */
const SHEET_CSS = read('src/components/room-stage/room-sheet.module.css')

/** The stylesheet without its at-rules: what holds on every screen. */
function onEveryScreen(css: string): string {
  let kept = ''
  for (let at = 0; at < css.length; ) {
    const start = css.indexOf('@', at)
    if (start === -1) return kept + css.slice(at)
    kept += css.slice(at, start)
    let depth = 0
    let end = start
    do {
      if (css[end] === '{') depth += 1
      if (css[end] === '}') depth -= 1
      end += 1
    } while (end < css.length && (depth > 0 || css[end - 1] !== '}'))
    at = end
  }
  return kept
}

describe('the sheet that asks before a song is separated', () => {
  it('may take the height of any phone, so its answer needs no scroll', () => {
    const rule = /\.importPanel \{([^}]*)\}/u.exec(onEveryScreen(CSS))?.[1]
    expect(rule).toMatch(
      /--sheet-max-h: calc\(100dvh - var\(--safe-top, 0px\) - 8px\);/u,
    )
  })

  it('leaves no short word of its title alone on the second line', () => {
    const rule = /\.sheetTitle \{([^}]*)\}/u.exec(onEveryScreen(SHEET_CSS))?.[1]
    expect(rule).toMatch(/\stext-wrap: pretty;/u)
  })
})

describe('the line under Import a song: what a file may be', () => {
  it('leaves its last word beside the number before it', () => {
    const rule = /\.importLine \{([^}]*)\}/u.exec(onEveryScreen(CSS))?.[1]
    expect(rule).toMatch(/\stext-wrap: pretty;/u)
  })
})
