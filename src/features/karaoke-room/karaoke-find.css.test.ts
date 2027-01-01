// The sheet that finds a song by singing: nothing above its songs changes its
// height while somebody reaches for one. jsdom lays nothing out, so this holds
// the rules as written.

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const CSS = readFileSync(
  resolve(process.cwd(), 'src/features/karaoke-room/karaoke-room.module.css'),
  'utf8',
).replace(/\/\*[\s\S]*?\*\//gu, '')

/** The body of the rule written for exactly this selector. */
const rule = (selector: string): string =>
  [...CSS.matchAll(/([^{}]+)\{([^{}]*)\}/gu)].find(
    ([, written]) => written.trim() === selector,
  )?.[2] ?? ''

describe('the words over the songs found by singing', () => {
  it('have room for two lines from the start', () => {
    // "Getting the microphone ready." is one line, and "Sing a bit of any song
    // in the list, any part." two in four of our six languages on any phone.
    const line = Number(/font:[^;]*\/(\d+)px/u.exec(rule('.findStatus'))?.[1])
    const room = Number(/min-height:\s*(\d+)px/u.exec(rule('.findStatus'))?.[1])
    expect(line).toBe(21)
    expect(room).toBe(2 * line)
  })
})
