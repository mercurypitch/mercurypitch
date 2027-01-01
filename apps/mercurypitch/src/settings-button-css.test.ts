// ============================================================
// A button of Settings that is off still reads
// ============================================================
//
// "Send code", "Sign in" and "Save" wait for something to be typed, so they
// are the first thing on their screen. Off, they were their own colours at
// 0.4: dark ink on dark blue. Worked out from the stylesheets as written,
// in every theme that sets the two colours. Beside settings-rows-css.test.ts,
// for its reason: src/shell/ runs under jsdom, which gives no file URL.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (path: string): string =>
  readFileSync(new URL(path, import.meta.url), 'utf8').replace(
    /\/\*[\s\S]*?\*\//gu,
    '',
  )
const settings = read('./shell/settings/settings.css')
const themes = read('../../../src/styles/app.css')

/** What a button that is off declares for `property`. */
function off(property: string): string {
  const rule = [...settings.matchAll(/([^{}]+)\{([^{}]*)\}/gu)].find(
    ([, written]) => written.trim().startsWith('.mp-set-button:disabled'),
  )
  return (
    new RegExp(`(?:^|[;\\s])${property}:\\s*([^;]+);`, 'u').exec(
      rule?.[2] ?? '',
    )?.[1] ?? ''
  )
}

const tokenIn = (value: string): string =>
  /^var\((--[\w-]+)\)$/u.exec(value)?.[1] ?? `no token in "${value}"`

function luminance(hex: string): number {
  const [r, g, b] = (hex.match(/[\da-f]{2}/giu) ?? []).map((pair) => {
    const channel = Number.parseInt(pair, 16) / 255
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(ink: string, ground: string): number {
  const [hi, lo] = [luminance(ink), luminance(ground)].sort((a, b) => b - a)
  return (hi + 0.05) / (lo + 0.05)
}

/** Each theme's own value of a token, in the order the themes are written. */
const values = (token: string): string[] =>
  [...themes.matchAll(new RegExp(`${token}:\\s*(#[\\da-f]{6});`, 'giu'))].map(
    ([, hex]) => hex,
  )

describe('a button of Settings that is off', () => {
  it('keeps its words at 4.5:1 or more on the screen, cards and sheets in every theme', () => {
    // No ground of its own. A tinted note under it takes a little more: 4.1:1
    // at the least, in the two green and blue themes.
    expect(off('background')).toBe('transparent')
    expect(off('opacity')).toBe('')
    const inks = values(tokenIn(off('color')))
    expect(inks.length).toBeGreaterThan(1)

    for (const surface of ['--bg-primary', '--bg-secondary']) {
      const grounds = values(surface)
      expect(grounds).toHaveLength(inks.length)
      for (const [at, ink] of inks.entries()) {
        expect(contrast(ink, grounds[at])).toBeGreaterThanOrEqual(4.5)
      }
    }
  })

  it('has an edge of its own, which no kind that works has', () => {
    expect(off('box-shadow')).toBe('inset 0 0 0 1px var(--border-strong)')
    expect(
      settings.match(/inset 0 0 0 1px var\(--border-strong\)/gu),
    ).toHaveLength(1)
  })
})
