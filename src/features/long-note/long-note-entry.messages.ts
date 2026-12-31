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

/**
 * The longest text the Sing screen's pill holds under Long note's name at
 * 390 px, measured in a store-contents build: 202 px in Inter 400 at 12 px
 * (5.90 px a character, the wider of an English and a Spanish sample). The
 * picker's card says it inside its line ("Best 9.4 s on A3",
 * exercises.messages.ts), which has more room.
 */
const BUDGETS = {
  best: 34,
} as const

export const LONG_NOTE_ENTRY = /* @__PURE__ */ defineCopy(
  'i18n:long-note-entry',
  EN,
  {
    es: () => import('./long-note-entry.messages.es'),
    de: () => import('./long-note-entry.messages.de'),
    fr: () => import('./long-note-entry.messages.fr'),
    it: () => import('./long-note-entry.messages.it'),
    hr: () => import('./long-note-entry.messages.hr'),
  },
  { budgets: BUDGETS },
)
