// ============================================================
// Both steps of the octave, on the narrowest phone
// ============================================================
//
// Hands and octave share one row under the keys, measured on a phone 360 px
// wide. At 320 px the range between the two steps ("C4 to C6") pushed the
// step up past the screen's edge, in German all but out of reach. The range
// gives way there. Read from the stylesheet as written, since jsdom lays
// nothing out.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const CSS = readFileSync(
  'src/features/instrument-rooms/piano/piano-room.module.css',
  'utf8',
).replace(/\/\*[\s\S]*?\*\//gu, '')

describe('the steps of the octave', () => {
  it('keep their places on a phone narrower than 360 px', () => {
    const narrow = /@media \(max-width: 359px\) \{([\s\S]*?)\n\}/u.exec(
      CSS,
    )?.[1]
    expect(narrow).toMatch(/\.octave > span \{[^}]*position: absolute;/u)
    expect(narrow).toMatch(/clip-path: inset\(50%\);/u)
    expect(narrow).not.toMatch(/display: none|visibility: hidden/u)
  })
})
