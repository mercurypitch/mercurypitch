// ============================================================
// An option's words give way, never its control
// ============================================================
//
// The row used to hold its label at full width and let the control shrink:
// on a phone 320 px wide "Mostrar la precisión sobre la melodía" left the
// switch about 12 px of its 44, its knob hanging out of it.
// jsdom applies no CSS modules, so this reads the stylesheet as written.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync(
  'src/components/mobile/OptionsSheet.module.css',
  'utf8',
).replace(/\/\*[\s\S]*?\*\//gu, '')

/** What a rule declares, one entry a property. */
function rule(selector: string): Record<string, string> {
  const written = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/gu)].find(
    ([, name]) => name.trim() === selector,
  )
  return Object.fromEntries(
    (written?.[2] ?? '')
      .split(';')
      .map((line) => line.split(':').map((part) => part.trim()))
      .filter((pair) => pair.length === 2),
  )
}

describe("an option's row", () => {
  it('wraps a long label and leaves its control whole', () => {
    expect(rule('.row').display).toBe('flex')
    expect(rule('.rowControl').flex).toBe('none')
    // A flex item shrinks and wraps unless it says otherwise.
    expect(rule('.rowLabel').flex).toBeUndefined()
    expect(rule('.rowLabel')['white-space']).toBeUndefined()
  })
})
