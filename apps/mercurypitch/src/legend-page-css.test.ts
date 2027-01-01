// ============================================================
// The Legend's fixed buttons cover only what they stand on
// ============================================================
//
// "Sing it" and "Practice" float over the foot of the Legend's page. Their
// ground was still half clear at the buttons' top edge, so a past Legend's
// own "Practice" showed through between them, and on a phone 320 by 568 the
// clear strip lay on "Hear the line": a tap on it opened "Sing it". jsdom
// lays nothing out, so this holds the rules as written. Here rather than
// beside legend.css, because src/shell/ runs under jsdom, which gives no file
// URL to read from.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { LANE } from './shell/legend/legend-lane'

const css = readFileSync(
  new URL('./shell/legend/legend.css', import.meta.url),
  'utf8',
)
  .replace(/\/\*[\s\S]*?\*\//gu, '')
  .replace(/\s+/gu, ' ')

/** A declaration of the rule written for exactly this selector. */
function declared(selector: string, property: string, from = css): string {
  const rule = [...from.matchAll(/([^{}]+)\{([^{}]*)\}/gu)].find(
    ([, written]) => written.trim() === selector,
  )
  const value = new RegExp(`(?:^|;) ?${property}: ([^;]+);`, 'u').exec(
    rule?.[2].trim() ?? '',
  )
  return value?.[1] ?? ''
}

const DOCK = '.mp-legend-dock'

describe("the ground under the Legend's fixed buttons", () => {
  it('is solid from their top edge down, and under a note over them', () => {
    // One colour with no clear part, and the note stands inside it.
    expect(declared(DOCK, 'background')).toBe('#05081a')
    expect(declared(DOCK, 'padding')).toMatch(/^0 /u)
    expect(
      Number.parseFloat(
        declared(`${DOCK}:has(> .mp-legend-note:first-child)`, 'padding-top'),
      ),
    ).toBeGreaterThan(0)
  })

  it('fades out above them, over a strip that leaves taps to the page', () => {
    const strip = `${DOCK}::before`
    expect(declared(strip, 'bottom')).toBe('100%')
    expect(declared(strip, 'pointer-events')).toBe('none')
  })
})

/** The height of a button, and the room a phone leaves under the last one. */
const BUTTON = Number.parseFloat(declared('.mp-legend-btn', 'height'))
const UNDER = Number.parseFloat(
  /^0 .*? calc\((\d+)px/u.exec(declared(DOCK, 'padding'))?.[1] ?? '',
)
const GAP = Number.parseFloat(declared('.mp-legend-pair', 'gap'))

/** The rules of one size of phone alone. */
function only(media: string): string {
  const at = css.indexOf(`${media} {`)
  expect(at, media).toBeGreaterThan(0)
  return css.slice(at + media.length + 2, css.indexOf('} }', at) + 1)
}

describe('"Hear the line" on a short phone', () => {
  // How far down it ends depends on how much is written about the Legend.
  // Measured in the built app with the words of two of ours. The note that
  // steps aside is also in the sheet that asks before the first ranked take.
  it('has the room of the note under the buttons', () => {
    const note = `${DOCK} > .mp-legend-note:last-child`
    expect(declared(note, 'display', only('@media (max-height: 660px)'))).toBe(
      'none',
    )
    // "Hold the Night", on the lowest phone, 320 by 568.
    expect(568 - UNDER - BUTTON).toBeGreaterThan(491)
    // "Old Acquaintance", on 360 by 640 with 24 px of Android's own bar.
    expect(640 - 24 - UNDER - BUTTON).toBeGreaterThan(536)
  })

  it('has it on higher ones too signed out, over two buttons', () => {
    const note = ".mp-legend-pair[data-stack='true'] + .mp-legend-note"
    expect(declared(note, 'display', only('@media (max-height: 760px)'))).toBe(
      'none',
    )
    // "Hold the Night", on an iPhone SE, 375 by 667. "Old Acquaintance"
    // ends at 540 there, 3 px under the buttons' edge.
    expect(667 - UNDER - BUTTON - GAP - BUTTON).toBeGreaterThan(518)
    // "Old Acquaintance", on 360 by 740.
    expect(740 - 24 - UNDER - BUTTON - GAP - BUTTON).toBeGreaterThan(570)
  })
})

describe("the foot of the Legend's page", () => {
  it('scrolls clear of the buttons, signed in and signed out', () => {
    const room = (selector: string) =>
      Number.parseFloat(
        declared(selector, 'padding-bottom').replace('calc(', ''),
      )
    // The note's two lines and the gap over them, and the strip of the fade.
    const rest = UNDER + 12 + 36 + 20
    const scroller = '.mp-legend__scroller'
    expect(room(scroller)).toBeGreaterThan(rest + BUTTON)
    expect(
      room(`${scroller}:has(+ ${DOCK} [data-stack='true'])`),
    ).toBeGreaterThan(rest + BUTTON + GAP + BUTTON)
  })

  it('keeps the buttons out of the strip beside the notch', () => {
    expect(declared(DOCK, 'padding')).toContain('var(--safe-left, 0px)')
    expect(declared(DOCK, 'padding')).toContain('var(--safe-right, 0px)')
  })
})

// "It starts on A3" stood on that very A3: the speech bubble lay over the
// first notes of the line on every phone. How many rows its words take is
// measured in the built app, in all six languages: with the aside, three rows
// of his words and one of it, or two and two.
describe("Merc's line as a take counts in", () => {
  const SMALL =
    '@media (orientation: portrait) and (max-height: 700px), (max-width: 374px)'
  const NARROW = '@media (orientation: portrait) and (max-width: 389px)'
  const ON_STAGE = '.mp-legend-merc .mp-legend-bubble'
  const px = (value: string) => Number.parseFloat(value)

  /** The size and the row's share of it that a `font` is written with. */
  const font = (selector: string) => {
    const [, size, share] =
      /(\d+)px\/([\d.]+)/u.exec(declared(selector, 'font')) ?? []
    return { size: Number(size), share: Number(share) }
  }

  /** From the foot of the lowest note a melody can have to Merc's own foot. */
  const room = (from?: string) => {
    const under = declared('.mp-legend-lane', 'inset', from).split(' ')[2] ?? ''
    return (
      LANE.pad -
      LANE.noteHeight / 2 +
      px(under) -
      px(declared('.mp-legend-merc', 'bottom'))
    )
  }

  /** The bubble's height with `rows` of his words, and `aside` of the other. */
  const height = (rows: number, aside: number, from?: string) => {
    const [over, , below] = declared('.mp-legend-bubble', 'padding').split(' ')
    const size = px(declared(`${ON_STAGE}__say`, 'font-size', from))
    const say = rows * size * font('.mp-legend-bubble__say').share
    const other = font('.mp-legend-bubble__aside')
    const under =
      aside === 0
        ? 0
        : px(declared('.mp-legend-bubble__aside', 'margin')) +
          aside * other.size * other.share
    return px(over) + px(below) + 2 + say + under
  }

  it('stands on the foot he stands on, and points at him', () => {
    expect(declared(ON_STAGE, 'margin-bottom')).toBe('0')
    expect(px(declared(`${ON_STAGE}::before`, 'bottom'))).toBe(30)
  })

  it('ends under the lowest note, the aside with it', () => {
    expect(height(3, 1)).toBeLessThan(room())
    expect(height(2, 2)).toBeLessThan(room())
  })

  it('does so 375 px wide too, where German took three rows and two', () => {
    expect(height(3, 2)).toBeGreaterThan(room())
    const narrow = only(NARROW)
    expect(declared(`${ON_STAGE}__say`, 'font-size', narrow)).toBe('13px')
    expect(height(2, 2, narrow)).toBeLessThan(room())
  })

  it('does so on a small phone, without the aside', () => {
    const small = only(SMALL)
    expect(declared(`${ON_STAGE}__aside`, 'display', small)).toBe('none')
    expect(height(3, 0, small)).toBeLessThan(room(small))
  })
})
