// ============================================================
// The share sheet's button: its words wrap, its icon stays whole
// ============================================================
//
// On a phone 320 px wide the button has 104 px for its words. Two of them
// ("Télécharger à nouveau", "Création de la carte…") take two lines there,
// and pressed the icon beside them from 16.8 px to 14.6, so that it stood
// narrower than it is high. jsdom lays nothing out, so the stylesheet is
// read as written.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const CSS = readFileSync(
  'src/features/progress/ProgressShareStudio.module.css',
  'utf8',
).replace(/\/\*[\s\S]*?\*\//gu, '')

/** Everything the rules with this selector declare. */
const declared = (selector: string): string =>
  [...CSS.matchAll(/([^{}]+?)\s*\{([^{}]*)\}/gu)]
    .filter(([, names]) =>
      names.split(',').some((name) => name.trim() === selector),
    )
    .map(([, , body]) => body)
    .join('\n')

describe("the share sheet's button", () => {
  it('keeps its icon as wide as it is high beside long words', () => {
    const icon = declared('.export svg')
    expect(icon).toMatch(/flex:\s*none/u)
    expect(icon.match(/width:\s*([^;]+)/u)?.[1]).toBe(
      icon.match(/height:\s*([^;]+)/u)?.[1],
    )
  })
})
