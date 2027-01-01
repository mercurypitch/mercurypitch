// ============================================================
// Keep on a phone on its side shows what an account keeps
// ============================================================
//
// Keep sets its ways in and the small print under what an account keeps,
// which scrolls where the phone is too short for it all. On a phone on its
// side that left its title at most: 35 px on an 844 by 390 iPhone, and
// 18 px in French. There the two stand side by side. jsdom lays nothing
// out, so this holds the rules as written. Here rather than beside
// settings.css, because src/shell/ runs under jsdom, which gives no file
// URL to read from.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync(
  new URL('./shell/settings/settings.css', import.meta.url),
  'utf8',
)
  .replace(/\/\*[\s\S]*?\*\//gu, '')
  .replace(/\s+/gu, ' ')
  .replace(/\( /gu, '(')
  .replace(/ \)/gu, ')')

const SIDEWAYS = '@media (orientation: landscape) and (max-height: 500px) {'
const at = css.indexOf(SIDEWAYS)
/** The rules for a phone on its side alone. */
const side = css.slice(at + SIDEWAYS.length, css.indexOf('} }', at) + 1)

const SHEET = "[role='dialog'].mp-offer-sheet"

/** A declaration of the rule written for exactly this selector. */
function declared(selector: string, property: string, from = side): string {
  const rule = [...from.matchAll(/([^{}]+)\{([^{}]*)\}/gu)].find(
    ([, written]) => written.trim() === selector,
  )
  const value = new RegExp(`(?:^|;) ?${property}: ([^;]+);`, 'u').exec(
    rule?.[2].trim() ?? '',
  )
  return value?.[1] ?? ''
}

/** What a sheet's own rules take of a phone's height, px (Sheet.module.css):
 *  the strip left over it, its border, its padding and its drag band. */
const SHEET_TAKES = 8 + 1 + 8 + 20

describe('Keep on a phone on its side', () => {
  it('sets what an account keeps beside the ways in, not over them', () => {
    expect(at).toBeGreaterThan(0)
    expect(declared('.mp-keep', 'display')).toBe('grid')
    expect(declared('.mp-keep', 'grid-template')).toBe(
      'auto minmax(0, 1fr) / minmax(0, 11fr) minmax(0, 10fr)',
    )
    // Rows 1 and 2 of the first column; Not now over the ways in the second.
    expect(declared('.mp-keep__body', 'grid-area')).toBe('1 / 1 / 3 / 2')
    expect(declared('.mp-keep__top', 'grid-area')).toBe('1 / 2 / 2 / 3')
    expect(declared('.mp-keep__foot', 'grid-area')).toBe('2 / 2 / 3 / 3')
  })

  it('leaves it the height it needs in the longest language', () => {
    // The voiceprint, the rows and the fact in German, 720 px wide.
    const german = 309
    const [, least] =
      /^max\((\d+)px, 13px \+ var\(--safe-bottom, 0px\)\)$/u.exec(
        declared(SHEET, '--sheet-gutter-bottom'),
      ) ?? ['', 'NaN']

    expect(360 - SHEET_TAKES - Number(least)).toBeGreaterThanOrEqual(german)
  })

  it('lets each side scroll alone, and the ways in only when they must', () => {
    expect(declared('.mp-keep__body', 'overflow-y', css)).toBe('auto')
    expect(declared('.mp-keep__foot', 'overflow')).toBe('hidden auto')
    expect(declared('.mp-keep__foot', 'min-height')).toBe('0')

    // A link's target reaches past the small print: its room is the foot's.
    const [reach] = declared('.mp-signin__fine a', 'padding', css).split(' ')
    expect(declared('.mp-keep__foot', 'padding').split(' ').at(-1)).toBe(reach)
    expect(declared('.mp-keep__foot', 'margin').split(' ').at(-1)).toBe(
      `-${reach}`,
    )
  })

  it('is wide enough for two columns, and counts the room beside it', () => {
    const [, width] = /^min\(100%, (\d+)px\)$/u.exec(
      declared(SHEET, 'width'),
    ) ?? ['', 'NaN']

    expect(Number(width)).toBe(720)
    // The shared sheet stops at 640 px.
    expect(declared(SHEET, 'max-width')).toBe('none')
    for (const edge of ['left', 'right']) {
      expect(declared(SHEET, `--sheet-gutter-${edge}`)).toBe(
        `max(16px, var(--safe-${edge}, 0px) - max(0px, 50vw - ${Number(width) / 2}px))`,
      )
    }
  })

  it('says so after the rule for a tablet on its side, which is narrower', () => {
    const tablet = css.indexOf('width: min(100%, 560px);')

    expect(tablet).toBeGreaterThan(0)
    expect(tablet).toBeLessThan(at)
  })
})
