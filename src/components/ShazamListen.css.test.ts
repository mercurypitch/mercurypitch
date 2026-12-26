// ============================================================
// The Sing view's stylesheet, read as text
// ============================================================
//
// Debug opens two panels: the live pitch read-out and the fingerprint
// inspector. On a wide window they share a row, half each. At phone width
// they stack, and there each must be as tall as what is in it: sharing the
// column's height half each gave the short read-out room to spare and cut
// the inspector off under its intervals (390 x 844, measured in a bundle:
// 337 px of inspector in a 256 px panel that hides what overflows).
//
// Its buttons have an icon beside a label. The French "Arrêter et chercher"
// takes two rows on a phone 320 px wide, and took a fifth of the icon too.
//
// jsdom applies no CSS, so what the rules say is read from the sheet.

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const SHEET = readFileSync(
  resolve(__dirname, 'ShazamListen.module.css'),
  'utf8',
).replace(/\/\*[\s\S]*?\*\//g, '')

/** The body of the phone-width block (640 px and under), braces matched. */
function phoneBlock(): string {
  const start = SHEET.indexOf('@media (max-width: 640px)')
  if (start === -1) return ''
  const open = SHEET.indexOf('{', start)
  let depth = 0
  for (let at = open; at < SHEET.length; at += 1) {
    if (SHEET[at] === '{') depth += 1
    if (SHEET[at] === '}') depth -= 1
    if (depth === 0) return SHEET.slice(open + 1, at)
  }
  return ''
}

/** What `selector` sets `property` to in `css`, or undefined. */
function declared(
  css: string,
  selector: string,
  property: string,
): string | undefined {
  for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!selectors!.split(',').some((one) => one.trim() === selector)) continue
    const found = new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`).exec(
      body!,
    )
    if (found !== null) return found[1]!.trim()
  }
  return undefined
}

describe('the Sing view’s debug panels', () => {
  it('share a row half each on a wide window', () => {
    const wide = SHEET.replace(phoneBlock(), '')

    expect(declared(wide, '.debugPanels', 'display')).toBe('flex')
    expect(declared(wide, '.debugPanels', 'flex-direction')).toBeUndefined()
    expect(declared(wide, '.debugPanels > *', 'flex')).toBe('1')
  })

  it('stack at phone width, each as tall as what is in it', () => {
    const phone = phoneBlock()

    expect(declared(phone, '.debugPanels', 'flex-direction')).toBe('column')
    expect(declared(phone, '.debugPanels > *', 'flex')).toBe('none')
  })
})

describe('the icon beside a label', () => {
  it.each([
    '.stopBtn',
    '.cancelBtn',
    '.retryBtn',
    '.resultDismiss',
    '.uploadLink',
    '.speechToggle',
    '.debugToggle',
  ])('keeps its size in %s', (button) => {
    expect(declared(SHEET, `${button} svg`, 'flex')).toBe('none')
  })
})
