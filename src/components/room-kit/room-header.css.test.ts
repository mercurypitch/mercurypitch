// ============================================================
// A room's head: what stands under the big figure is centered
// ============================================================
//
// The result's caption is a few words under a figure in the middle of the
// screen. In English it takes one row. In French it can take two on a phone
// 320 px wide, and there the second row began at the left end of the first.

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(
  resolve(process.cwd(), 'src/components/room-kit/RoomHeader.module.css'),
  'utf8',
).replace(/\/\*[\s\S]*?\*\//gu, '')

/** What the first rule for exactly this selector sets the property to. */
function set(selector: string, property: string): string | undefined {
  const rule = new RegExp(
    `(?:^|[{}])\\s*\\${selector}\\s*\\{([^}]*)\\}`,
    'u',
  ).exec(css)?.[1]
  return new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+);`, 'u').exec(
    rule ?? '',
  )?.[1]
}

describe('the head of a room', () => {
  it('centers its chip and the caption under the result, on every row', () => {
    expect([set('.chip', 'text-align'), set('.detail', 'text-align')]).toEqual([
      'center',
      'center',
    ])
  })
})
