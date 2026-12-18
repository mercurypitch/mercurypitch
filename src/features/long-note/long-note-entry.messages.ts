// ============================================================
// Long note, as the Sing screen's way in says it, the messages
// ============================================================
//
// TRANSLATOR NOTE. Long note is a room where the singer holds one note as
// long and as steadily as they can, and a lantern fills with light. The
// Sing screen's pill and the exercise picker's card say its best before
// the singer opens it.
//
// `{seconds}` is a time as the room's result writes it, the number and its
// unit together ("9.4 s"), and stays as given.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The best on the note the room opens on: the time held in the light.
  best: 'Best {seconds}',
} as const

export type LongNoteEntryMessages = typeof EN

export const LONG_NOTE_ENTRY = /* @__PURE__ */ defineCopy(
  'i18n:long-note-entry',
  EN,
)
