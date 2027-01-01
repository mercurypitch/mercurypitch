// ============================================================
// A sheet may take the height of a phone on its side
// ============================================================
//
// A sheet stops at 68% of the screen unless its host says otherwise. On a
// phone on its side that is 245 of 360 px, and the sheet after a purchase
// cut its second button in half at the screen's foot. jsdom lays nothing
// out, so this holds the rule as written.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/components/mobile/Sheet.module.css', 'utf8')
  .replace(/\/\*[\s\S]*?\*\//gu, '')
  .replace(/\s+/gu, ' ')
  .replace(/\(\s+/gu, '(')
  .replace(/\s+\)/gu, ')')

const SIDEWAYS = '@media (orientation: landscape) and (max-height: 500px) {'
const DEFAULT =
  'calc(var(--sheet-max-h, 68dvh) + var(--sheet-line) - var(--consent-banner-space, 0px))'
const WHOLE =
  'calc(var(--sheet-max-h, calc(100dvh - var(--safe-top, 0px) - 8px)) - var(--consent-banner-space, 0px))'

describe('a sheet on a phone on its side', () => {
  const side = css.slice(css.indexOf(SIDEWAYS)).split('} }')[0]

  it('may take the whole height, but where its host says otherwise', () => {
    expect(css).toContain(SIDEWAYS)
    expect(side).toContain(`.panel { max-height: ${WHOLE};`)
    expect(side).toContain(`.tall { height: ${WHOLE};`)
  })

  it('says so after the rules it widens', () => {
    expect(css.indexOf(`max-height: ${DEFAULT};`)).toBeLessThan(
      css.indexOf(SIDEWAYS),
    )
    expect(css.indexOf(`height: ${DEFAULT}; }`)).toBeLessThan(
      css.indexOf(SIDEWAYS),
    )
  })
})
