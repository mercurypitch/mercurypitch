// ============================================================
// The matches of a search by singing, read from the stylesheet
// ============================================================
//
// The list was as wide as its longest match, up to 500 px, so on a phone its
// cards ran off the right edge with the badge that says whose song it is
// (390 x 844, measured in a bundle: 488 px of list). The bar under each match
// had a width and no color, so it always looked empty.
//
// jsdom applies no CSS, so what the rules say is read from the sheet.

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const SHEET = readFileSync(
  resolve(__dirname, 'ShazamResults.module.css'),
  'utf8',
).replace(/\/\*[\s\S]*?\*\//g, '')

/** Where the rules for a phone begin: the last block of the sheet. */
const PHONE = SHEET.indexOf('@media (max-width: 560px)')
const EVERYWHERE = SHEET.slice(0, PHONE)
const ON_A_PHONE = SHEET.slice(SHEET.indexOf('{', PHONE) + 1)

/** What `selector` sets `property` to in `css`, or undefined. */
function declared(
  css: string,
  selector: string,
  property: string,
): string | undefined {
  for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (selectors!.trim() !== selector) continue
    const found = new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`).exec(
      body!,
    )
    if (found !== null) return found[1]!.trim()
  }
  return undefined
}

describe('the matches of a search by singing', () => {
  it('are as wide as the screen, and no wider', () => {
    expect(declared(EVERYWHERE, '.container', 'width')).toBe('100%')
    expect(declared(EVERYWHERE, '.container', 'max-width')).toBe('500px')
  })

  it('give a song’s name a row of its own on a phone, and all of it', () => {
    expect(PHONE).toBeGreaterThan(0)
    expect(declared(ON_A_PHONE, '.matchHeader', 'flex-wrap')).toBe('wrap')
    expect(declared(ON_A_PHONE, '.name', 'order')).toBe('1')
    expect(declared(ON_A_PHONE, '.name', 'flex')).toBe('1 0 100%')
    expect(declared(ON_A_PHONE, '.name', 'white-space')).toBe('normal')
  })

  it('fill the bar in the color of how sure each match is', () => {
    expect(declared(EVERYWHERE, '.fill', 'background')).toBe('currentColor')
    for (const tier of ['Auto', 'High', 'Medium', 'Low', 'None']) {
      expect(declared(EVERYWHERE, `.confidence${tier}`, 'color')).toMatch(
        /^#[\da-f]{6}$/u,
      )
    }
  })
})
