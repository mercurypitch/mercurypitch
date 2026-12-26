// ============================================================
// The card of a file, over the door
// ============================================================
//
// A file on its way in, or one that stayed shut, is a card in the middle of
// the room, and at the door it lies over the room's name and its sentence.
// The plate it shares with the pause was a tenth see-through, and the name,
// white and 32 px tall, read through the card's own words. Over a stage the
// plate may stay so. Read from the stylesheet as written, since jsdom lays
// nothing out.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const CSS = readFileSync(
  'src/features/instrument-rooms/ui/room-ui.module.css',
  'utf8',
).replace(/\/\*[\s\S]*?\*\//gu, '')

/** The ground each rule for the selector lays, in the order they are read. */
const grounds = (selector: string): string[] =>
  [...CSS.matchAll(/([^{}]+?)\s*\{([^{}]*)\}/gu)]
    .filter(([, name]) => name.trim() === selector)
    .flatMap(([, , body]) => /background:\s*([^;]+);/u.exec(body)?.[1] ?? [])

describe('the card of a file', () => {
  it('covers the words under it', () => {
    expect(grounds(".over:not([data-stage='true']) .plate")).toEqual([
      'rgb(13 17 23)',
    ])
  })

  // On a phone 320 px high its buttons were half behind the tab bar.
  it('stands between the two bars at the door', () => {
    const [atTheDoor, onAShortScreen] = [
      ".room[data-view='door'] .over",
      ".room[data-view='door'] .plate",
    ].map(
      (selector) =>
        [...CSS.matchAll(/([^{}]+?)\s*\{([^{}]*)\}/gu)].find(
          ([, name]) => name.trim() === selector,
        )?.[2] ?? '',
    )
    expect(atTheDoor).toMatch(/padding-bottom: calc\(\s*var\(--tabbar-total/u)
    const px = (property: string): number =>
      Number(new RegExp(`${property}: (\\d+)px`, 'u').exec(onAShortScreen)?.[1])
    // Two lines of title, three of why, the buttons; then what lies between.
    const height = 2 * 25 + 3 * 21 + 44 + 2 * px('gap') + 2 * px('padding')
    // From the header's foot to 8 px over the tab bar, and a pixel each way.
    expect(height).toBeLessThanOrEqual(320 - 48 - 72 - 8 + 2)
  })
})
