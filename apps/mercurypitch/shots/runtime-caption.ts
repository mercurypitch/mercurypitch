// The store shots' manifest says what bundle took them (contact-sheet.ts).
// shots/vite.config.ts compiles every switch at its value in the store
// column of store-contents.mjs, so the caption names that column row by row
// from the same table, in the build log's words (shapeLine): it stays true
// when a cell flips, with no caption to edit.

// @ts-expect-error -- a plain .mjs helper with no types, shared with the
// app's config and with scripts/assert-bundle.mjs.
import { SWITCHES } from '../store-contents.mjs'

/** A row of the table, as far as the caption reads it. */
export interface StoreRow {
  readonly name: string
  readonly store: boolean
}

/** What the manifest says ran the shots, from the table's store column. */
export function runtimeCaption(
  rows: readonly StoreRow[] = SWITCHES as readonly StoreRow[],
): string {
  const column = rows
    .map(({ name, store }) => `${name}=${store ? 'on' : 'off'}`)
    .join(' ')
  return `Chromium browser; the native bundle built with the store presentation: release channel, no developer console, and the store column of store-contents.mjs (${column})`
}
