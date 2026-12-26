// ============================================================
// Why a song cannot be sent: whole, and never dimmed
// ============================================================
//
// The note stands under the song's name. It used to follow the name on one
// line that ends in dots, so a phone cut it off, and a song too big for the
// other device was dimmed with its whole row, which left the reason at 3.1:1.
// jsdom draws neither, so the stylesheet is read as written. (That the note
// is no part of the name's line is held in SyncDevicesModal.test.tsx.)

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const CSS = readFileSync(
  'src/components/sync/SyncDevicesModal.module.css',
  'utf8',
).replace(/\/\*[\s\S]*?\*\//gu, '')

/** Everything the rules whose selector ends in `last` declare. */
const declared = (last: string): string =>
  [...CSS.matchAll(/([^{}]+?)\s*\{([^{}]*)\}/gu)]
    .filter(([, names]) =>
      names.split(',').some((name) => name.trim().endsWith(last)),
    )
    .map(([, , body]) => body)
    .join('\n')

describe("a note under a song's name", () => {
  it('takes as many lines as it needs', () => {
    for (const each of ['.songNote', '.songWords']) {
      expect(declared(each)).not.toMatch(/nowrap|ellipsis|overflow/u)
    }
    // The name beside it is what gives way.
    expect(declared('.songTitle')).toMatch(/text-overflow:\s*ellipsis/u)
  })

  it('keeps its color where the song cannot go', () => {
    for (const each of ['.songRowOut', '.songWords', '.songNote']) {
      expect(declared(each)).not.toMatch(/opacity/u)
    }
    expect(declared('.songRowOut .songTitle')).toMatch(/opacity:\s*0\.55/u)
  })
})
