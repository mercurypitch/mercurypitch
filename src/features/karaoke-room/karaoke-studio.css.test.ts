// ============================================================
// The studio on a phone on its side, and on the smallest phones
// ============================================================
//
// On its side the studio is one page: between the import and the tab bar a
// phone 360 px high has about 35 px left there, and the songs scrolled in
// that strip, inside two scrollers of the panel's own. On a phone narrower
// than 360 px the button that names the group shown puts the name under its
// label: beside it the Spanish and French for "All songs" ended in dots.
// jsdom lays nothing out, so this holds the rules as written, the first ones
// against the panel's in uvr.css.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const sheet = (path: string): string =>
  readFileSync(path, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//gu, '')
    .replace(/\s+/gu, ' ')

const room = sheet('src/features/karaoke-room/karaoke-room.module.css')
const panel = sheet('src/styles/uvr.css')

const SIDEWAYS = '@media (orientation: landscape) and (max-height: 500px) {'
const side = room.split(SIDEWAYS)[1]?.split('} }')[0] ?? ''

const SMALLEST = '@media (max-width: 359px) {'
const small = room.split(SMALLEST)[1]?.split('} }')[0] ?? ''

/** What the rule with this selector among its own declares there. */
const saidOf = (selector: string, rules = side): string =>
  [...rules.matchAll(/([^{}]+)\{([^{}]*)\}?/gu)].find(([, head]) =>
    head
      .split(',')
      .map((one) => one.trim())
      .includes(selector),
  )?.[2] ?? ''

describe('the Karaoke studio on a phone on its side', () => {
  it('scrolls as one page, its head with the songs', () => {
    expect(room).toContain(SIDEWAYS)
    expect(saidOf('.studio')).toContain('overflow-y: auto;')
  })

  it.each(['uvr-panel', 'uvr-panel-inner', 'panel-content'])(
    "lets the panel's %s grow with what it holds",
    (name) => {
      const said = saidOf(`.studio :global(.${name})`)
      expect(said).toContain('height: auto;')
      expect(said).toContain('overflow: visible;')
      expect(said).toContain('flex: none;')
      // The names are the panel's own.
      expect(panel).toContain(`.${name} {`)
    },
  )

  it('leaves the list of songs no scroller of its own', () => {
    const said = saidOf('.studio :global(.history-list)')
    expect(said).toContain('max-height: none;')
    expect(said).toContain('overflow-y: visible;')
    expect(panel).toContain('.history-list {')
  })
})

describe('the button that names the group shown', () => {
  const row = saidOf('.groupRow', small)
  const label = saidOf('.groupLabel', small)

  it('gives the name a row of its own below 360 px, beside the chevron alone', () => {
    expect(row).toContain('display: grid;')
    expect(row).toContain('grid-template-columns: minmax(0, 1fr) auto;')
    expect(saidOf('.groupValue', small)).toContain('grid-row: 2;')
    expect(saidOf('.groupRow svg', small)).toContain('grid-row: 1 / span 2;')
    expect(saidOf('.groupRow svg', small)).toContain('grid-column: 2;')
  })

  it('stays as high as the button beside it', () => {
    // 44 px, two of them border: the label's row, and the name's 20 px.
    expect(label).toContain('line-height: 14px;')
    expect(row).toContain('row-gap: 0;')
    expect(saidOf('.groupRow', room)).toContain('font: 400 15px/20px ')
    expect(saidOf('.groupRow', room)).toContain(
      'min-height: var(--touch-target, 44px);',
    )
  })
})
