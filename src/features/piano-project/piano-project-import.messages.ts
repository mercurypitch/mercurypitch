// ============================================================
// Why an imported song was not kept, the messages
// ============================================================
//
// TRANSLATOR NOTE. The Piano room keeps a song the player imports from a
// MIDI file, and which of its tracks they chose to play, on the device.
// Where it could not, one of these sentences stands on the small line under
// the song bar, after what was being done: "Import failed: ..." or "Track
// choice not saved: ..." (midi-picker-status.messages.ts). The line never
// wraps, and is cut off at its end where it does not fit.
//
//   a Piano project   what the app keeps of an imported song: its notes, its
//                     tracks and the choice of them; "Piano" is the room's
//                     name

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The song is not one the room can use.
  invalid: 'The imported Piano project failed validation and was not saved.',
  noRoom: 'The Piano project was not saved because device storage is full.',
  // For any other reason.
  notSaved: 'The Piano project could not be saved on this device.',
} as const

export type PianoProjectImportMessages = typeof EN

/**
 * The longest sentence that still ends on the status line, which holds 135
 * characters on a phone held sideways (midi-picker-status.messages.ts): 47
 * for what was being done, and the rest.
 */
const BUDGETS = {
  invalid: 88,
  noRoom: 88,
  notSaved: 88,
} as const

export const PIANO_PROJECT_IMPORT = /* @__PURE__ */ defineCopy(
  'i18n:piano-project-import',
  EN,
  {
    es: () => import('./piano-project-import.messages.es'),
    de: () => import('./piano-project-import.messages.de'),
    fr: () => import('./piano-project-import.messages.fr'),
    it: () => import('./piano-project-import.messages.it'),
    hr: () => import('./piano-project-import.messages.hr'),
  },
  { budgets: BUDGETS },
)
