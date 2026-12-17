// ============================================================
// A native song card's actions, read from the stylesheet
// ============================================================
//
// A native card offers "Sing in the Karaoke room" beside "View results"
// (UvrSessionResult.tsx). Those words are wider than half a phone's row:
// under the phone rule that lets an action narrow to 8.5rem, the button
// kept half the row and its words ran past its edge (390 x 844, seen in a
// store bundle). So on a row that holds that button no action narrows past
// its own words: where the two fit they share the row, and where they do
// not the row wraps. Each stays a full touch target, as the row was while
// the web's picker stood in it.
//
// jsdom applies no CSS, so what the rules say is read from the sheet.

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const SHEET = readFileSync(resolve(__dirname, 'uvr.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
)

const ROOM_ROW = '.session-result-actions:has(.session-result-btn-room) > *'

/** Every value `selector` gives `property`, in sheet order. */
function declared(selector: string, property: string): string[] {
  const values: string[] = []
  for (const [, selectors, body] of SHEET.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!selectors!.split(',').some((one) => one.trim() === selector)) continue
    const found = new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`).exec(
      body!,
    )
    if (found !== null) values.push(found[1]!.trim())
  }
  return values
}

describe("a native song card's actions", () => {
  it('never narrow past their own words on a row that holds the room button', () => {
    expect(declared(ROOM_ROW, 'min-width')).toEqual(['max-content'])
  })

  it('stay a full touch target on that row', () => {
    expect(declared(ROOM_ROW, 'min-height')).toEqual(['2.75rem'])
  })

  it('wrap onto a second line when the row cannot hold both', () => {
    expect(declared('.session-result-actions', 'flex-wrap')).toEqual(['wrap'])
  })

  it("leave the web's phone row as it was: an action there may narrow to 8.5rem", () => {
    expect(declared('.session-result-actions > *', 'min-width')).toEqual([
      '8.5rem',
    ])
  })
})
