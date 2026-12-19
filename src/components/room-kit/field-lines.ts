// ============================================================
// Merc's lines whose words a field picks
// ============================================================
//
// A line that says which way a note went ("then E4 above it", "up to
// D4") cannot glue the word into its sentence: where it goes, and the
// words around it, belong to the language. Each such line is a `select`
// whose cases are whole sentences (src/lib/i18n/copy.ts), and a field the
// line is drawn with picks the case: `way`, above or below, up or down.
//
// The room kit (room-lines.ts) reads a line's text as it picks the line,
// then fills its fields. A table built here is built over the fields of
// the line being drawn, so a line's getter reads them in that same call;
// the picking (never the same line twice running), the ids and the
// filling stay the kit's.

import type { LineFieldsOf, LineTable, MercLine, RoomLines } from './room-lines'
import { createRoomLines } from './room-lines'

/**
 * A room's lines from a table built over the fields of the line being
 * drawn: `fields()` is what the room passed with the moment, read inside
 * a line's getter to pick its words.
 */
export function createFieldLines<M extends string, F extends LineFieldsOf<F>>(
  table: (fields: () => F) => LineTable<M>,
  random: () => number = Math.random,
): RoomLines<M, F> {
  const none = {} as F
  let drawing = none
  const lines = createRoomLines<M, F>(
    table(() => drawing),
    random,
  )
  const line = (moment: M, fields?: F): MercLine => {
    drawing = fields ?? none
    try {
      return lines.line(moment, fields)
    } finally {
      drawing = none
    }
  }
  return { line, next: (moment, fields) => line(moment, fields).text }
}
