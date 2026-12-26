// ============================================================
// A room on the shortest phones, held sideways
// ============================================================
//
// 320 px is as low as a phone's screen gets: a small one with its display
// zoomed. Two things did not fit there. "3 von 12", the count after a run,
// has half the width and broke in two. And a refused microphone puts two
// lines under the Piano's keys, which pushed them up over "Takt 1 von 16".
// At 360 px as well, the count before a song stood half behind the header.
// Read from the stylesheets as written, since jsdom lays nothing out.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (path: string): string =>
  readFileSync(`src/features/instrument-rooms/${path}`, 'utf8').replace(
    /\/\*[\s\S]*?\*\//gu,
    '',
  )

/** What stands inside the media query that ends in this condition. */
const inside = (css: string, condition: string): string => {
  const at = css.indexOf(`${condition} {`)
  return at === -1 ? '' : css.slice(at, css.indexOf('\n}', at))
}

describe('a room held sideways', () => {
  it('counts a song in under the header', () => {
    const count = /\.count \{([^}]*)\}/u.exec(
      inside(read('ui/room-ui.module.css'), '(max-height: 520px)'),
    )?.[1]
    expect(count).toContain('top: calc((100% + var(--room-top)) / 2);')
    // On a phone 360 px high the keys begin at 144 and the header ends at 48.
    const size = Number(/line-height: (\d+)px/u.exec(count ?? '')?.[1])
    expect((144 + 48) / 2 - size / 2).toBeGreaterThanOrEqual(48)
    expect((144 + 48) / 2 + size / 2).toBeLessThanOrEqual(144)
  })
})

describe('a room on a phone 320 px high', () => {
  it('counts a run in the small size, on one line', () => {
    expect(
      inside(read('ui/room-ui.module.css'), '(max-height: 375px)'),
    ).toMatch(/\.verdict \{\s*font-size: 46px;/u)
  })

  it("leaves the bar's number room over the Piano's keys", () => {
    const css = read('piano/piano-room.module.css')
    const keys = /\.keys \{\s*height: (\d+)px;/u.exec(
      inside(css, '(max-height: 340px)'),
    )?.[1]
    // Under the keys: the hands, two lines about the microphone, the
    // transport. Over them: the header, and the bar's number in its line.
    const under = 48 + 42 + 66 + 6
    expect(320 - Number(keys) - under).toBeGreaterThanOrEqual(48 + 26)
    // The rule for low screens in general stands before this one.
    expect(css.indexOf('(max-height: 340px)')).toBeGreaterThan(
      css.indexOf('(max-height: 700px)'),
    )
  })
})
