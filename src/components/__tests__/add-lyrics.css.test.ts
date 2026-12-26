// ============================================================
// "Paste lyrics" and "Open LRCLIB" stand whole on the smallest phones
// ============================================================
//
// The two share a row under "Add lyrics", 248 px on a phone 320 px wide, a
// half each. The French for the first broke over its own icon there, and other
// labels stood 3 px from their button's edge. A button is as wide as its label
// at least, and where the two do not fit side by side one stands under the
// other. jsdom lays nothing out, so this holds the rules as written.

import { describe, expect, it } from 'vitest'
import { LyricsUploaderStyles } from '@/components/LyricsUploader'

const css = LyricsUploaderStyles.replace(/\/\*[\s\S]*?\*\//gu, '')

/** What the first rule for this class declares. */
function saidOf(selector: string): string {
  const at = css.indexOf(`${selector} {`)
  expect(at).toBeGreaterThan(-1)
  return css.slice(at, css.indexOf('}', at))
}

describe('the two buttons under "Add lyrics"', () => {
  it('stand one under the other where they do not fit side by side', () => {
    expect(saidOf('.lu-actions')).toContain('flex-wrap: wrap;')
  })

  it('are as wide as their label, with air on both sides of it', () => {
    const chip = saidOf('.lu-chip')
    expect(chip).toContain('min-width: max-content;')
    expect(chip).toContain('padding-inline: 0.3rem;')
  })

  it('share a row evenly where there is room', () => {
    expect(saidOf('.lu-chip')).toContain('flex: 1;')
  })
})
