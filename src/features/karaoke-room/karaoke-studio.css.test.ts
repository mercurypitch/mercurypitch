// ============================================================
// The studio is one page on a phone on its side
// ============================================================
//
// Between the import and the tab bar a phone 360 px high has about 35 px
// left there. The songs scrolled in that strip, inside two scrollers of the
// panel's own. jsdom lays nothing out, so this holds the rules as written,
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

/** What the rule with this selector among its own declares there. */
const saidOf = (selector: string): string =>
  [...side.matchAll(/([^{}]+)\{([^{}]*)\}?/gu)].find(([, head]) =>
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
