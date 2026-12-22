// The label over a portrait ("Mystery portrait") on a phone 320 px wide: it
// was cut with an ellipsis there, in every language. It takes a second line.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync(
  'src/features/voice-constellation/VoiceConstellationSurface.module.css',
  'utf8',
)

describe("a portrait's label", () => {
  it('takes a second line where it lacks room, and is never cut', () => {
    const label = /\n\.statePill \{([^}]*)\}/u.exec(css)?.[1] ?? ''
    expect(label).toMatch(/\smax-width: calc\(100% - 20px\);/u)
    expect(label).toMatch(/\stext-wrap: balance;/u)
    expect(label).not.toMatch(/white-space: nowrap|overflow: hidden|ellipsis/u)
  })
})
