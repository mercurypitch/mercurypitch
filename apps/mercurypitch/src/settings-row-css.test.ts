// ============================================================
// A settings row's value keeps its width, and the label wraps first
// ============================================================
//
// The label and the value shared a row's shortage in step, so a short value
// was cut before the label had wrapped at all: on a 320 px phone the Account
// card's "Sign in" read "Sig…" beside "Practicing on this phone only". The
// label starts from nothing now and keeps its longest word, so the shortage
// is the label's down to that word, and the value's only after it. A value
// that gets less than it needs, or more than half the row, goes on on a
// second line. Read from the stylesheet: jsdom lays nothing out.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const CSS = readFileSync(
  new URL('./shell/settings/settings.css', import.meta.url),
  'utf8',
).replace(/\/\*[\s\S]*?\*\//gu, '')

/** One declaration of the first rule for exactly this selector. */
function declaration(selector: string, property: string): string | null {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
  const rule = new RegExp(`(?:^|\\})\\s*${escaped}\\s*\\{([^}]*)\\}`, 'u').exec(
    CSS,
  )
  if (rule === null) return null
  const value = new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+);`, 'u').exec(
    rule[1],
  )
  return value === null ? null : value[1].trim()
}

/** The label of a row that has a value. */
const BESIDE_A_VALUE = '.mp-set-row__label:has(+ .mp-set-row__value)'

describe("a settings row's value", () => {
  it("gives way for the label's longest word alone, and is held to half the row", () => {
    expect(declaration('.mp-set-row__label', 'flex')).toBe('1 1 auto')
    expect(declaration(BESIDE_A_VALUE, 'flex-basis')).toBe('0')
    expect(declaration(BESIDE_A_VALUE, 'min-width')).toBe('min-content')
    expect(declaration('.mp-set-row__value', 'flex')).toBe('0 1 auto')
    expect(declaration('.mp-set-row__value', 'min-width')).toBe('0')
    expect(declaration('.mp-set-row__value', 'max-width')).toBe('50%')
  })

  it('goes on on a second line, and is cut only after it', () => {
    expect(declaration('.mp-set-row__value', 'white-space')).toBeNull()
    expect(declaration('.mp-set-row__value', 'overflow-wrap')).toBe('anywhere')
    expect(declaration('.mp-set-row__value', 'overflow')).toBe('hidden')
    expect(declaration('.mp-set-row__value', '-webkit-line-clamp')).toBe('2')
  })

  // Beside a size stands a button. Held to its longest word, the label
  // pushed that button past the card, which clips it.
  it('is a size on one line in Storage, where the label gives way alone', () => {
    expect(
      declaration('.mp-storage__kept .mp-set-row__value', 'flex-shrink'),
    ).toBe('0')
    expect(
      declaration('.mp-storage__kept .mp-set-row__label', 'min-width'),
    ).toBe('0')
  })
})

describe("a settings row's focus ring", () => {
  // The list clips its overflow to its rounded corners, so a ring drawn
  // outside the row lost its sides on every row and all of itself on a row
  // alone in its card: focused, Settings' Account card showed no ring.
  it('is drawn inside the row, since the list it sits in clips', () => {
    const width = Number.parseFloat(
      (declaration('.mp-set-row:focus-visible', 'outline') ?? '').split(
        /\s+/u,
      )[0],
    )
    const offset = Number.parseFloat(
      declaration('.mp-set-row:focus-visible', 'outline-offset') ?? 'NaN',
    )

    expect(declaration('.mp-set-list', 'overflow')).toBe('hidden')
    expect(width).toBeGreaterThanOrEqual(2)
    expect(offset).toBeLessThanOrEqual(-width)
  })

  it('rounds its corners inside the card, so the card cuts none of them', () => {
    const card = Number.parseFloat(
      declaration('.mp-set-list', 'border-radius') ?? 'NaN',
    )
    const ring = Number.parseFloat(
      declaration('.mp-set-row:focus-visible', 'border-radius') ?? 'NaN',
    )

    expect(ring).toBeGreaterThan(0)
    expect(ring).toBeLessThanOrEqual(card)
  })
})
