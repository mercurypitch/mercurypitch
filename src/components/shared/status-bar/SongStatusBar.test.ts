// ============================================================
// The song bar in a column that is full
// ============================================================
//
// The Guitar page is a column that scrolls, with the bar at its top. A flex
// item with a smallest height of its own may be squeezed down to it, whatever
// it holds: with the drum machine open the bar was 38 px tall and held two
// rows, and the second, the time line, lay over the labels of the key and the
// scale. jsdom lays nothing out, so this reads the rule.

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(
  resolve(
    process.cwd(),
    'src/components/shared/status-bar/SongStatusBar.module.css',
  ),
  'utf8',
).replaceAll(/\/\*[\s\S]*?\*\//gu, '')

/** Every block written for the bar itself, the narrow windows' included. */
const blocks = [...css.matchAll(/^\s*\.bar \{([^}]*)\}/gmu)].map(
  ([, body]) => body,
)

describe('the song bar', () => {
  it('is never squeezed below the rows it holds', () => {
    expect(blocks[0]).toMatch(/^\s*flex: none;$/mu)
    for (const later of blocks.slice(1)) {
      expect(later).not.toMatch(/\bflex(?:-shrink)?:/u)
    }
  })

  it('keeps the open tracks and the lines under the song on a phone', () => {
    const placeOf = (name: string): number =>
      Number(
        new RegExp(`\\.${name} \\{[^}]*\\border: (\\d+);`, 'u').exec(css)?.[1],
      )
    expect(
      ['songBtn', 'actions', 'scrub', 'trackDock', 'statusLine'].map(placeOf),
    ).toEqual([1, 2, 3, 4, 5])
  })

  // On a phone held upright "Imported: Drum Study. Drum parts are preserved,
  // but this pitch vi…" ended before it said that the song does not play.
  it('writes the whole line about an imported file', () => {
    const lines = [...css.matchAll(/^\s*\.statusLine \{([^}]*)\}/gmu)].map(
      ([, body]) => body,
    )
    expect(lines[0]).toMatch(/^\s*overflow-wrap: anywhere;$/mu)
    expect(lines.join('')).not.toMatch(/nowrap|ellipsis|hidden|line-clamp/u)
  })
})
