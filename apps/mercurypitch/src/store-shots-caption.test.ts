// The store shots' manifest says what bundle took them. shots/vite.config.ts
// compiles every switch at its value in the table's store column, so the
// caption has to name that column as the table has it: today's column, and
// the column after a cell flips.

import { describe, expect, it } from 'vitest'
import type { StoreRow } from '../shots/runtime-caption'
import { runtimeCaption } from '../shots/runtime-caption'
// @ts-expect-error -- a plain .mjs module with no types, shared with the Vite
// config and with scripts/assert-bundle.mjs.
import { SWITCHES } from '../store-contents.mjs'

const ROWS = SWITCHES as readonly StoreRow[]

const cell = (rows: readonly StoreRow[], name: string): string =>
  rows.find((row) => row.name === name)?.store === true ? 'on' : 'off'

describe("the store shots' runtime caption", () => {
  it('names every row of the table at its value in the store column', () => {
    const caption = runtimeCaption()
    for (const { name } of ROWS) {
      expect(caption, name).toContain(`${name}=${cell(ROWS, name)}`)
    }
  })

  it('follows a flipped cell, so it is true before a flip and after it', () => {
    const flipped = ROWS.map((row) =>
      row.name === 'KARAOKE_IMPORT' ? { ...row, store: !row.store } : row,
    )

    expect(runtimeCaption(ROWS)).toContain(
      `KARAOKE_IMPORT=${cell(ROWS, 'KARAOKE_IMPORT')}`,
    )
    expect(runtimeCaption(flipped)).toContain(
      `KARAOKE_IMPORT=${cell(flipped, 'KARAOKE_IMPORT')}`,
    )
    expect(cell(flipped, 'KARAOKE_IMPORT')).not.toBe(
      cell(ROWS, 'KARAOKE_IMPORT'),
    )
  })
})
