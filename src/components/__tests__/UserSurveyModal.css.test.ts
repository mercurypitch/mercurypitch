// ============================================================
// UserSurveyModal's sheet: Skip and Submit a thumb can hit, grey words that read
// ============================================================
//
// jsdom applies no CSS, so this reads the sheet as text. Skip and Submit were
// 33 px tall on a phone, under the app's 44 px touch floor. The subtitle, the
// "Pick any" hint and Skip's label were white at 35 to 40 %, about 3.2:1 to
// 3.8:1 on the card, under the 4.5:1 that small text needs.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

/** The sheet's text, comments gone and space made single. */
const SHEET = readFileSync('src/components/UserSurveyModal.module.css', 'utf8')
  .replace(/\/\*[\s\S]*?\*\//gu, '')
  .replace(/\s+/gu, ' ')

/** The declarations of the first rule whose selector is exactly `selector`, by property. */
function rule(selector: string): Record<string, string> {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
  const found = new RegExp(`(?:^|[{}]) ?${escaped} ?\\{([^}]*)\\}`, 'u').exec(
    SHEET,
  )
  return Object.fromEntries(
    (found?.[1] ?? '')
      .split(';')
      .map((declaration) => [
        declaration.slice(0, declaration.indexOf(':')).trim(),
        declaration.slice(declaration.indexOf(':') + 1).trim(),
      ])
      .filter(([property]) => property !== ''),
  )
}

type Rgb = readonly [number, number, number]

/** `top` at `alpha` over `ground`, channel by channel. */
const over = (top: Rgb, alpha: number, ground: Rgb): Rgb => [
  ground[0] + alpha * (top[0] - ground[0]),
  ground[1] + alpha * (top[1] - ground[1]),
  ground[2] + alpha * (top[2] - ground[2]),
]

/** One sRGB channel, 0 to 255, made linear (WCAG 2). */
const linear = (channel: number): number => {
  const c = channel / 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

const luminance = (rgb: Rgb): number =>
  0.2126 * linear(rgb[0]) + 0.7152 * linear(rgb[1]) + 0.0722 * linear(rgb[2])

const contrast = (a: Rgb, b: Rgb): number => {
  const [one, two] = [luminance(a), luminance(b)]
  return (Math.max(one, two) + 0.05) / (Math.min(one, two) + 0.05)
}

/** The alpha of a white `rgba(255, 255, 255, a)`, or NaN for any other colour. */
const whiteAlpha = (color: string | undefined): number => {
  const found = /^rgba\(255, 255, 255, ([\d.]+)\)$/u.exec(color ?? '')
  return found ? Number(found[1]) : Number.NaN
}

const WHITE: Rgb = [255, 255, 255]

/** The card's lightest ground: its base's bottom stop under the wash's bottom
 *  stop. Grey words on it have the least contrast they get anywhere on the card. */
const CARD_GROUND = over([59, 130, 246], 0.06, [22, 26, 44])

describe("UserSurveyModal's sheet", () => {
  it('measures against the ground the card still paints', () => {
    const background = rule('.card').background ?? ''
    expect(background).toContain('rgba(22, 26, 44, 0.98) 100%')
    expect(background).toContain('rgba(59, 130, 246, 0.06) 100%')
  })

  it.each(['.skipBtn', '.submitBtn'])('gives %s a 44 px target', (selector) => {
    expect(rule(selector)['min-height']).toBe('44px')
  })

  it.each(['.subtitle', '.hint', '.skipBtn'])(
    'draws %s at 4.5:1 or more on the card',
    (selector) => {
      const alpha = whiteAlpha(rule(selector).color)
      expect(alpha).not.toBeNaN()
      expect(
        contrast(over(WHITE, alpha, CARD_GROUND), CARD_GROUND),
      ).toBeGreaterThanOrEqual(4.5)
    },
  )
})
