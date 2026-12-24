// ============================================================
// The name of the picture that is chosen, whole on a small phone
// ============================================================
//
// The mark beside it ("Selected") keeps its width, so on a phone 320 px wide
// the name gave way and was cut: "Broadway T…", and "Retro Analo…" for the
// picture the Sing room starts with. The name takes a second line instead.
// Read from the stylesheet as written, since jsdom lays nothing out.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const CSS = readFileSync(
  'src/features/backgrounds/PremiumBackgroundPicker.module.css',
  'utf8',
).replace(/\/\*[\s\S]*?\*\//gu, '')

/** Everything the rules for the selector declare, in every media query. */
const declared = (selector: string): string =>
  [...CSS.matchAll(/([^{}]+?)\s*\{([^{}]*)\}/gu)]
    .filter(([, names]) =>
      names.split(',').some((name) => name.trim().endsWith(selector)),
    )
    .map(([, , body]) => body)
    .join('\n')

describe("a chosen picture's name", () => {
  it('may take a second line beside its mark', () => {
    expect(declared('.selectedMark')).toMatch(/flex:\s*none/u)

    const name = declared('.cardTitleRow strong')
    expect(name).toMatch(/min-width:\s*0/u)
    expect(name).not.toMatch(/nowrap|ellipsis|overflow:\s*hidden/u)
  })
})
