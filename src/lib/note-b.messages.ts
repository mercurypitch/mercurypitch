// ============================================================
// The line about the app's note names, the message
// ============================================================
//
// TRANSLATOR NOTE. The app calls the notes C D E F G A B in every language.
// The line tells a singer who learned other names what these mean. It is
// drawn at the end of a room's help, on the Language screen, and once as a
// notice, the first time such a note shows, and only in the languages that
// note-b.ts lists. What it says is your language's own:
//
//   it calls B "H" and B flat "B"    write your two names in the place of "the
//                                    German H" and "the German B"
//   it calls the notes do re mi      give all seven, letter first: C is do,
//                                    D is re, up to B
//   it is not listed                 the line is never drawn: translate it as
//                                    it stands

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
    fr: () => import('./note-b.messages.fr'),
    it: () => import('./note-b.messages.it'),
    hr: () => import('./note-b.messages.hr'),
  },
  { budgets: BUDGETS },
)
