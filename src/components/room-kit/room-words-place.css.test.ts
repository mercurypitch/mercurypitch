// ============================================================
// Where Merc's words stand on a phone on its side, as the styles say it
// ============================================================
//
// In the middle under the room's name they lay on what was to be sung: the
// lighthouse's line, the ledges, Lip roll's waves. jsdom lays nothing out, so
// this holds the rules as written. The places themselves were measured in a
// browser, in every room.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (file: string): string =>
  readFileSync(new URL(file, import.meta.url), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//gu, '')
    .replace(/\s+/gu, ' ')

/** What stands in the media block written for exactly this query. */
function within(css: string, query: string): string {
  const from = css.indexOf(`@media ${query} {`)
  if (from === -1) return ''
  let depth = 0
  for (let at = css.indexOf('{', from); at < css.length; at += 1) {
    if (css[at] === '{') depth += 1
    if (css[at] === '}') depth -= 1
    if (depth === 0) return css.slice(css.indexOf('{', from) + 1, at)
  }
  return ''
}

/** A declaration of the rule written for exactly this selector. */
function declared(css: string, selector: string, property: string): string {
  const rule = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/gu)].find(
    ([, written]) => written.trim() === selector,
  )
  const value = new RegExp(`(?:^|;) ?${property}: ([^;]+);`, 'u').exec(
    rule?.[2].trim() ?? '',
  )
  return value?.[1] ?? ''
}

const SIDE = '(orientation: landscape) and (max-height: 500px)'

describe("Merc's words on a phone on its side", () => {
  const head = within(read('./RoomHeader.module.css'), SIDE)

  it("stand at the left under the room's name and end short of the middle", () => {
    expect(declared(head, '.say.say', 'left')).toBe('var(--room-say-left)')
    expect(declared(head, '.say.say', 'right')).toBe('auto')
    expect(declared(head, '.say.say', 'max-width')).toBe(
      'min(50% - 84px - var(--room-say-left), 320px)',
    )
    // The count starts after them, however long it is in a language.
    expect(declared(head, '.count', 'transform')).toBe(
      'translateX(max(0px, 50% - 72px))',
    )
  })

  it('leave the sky and the ledges their whole height', () => {
    expect(declared(head, '.room', '--room-say-lines')).toBe('0px')
  })

  it("stand by the mic in Leap and Harmony, whose notes are under the room's name", () => {
    expect(declared(head, '.say.say.low', 'top')).toBe('auto')
    expect(declared(head, '.say.say.low', 'bottom')).toContain(
      '--pushed-bottom',
    )
    for (const room of ['leap/LeapRoom.tsx', 'harmony/HarmonyRoom.tsx']) {
      expect(read(`../../features/${room}`), room).toContain('onSide="low"')
    }
  })

  it('stand in the dark beside Ng slides, which is one column of the screen', () => {
    expect(declared(head, '.say.say.beside', 'right')).toBe('calc(100% + 8px)')
    expect(read('../../features/ng-slides/NgSlidesRoom.tsx')).toContain(
      'bubbleOnSide="beside"',
    )
    // The column would cut them off.
    const column = read('../../features/ng-slides/NgSlidesRoom.module.css')
    expect(declared(column, '.room', 'overflow')).toBe('hidden')
    expect(declared(within(column, SIDE), '.room', 'overflow')).toBe('visible')
  })

  it("are not held to an upright phone's width in Leap there", () => {
    const leap = read('../../features/leap/LeapRoom.module.css')
    const upright = '(orientation: portrait), (min-height: 501px)'
    const words = '.room:not(.atResult) .bubble'
    expect(declared(within(leap, upright), words, 'max-width')).toBe(
      'min(100% - 76px, 320px)',
    )
    expect(leap.split(words)).toHaveLength(2)
  })
})
