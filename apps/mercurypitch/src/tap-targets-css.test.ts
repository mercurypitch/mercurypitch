// ============================================================
// The shell's small controls take a tap over 44 px
// ============================================================
//
// A control may be drawn smaller than the 44 px a finger needs, as the
// system's own switch is, if the area that takes the tap is not. The
// settings switch is drawn at iOS's 51 x 31, and its target was those 31 px
// (measured on the Account screen at every phone size); a pseudo-element
// now takes the tap over 45. Worked out here from the stylesheet as
// written, since jsdom lays nothing out: the drawn size, grown by the
// pseudo-element's negative inset on each side.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const sheet = (path: string): string =>
  readFileSync(new URL(path, import.meta.url), 'utf8').replace(
    /\/\*[\s\S]*?\*\//gu,
    '',
  )

const SETTINGS = sheet('./shell/settings/settings.css')
const SHELL = sheet('./shell/shell.css')
const SING = sheet('../../../src/features/sing-room/sing-room.module.css')
const KARAOKE = sheet(
  '../../../src/features/karaoke-room/karaoke-room.module.css',
)

/** One declaration of the first rule for exactly this selector. */
function declaration(
  css: string,
  selector: string,
  property: string,
): string | null {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
  const rule = new RegExp(`(?:^|\\})\\s*${escaped}\\s*\\{([^}]*)\\}`, 'u').exec(
    css,
  )
  if (rule === null) return null
  const value = new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+);`, 'u').exec(
    rule[1],
  )
  return value === null ? null : value[1].trim()
}

const px = (value: string | null): number =>
  value === null ? Number.NaN : Number(/^(-?[\d.]+)(?:px)?$/u.exec(value)?.[1])

/**
 * The tappable box: the drawn size, grown by the `::after` area's negative
 * inset (`inset: <vertical> <horizontal>`), or the drawn size alone. The area
 * is measured from inside the control's border.
 */
function target(
  css: string,
  selector: string,
): { width: number; height: number } {
  const drawn = (side: 'width' | 'height'): number =>
    px(
      declaration(css, selector, side) ??
        declaration(css, selector, `min-${side}`),
    )
  const width = drawn('width')
  const height = drawn('height')
  const inset = declaration(css, `${selector}::after`, 'inset')
  if (inset === null) return { width, height }
  const edge = Number.parseFloat(declaration(css, selector, 'border') ?? '0')
  const [vertical, horizontal = vertical] = inset.split(/\s+/u).map(px)
  const grown = (size: number, by: number): number =>
    Math.max(size, size - 2 * (edge + Math.min(0, by)))
  return { width: grown(width, horizontal), height: grown(height, vertical) }
}

describe("the shell's small controls", () => {
  it('draws the settings switch at 51 x 31 and takes a tap over 44 px or more each way', () => {
    const switchBox = target(SETTINGS, '.mp-switch')

    expect(px(declaration(SETTINGS, '.mp-switch', 'height'))).toBe(31)
    expect(switchBox.width).toBeGreaterThanOrEqual(44)
    expect(switchBox.height).toBeGreaterThanOrEqual(44)
  })
})

describe("the controls in the rooms' options", () => {
  it.each([
    ["Sing's switches", SING, '.toggle'],
    ["Sing's octave buttons", SING, '.stepBtn'],
    ["Sing's precount", SING, '.precount button'],
    ["Karaoke's buttons", KARAOKE, '.optionButton'],
    ["Karaoke's choices", KARAOKE, '.segment'],
  ])('%s take a tap over 44 px or more each way', (_name, css, selector) => {
    const box = target(css, selector)
    expect(box.width).toBeGreaterThanOrEqual(44)
    expect(box.height).toBeGreaterThanOrEqual(44)
    // The area hangs on the control itself.
    if (declaration(css, `${selector}::after`, 'inset') !== null) {
      expect(declaration(css, selector, 'position')).toBe('relative')
    }
  })

  // The short walk reads the letters of every field in the built app.
  it('draws a pick list a finger high, in letters an iPhone does not zoom into', () => {
    const field =
      ':root[data-native-shell]\n  :is(select, textarea, input:where(:not(.mp-code__input)))'
    expect(declaration(SHELL, field, 'font-size')).toBe('16px')
    expect(
      declaration(SHELL, ':root[data-native-shell] select', 'min-height'),
    ).toBe('var(--touch-target)')
  })
})
