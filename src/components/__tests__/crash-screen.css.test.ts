import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/*
 * REQ-CRASH-001. With its log open the crash card is taller than a phone:
 * 1,081 px on a screen of 844, measured in a store-contents build. Centered by
 * `align-items`, its heading stood 118 px over the upper edge and its last two
 * buttons under the lower one, and nothing scrolled.
 *
 * Raw CSS, because jsdom does not evaluate CSS modules into computed styles.
 */

const css = readFileSync(
  resolve(__dirname, '..', 'CrashModal.module.css'),
  'utf-8',
)

/** The body of the first rule whose selector is exactly `selector`. */
function rule(selector: string): string {
  const start = css.indexOf(`\n${selector} {`)
  if (start < 0) return ''
  return css.slice(start, css.indexOf('\n}', start))
}

describe('the crash card on a screen lower than itself', () => {
  it('scrolls, from its own top', () => {
    const overlay = rule('.crashModalOverlay')
    expect(overlay).toMatch(/\n\s*overflow-y\s*:\s*auto;/)
    expect(overlay).not.toMatch(/\n\s*align-items\s*:/)
    expect(rule('.crashModalGlass')).toMatch(/\n\s*margin\s*:\s*auto 0;/)
  })
})
