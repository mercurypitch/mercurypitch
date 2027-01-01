// The names beside the demo line, where the room leaves it almost no height.
// jsdom lays nothing out, so this holds the rules as written.

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const CSS = readFileSync(
  resolve(process.cwd(), 'src/features/sing-room/sing-room.module.css'),
  'utf8',
).replace(/\/\*[\s\S]*?\*\//gu, '')

describe("the demo line's note names", () => {
  it('leave a box too low for three of them, by its own height', () => {
    // A size container is what the rule below is measured against.
    expect(CSS).toMatch(/\.traceWrap\s*\{[^}]*container-type:\s*size;/u)
    const low =
      /@container \(max-height:\s*(\d+)px\)\s*\{\s*\.traceName\s*\{\s*display:\s*none;/u.exec(
        CSS,
      )?.[1]
    const name = /\.traceName\s*\{[^}]*font:[^;]*?(\d+)px/u.exec(CSS)?.[1]
    expect(Number(low)).toBeGreaterThan(3 * Number(name))
  })
})
