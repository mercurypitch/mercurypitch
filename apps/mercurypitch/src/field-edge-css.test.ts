// ============================================================
// A field's edge can be seen: 3:1 or more against what it sits on
// ============================================================
//
// The sign-in sheet's email field had one boundary, a 1 px edge in
// --border-subtle, at 1.23:1 against the sheet (the field and the sheet are
// both --bg-secondary), so a newcomer read a label over nothing. Every
// field in Settings drew the same edge: the password, the account's name,
// the karaoke review code and the six code boxes. An edge is a control's
// boundary, held to 3:1 (WCAG 1.4.11), in the dark theme and the light one,
// the two this app offers, against every surface a field sits on: a sheet,
// a pushed screen, a card.
//
// Focus stays at least as plain as it was. A field's ring is the accent at
// 2 px outside its edge. The code boxes showed focus only by turning the
// next box's edge to the accent, which beside a plain edge is a small
// change, so the next box draws the same ring as a field.
//
// Worked out from the stylesheets as written, since jsdom paints nothing;
// measured in a browser as well when this was changed.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const strip = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//gu, '')

const SETTINGS = strip(
  readFileSync(
    new URL('./shell/settings/settings.css', import.meta.url),
    'utf8',
  ),
)
const APP = strip(
  readFileSync(new URL('../../../src/styles/app.css', import.meta.url), 'utf8'),
)

/** The body of the first rule for exactly this selector. */
function rule(css: string, selector: string): string | null {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
  const found = new RegExp(
    `(?:^|\\})\\s*${escaped}\\s*\\{([^}]*)\\}`,
    'u',
  ).exec(css)
  return found === null ? null : found[1]
}

/** One declaration of the first rule for exactly this selector. */
function declaration(selector: string, property: string): string | null {
  const body = rule(SETTINGS, selector)
  if (body === null) return null
  const value = new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+);`, 'u').exec(
    body,
  )
  return value === null ? null : value[1].trim()
}

type Tokens = Readonly<Record<string, string>>

function tokensOf(body: string | null): Record<string, string> {
  const tokens: Record<string, string> = {}
  for (const [, name, value] of (body ?? '').matchAll(
    /(--[\w-]+)\s*:\s*([^;]+);/gu,
  )) {
    tokens[name] = value.trim()
  }
  return tokens
}

/** The app's two themes: dark is :root's palette, light overrides it. */
const THEMES: Readonly<Record<'dark' | 'light', Tokens>> = {
  dark: tokensOf(rule(APP, ':root')),
  light: {
    ...tokensOf(rule(APP, ':root')),
    ...tokensOf(rule(APP, "[data-theme='light']")),
  },
}

/** What a field sits on: a sheet, a pushed screen, a card, a raised row. */
const SURFACES = [
  '--bg-primary',
  '--bg-secondary',
  '--bg-tertiary',
  '--bg-card',
] as const

type Rgb = readonly [number, number, number]

function hex(value: string): Rgb {
  const digits = /^#([\da-f]{6})$/iu.exec(value.trim())?.[1]
  if (digits === undefined) throw new Error(`not a #rrggbb color: ${value}`)
  return [0, 2, 4].map((at) =>
    Number.parseInt(digits.slice(at, at + 2), 16),
  ) as unknown as Rgb
}

/** A color as the stylesheet writes it, its tokens and mixes worked out. */
function color(value: string, tokens: Tokens): Rgb {
  const text = value.trim()
  const token = /^var\((--[\w-]+)\)$/u.exec(text)
  if (token !== null) {
    const named = tokens[token[1]]
    if (named === undefined) throw new Error(`no token ${token[1]}`)
    return color(named, tokens)
  }
  const mix =
    /^color-mix\(in srgb,\s*(var\([^)]+\)|#[\da-f]{6})\s+(\d+)%,\s*(var\([^)]+\)|#[\da-f]{6})\)$/iu.exec(
      text,
    )
  if (mix !== null) {
    const share = Number(mix[2]) / 100
    const a = color(mix[1], tokens)
    const b = color(mix[3], tokens)
    return a.map((channel, at) =>
      Math.round(channel * share + b[at] * (1 - share)),
    ) as unknown as Rgb
  }
  return hex(text)
}

function luminance([r, g, b]: Rgb): number {
  const linear = (channel: number): number => {
    const c = channel / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

function contrast(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** A `border` or `outline` shorthand: its width in px and its color. */
function line(shorthand: string | null): { width: number; color: string } {
  const found = /^([\d.]+)px\s+solid\s+(.+)$/u.exec(shorthand ?? '')
  if (found === null) throw new Error(`not a solid line: ${shorthand}`)
  return { width: Number(found[1]), color: found[2] }
}

/** Every field's edge, by the rule that draws it. */
const EDGES: readonly { field: string; color: () => string }[] = [
  {
    field: 'a field (email, password, name, review code)',
    color: () => line(declaration('.mp-field__input', 'border')).color,
  },
  {
    field: 'a code box',
    color: () => line(declaration('.mp-code__box', 'border')).color,
  },
  {
    field: 'a filled code box',
    color: () => declaration('.mp-code__box.is-filled', 'border-color') ?? '',
  },
]

/** Every focus ring, by the rule that draws it. */
const RINGS = [
  '.mp-field__input:focus',
  '.mp-code__input:focus ~ .mp-code__boxes .mp-code__box.is-next',
] as const

describe("a field's edge", () => {
  for (const [theme, tokens] of Object.entries(THEMES)) {
    for (const edge of EDGES) {
      it(`is 3:1 or more for ${edge.field} on every surface, ${theme}`, () => {
        for (const surface of SURFACES) {
          expect(
            contrast(
              color(edge.color(), tokens),
              color(`var(${surface})`, tokens),
            ),
            `${edge.field} on ${surface}, ${theme}`,
          ).toBeGreaterThanOrEqual(3)
        }
      })
    }
  }
})

describe("a field's focus", () => {
  for (const selector of RINGS) {
    it(`draws a 2 px accent ring outside the edge: ${selector}`, () => {
      const ring = line(declaration(selector, 'outline'))
      const offset = Number.parseFloat(
        declaration(selector, 'outline-offset') ?? 'NaN',
      )

      expect(ring.width).toBeGreaterThanOrEqual(2)
      expect(ring.color).toBe('var(--accent)')
      expect(offset).toBeGreaterThanOrEqual(0)
      for (const [theme, tokens] of Object.entries(THEMES)) {
        for (const surface of SURFACES) {
          expect(
            contrast(
              color(ring.color, tokens),
              color(`var(${surface})`, tokens),
            ),
            `${selector} on ${surface}, ${theme}`,
          ).toBeGreaterThanOrEqual(3)
        }
      }
    })
  }
})
