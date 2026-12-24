// ============================================================
// The line about the note B, the message
// ============================================================
//
// TRANSLATOR NOTE. The app calls the notes C D E F G A B in every language.
// In some languages musicians call B "H", and B flat "B". The line tells them
// what the app's names mean. It is drawn in those languages alone
// (note-b.ts): at the end of a room's help, on the Language screen, and once
// as a notice, the first time a B shows. Write your own language's two names
// in the place of "the German H" and "the German B". Where your language
// calls the note B, the line is never drawn: translate it as it stands.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  line: 'Notes go by their English names here: B is the German H, and B♭ is the German B.',
} as const

export type NoteBMessages = typeof EN

/**
 * Characters a line may take, for the catalogs' test. The notice is the
 * narrow place: 304 px of Inter 600 at 14 px on a phone 390 px wide, so 96
 * characters are three lines there and four on one 320 px wide.
 */
const BUDGETS = { line: 96 } as const

export const NOTE_B = /* @__PURE__ */ defineCopy(
  'i18n:note-b',
  EN,
  {
    es: () => import('./note-b.messages.es'),
    de: () => import('./note-b.messages.de'),
  },
  { budgets: BUDGETS },
)
